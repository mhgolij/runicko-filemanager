import { filePolicyMessage } from './file-policy-message.js'
import { checkFilePolicy } from '../../../config/file-policy.js'
import { useFileManagerAdapter, useFileManagerConfig } from '../../../provider.js'
import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  type ZipExtractJob,
  type ZipExtractMode,
} from '../../../api/types/admin/filemanager.js'
import { fileManagerErrorMessage as errorMessage } from './file-manager-error.js'

import type { FileBrowserUploadOptions, UploadProgress } from './file-browser-upload.types.js'

export function useZipExtraction({
  type, disk, workingDir, filePolicy, canExtractZip, canExtractLegacyZip,
  requirePermission, invalidate, onMessage,
}: FileBrowserUploadOptions, progress: UploadProgress) {
  const { setUploadLabel, setUploadPercent, beginUpload, clearProgress } = progress
  const { fetchZipExtractStatus, queueZipExtract } = useFileManagerAdapter()
  const settings = useFileManagerConfig()
  const { t } = settings
  const legacyZip = settings.legacyZip && canExtractLegacyZip
  const hasFileLimits = Boolean(filePolicy.accept?.trim()) ||
    filePolicy.maxFileBytes !== undefined || filePolicy.maxFiles !== undefined
  const zipEnabled = Boolean(fetchZipExtractStatus && queueZipExtract) &&
    (filePolicy.allowZipExtraction ?? !hasFileLimits)
  const [zipJob, setZipJob] = useState<ZipExtractJob | null>(null)
  const [zipQueueError, setZipQueueError] = useState<string | null>(null)
  const [legacyStorageZip, setLegacyStorageZip] = useState(true)


  const zipExtractMode: ZipExtractMode = legacyZip && legacyStorageZip ? 'legacy_storage' : 'file_manager'

  const zipMutation = useMutation({
    mutationFn: (file: File) => {
      requirePermission('extractZip')
      if (zipExtractMode === 'legacy_storage') requirePermission('extractLegacyZip')
      if (!zipEnabled || !queueZipExtract) {
        throw new Error(t('zipDisabled'))
      }
      const violation = checkFilePolicy(
        [{ name: file.name, sizeBytes: file.size }],
        { maxFileBytes: filePolicy.maxZipBytes ?? filePolicy.maxFileBytes },
      )
      if (violation) throw new Error(filePolicyMessage(violation, settings))
      setUploadLabel(t('zipUploadName', { name: file.name }))
      beginUpload()
      return queueZipExtract({
        type,
        disk,
        workingDir,
        file,
        extractMode: zipExtractMode,
        onProgress: setUploadPercent,
      })
    },
    onSuccess: ({ job, message }) => {
      setZipQueueError(null)
      setZipJob(job)
      onMessage(message)
      setUploadPercent(100)
      clearProgress()
    },
    onError: (error) => {
      setZipQueueError(errorMessage(error, t('operationFailed')))
      setUploadPercent(null)
      setUploadLabel(null)
    },
  })

  const jobId = zipJob?.id
  const jobStatus = zipJob?.status
  useEffect(() => {
    if (!fetchZipExtractStatus || !jobId || jobStatus === 'completed' || jobStatus === 'failed') return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    const tick = async () => {
      try {
        const next = await fetchZipExtractStatus(jobId)
        if (cancelled) return
        setZipJob(next)
        if (next.status === 'completed') {
          const legacy = next.extract_mode === 'legacy_storage'
          onMessage(
            next.uploaded > 0
              ? legacy
                ? t('legacyZipDone', { count: next.uploaded })
                : t('zipDone', { count: next.uploaded, directories: next.directories })
              : t('zipEmpty'),
          )
          invalidate()
        }
        if (next.status === 'failed') {
          setZipQueueError(next.error_message || t('zipFailed'))
        }
      } catch (error) {
        if (!cancelled) setZipQueueError(errorMessage(error, t('operationFailed')))
      }
      if (!cancelled) timer = setTimeout(() => void tick(), 2500)
    }
    void tick()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [jobId, jobStatus, invalidate, onMessage, fetchZipExtractStatus, t])

  const zipInFlight =
    zipMutation.isPending ||
    (zipJob != null && (zipJob.status === 'pending' || zipJob.status === 'processing'))
  return {
    zipEnabled: zipEnabled && canExtractZip,
    legacyZip,
    zipMutation,
    zipJob,
    zipQueueError,
    setZipQueueError,
    legacyStorageZip,
    setLegacyStorageZip,
    zipInFlight,
  }
}
