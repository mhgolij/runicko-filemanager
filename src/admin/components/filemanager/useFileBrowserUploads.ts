import { filePolicyMessage } from './file-policy-message.js'
import type { FileManagerConflictPolicy } from '../../../api/types/admin/filemanager.js'
import type { FileManagerItem } from '../../lib/filemanager/types.js'
import { checkFilePolicy } from '../../../config/file-policy.js'
import { useFileManagerAdapter, useFileManagerConfig } from '../../../provider.js'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useZipExtraction } from './useZipExtraction.js'
import type { FileBrowserUploadOptions, UploadProgress } from './file-browser-upload.types.js'

function useUploadProgress(): UploadProgress {
  const [uploadPercent, setUploadPercent] = useState<number | null>(null)
  const [uploadLabel, setUploadLabel] = useState<string | null>(null)
  const clearProgressTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const clearProgress = useCallback(() => {
    if (clearProgressTimer.current !== null) clearTimeout(clearProgressTimer.current)
    clearProgressTimer.current = setTimeout(() => {
      setUploadPercent(null)
      setUploadLabel(null)
    }, 600)
  }, [])
  const beginUpload = () => {
    if (clearProgressTimer.current !== null) clearTimeout(clearProgressTimer.current)
    setUploadPercent(0)
  }
  useEffect(() => () => {
    if (clearProgressTimer.current !== null) clearTimeout(clearProgressTimer.current)
  }, [])

  return { uploadPercent, uploadLabel, setUploadPercent, setUploadLabel, beginUpload, clearProgress }
}

export function useFileBrowserUploads(options: FileBrowserUploadOptions) {
  const { type, disk, filePolicy, requirePermission, workingDir, invalidate, onMessage } = options
  const { uploadFiles, uploadCapabilities } = useFileManagerAdapter()
  const settings = useFileManagerConfig()
  const { t } = settings
  const progress = useUploadProgress()
  const { uploadPercent, uploadLabel, setUploadPercent, setUploadLabel, beginUpload, clearProgress } = progress
  const [uploadConflict, setUploadConflict] = useState<FileManagerConflictPolicy>('keepBoth')
  const [retryQueue, setRetryQueue] = useState<{
    directory: string
    files: File[]
    uploaded: FileManagerItem[]
  } | null>(null)
  const activeUpload = useRef<AbortController | null>(null)

  useEffect(
    () => () => {
      activeUpload.current?.abort()
    },
    [],
  )

  const uploadMutation = useMutation({
    mutationFn: async ({ files, alreadyUploaded = [] }: { files: File[]; alreadyUploaded?: FileManagerItem[] }) => {
      requirePermission('upload')
      const metadata = files.map((file) => ({ name: file.name, mimeType: file.type, sizeBytes: file.size }))
      const violation = checkFilePolicy(metadata, filePolicy, type === 'image')
      if (violation) throw new Error(filePolicyMessage(violation, settings))
      if (activeUpload.current) throw new Error(t('uploading'))

      setRetryQueue(null)
      setUploadLabel(files.length > 1 ? t('uploadFiles', { count: files.length }) : t('uploadFile'))
      beginUpload()

      const controller = new AbortController()
      activeUpload.current = controller
      const input = {
        type,
        disk,
        workingDir,
        conflict: uploadCapabilities?.conflict ? uploadConflict : undefined,
        signal: uploadCapabilities?.cancel ? controller.signal : undefined,
      }

      try {
        if (!uploadCapabilities?.perFile) {
          const items = await uploadFiles({ ...input, files, onProgress: setUploadPercent })
          return { items: items ?? [], cancelled: false }
        }

        const uploaded = [...alreadyUploaded]
        const failed: File[] = []
        let failure: unknown
        for (const [index, file] of files.entries()) {
          if (controller.signal.aborted) {
            failed.push(...files.slice(index))
            break
          }
          setUploadLabel(t('uploadingFileName', { name: file.name }))
          try {
            const items = await uploadFiles({
              ...input,
              files: [file],
              onProgress: (percent) => setUploadPercent(Math.round((index * 100 + percent) / files.length)),
            })
            if (items) uploaded.push(...items)
          } catch (error) {
            failed.push(file)
            failure = error
          }
        }

        if (failed.length) setRetryQueue({ directory: workingDir, files: failed, uploaded })
        if (controller.signal.aborted) return { items: uploaded, cancelled: true }
        if (failed.length) throw failure ?? new Error(t('operationFailed'))
        return { items: uploaded, cancelled: false }
      } catch (error) {
        if (!uploadCapabilities?.perFile) setRetryQueue({ directory: workingDir, files, uploaded: [] })
        if (controller.signal.aborted) return { items: [], cancelled: true }
        throw error
      } finally {
        activeUpload.current = null
      }
    },
    onSuccess: ({ cancelled }) => {
      if (!cancelled) setUploadPercent(100)
      onMessage(t(cancelled ? 'uploadCancelled' : 'uploadSuccess'))
    },
    onSettled: () => {
      invalidate()
      clearProgress()
    },
  })

  const cancelUpload = () => activeUpload.current?.abort()
  const retryUpload = retryQueue?.directory === workingDir ? retryQueue : null

  const zip = useZipExtraction(options, progress)

  return {
    ...zip,
    uploadMutation,
    uploadConflict,
    setUploadConflict,
    canCancelUpload: Boolean(uploadCapabilities?.cancel),
    canChooseUploadConflict: Boolean(uploadCapabilities?.conflict),
    cancelUpload,
    retryUpload,
    uploadPercent,
    uploadLabel,
  }
}
