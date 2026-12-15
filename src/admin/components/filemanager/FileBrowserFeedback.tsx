import { FileBrowserConflictSelect } from './FileBrowserConflictSelect.js'
import { useFileManagerConfig } from '../../../provider.js'
import { fileManagerErrorMessage as errorMessage } from './file-manager-error.js'

import { useEffect, useState, type ReactNode } from 'react'
import { CircleCheck, CircleAlert, X } from 'lucide-react'
import { Button } from '../../../components/ui/button.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

function Toast({ success, children }: { success?: boolean; children: ReactNode }) {
  const { toastAutoClose, t } = useFileManagerConfig()
  const [closed, setClosed] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (closed || paused || toastAutoClose === false) return
    const timer = setTimeout(() => setClosed(true), toastAutoClose)
    return () => clearTimeout(timer)
  }, [closed, paused, toastAutoClose])

  if (closed) return null
  return (
    <div
      role={success ? 'status' : 'alert'}
      className="pointer-events-auto flex items-center gap-3 rounded-xl border border-border bg-background p-4 text-sm text-foreground shadow-lg motion-safe:animate-in motion-safe:fade-in"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {success ? <CircleCheck aria-hidden className="size-5 shrink-0 text-green-600" />
        : <CircleAlert aria-hidden className="size-5 shrink-0 text-destructive" />}
      <div className="min-w-0 flex-1 wrap-anywhere">{children}</div>
      <button type="button" aria-label={t('close')} className="rounded-md p-1 hover:bg-muted" onClick={() => setClosed(true)}>
        <X className="size-4" />
      </button>
    </div>
  )
}

const zipStatusMessages = {
  pending: 'zipPending',
  processing: 'zipProcessing',
  completed: 'zipCompleted',
  failed: 'zipJobFailed',
} as const

interface FileBrowserFeedbackProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'flash'
    | 'pickError'
    | 'listQuery'
    | 'zipJob'
    | 'uploadPercent'
    | 'uploadLabel'
    | 'zipInFlight'
    | 'canUpload'
    | 'busy'
    | 'uploadMutation'
    | 'uploadFiles'
    | 'uploadConflict'
    | 'setUploadConflict'
    | 'canCancelUpload'
    | 'canChooseUploadConflict'
    | 'cancelUpload'
    | 'retryUpload'
    | 'mutationError'
    | 'zipError'
  >
}

export function FileBrowserFeedback({ controller }: FileBrowserFeedbackProps) {
  const { t } = useFileManagerConfig()
  const {
    flash,
    pickError,
    listQuery,
    zipJob,
    uploadPercent,
    uploadLabel,
    zipInFlight,
    mutationError,
    zipError,
  } = controller
  return (
    <>
      {controller.canUpload && controller.canChooseUploadConflict && (
        <details className="text-sm">
          <summary className="cursor-pointer">{t('uploadSettings')}</summary>
          <div className="mt-2 max-w-xs">
            <FileBrowserConflictSelect value={controller.uploadConflict} onChange={controller.setUploadConflict} />
          </div>
        </details>
      )}
      {controller.canUpload && controller.retryUpload && !controller.busy && (
        <Button variant="outline" size="sm" className="self-start" onClick={() => {
          const queued = controller.retryUpload
          if (queued) controller.uploadFiles(queued.files, queued.uploaded)
        }}>{t('retry')} ({controller.retryUpload.files.length})</Button>
      )}
      {uploadPercent !== null ? (
        <div className="rounded-xl border border-border bg-muted/30 p-3">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
            <span className="truncate text-muted-foreground">{uploadLabel ?? t('uploading')}</span>
            <span className="font-medium tabular-nums" dir="ltr">
              {uploadPercent}%
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out"
              style={{ width: `${Math.max(2, uploadPercent)}%` }}
            />
          </div>
          {controller.canCancelUpload && controller.uploadMutation.isPending && (
            <Button variant="outline" size="sm" className="mt-2" onClick={controller.cancelUpload}>{t('cancel')}</Button>
          )}
        </div>
      ) : null}

      <div className="pointer-events-none fixed bottom-0 end-0 z-[9999] flex max-h-[85vh] w-[min(26rem,100vw)] flex-col gap-2 overflow-y-auto p-4">
        {flash && <Toast success key={flash.id}>{flash.message}</Toast>}
        {listQuery.isError && (
          <Toast key={listQuery.errorUpdatedAt}>
            {t('listFailed')}
            {listQuery.data && (
              <Button type="button" size="sm" variant="outline" className="ms-2" onClick={() => void listQuery.refetch()}>
                {t('retry')}
              </Button>
            )}
          </Toast>
        )}
        {pickError && <Toast key={pickError.id}>{pickError.message}</Toast>}
        {mutationError && <Toast key={errorMessage(mutationError, t('operationFailed'))}>{errorMessage(mutationError, t('operationFailed'))}</Toast>}
        {zipError && <Toast key={zipError}>{zipError}</Toast>}
      </div>

      {zipInFlight && zipJob ? (
        <div role="status" className="rounded-xl border border-border bg-muted/30 p-3 text-sm">
          <strong>
            {t('zipBackground')} — {t(zipStatusMessages[zipJob.status])}
            {zipJob.original_name ? ` (${zipJob.original_name})` : ''}
          </strong>
          <p>
            {zipJob.extract_mode === 'legacy_storage'
              ? t('legacyZipProgress', { disk: zipJob.disk })
              : t('zipProgress', { path: zipJob.working_dir, disk: zipJob.disk })}
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary/70" />
          </div>
        </div>
      ) : null}

    </>
  )
}
