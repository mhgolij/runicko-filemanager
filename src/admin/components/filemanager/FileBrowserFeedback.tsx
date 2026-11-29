import { FileBrowserConflictSelect } from './FileBrowserConflictSelect.js'
import { useFileManagerConfig } from '../../../provider.js'
import { fileManagerErrorMessage as errorMessage } from './file-manager-error.js'

import { Alert, AlertDescription, AlertTitle } from '../../../components/ui/alert.js'
import { Button } from '../../../components/ui/button.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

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
    | 'setFlash'
    | 'pickError'
    | 'setPickError'
    | 'listQuery'
    | 'zipJob'
    | 'setZipQueueError'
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
    setFlash,
    pickError,
    setPickError,
    listQuery,
    zipJob,
    setZipQueueError,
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
      {flash ? (
        <Alert variant="success" appearance="light" close onClose={() => setFlash(null)}>
          <AlertTitle>{flash}</AlertTitle>
        </Alert>
      ) : null}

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

      {listQuery.isError ? (
        <Alert variant="destructive" appearance="light">
          <AlertTitle>{t('listFailed')}</AlertTitle>
          <AlertDescription>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2"
              onClick={() => void listQuery.refetch()}
            >
              {t('retry')}
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {zipInFlight && zipJob ? (
        <Alert variant="info" appearance="light">
          <AlertTitle>
            {t('zipBackground')} — {t(zipStatusMessages[zipJob.status])}
            {zipJob.original_name ? ` (${zipJob.original_name})` : ''}
          </AlertTitle>
          <AlertDescription>
            {zipJob.extract_mode === 'legacy_storage'
              ? t('legacyZipProgress', { disk: zipJob.disk })
              : t('zipProgress', { path: zipJob.working_dir, disk: zipJob.disk })}
          </AlertDescription>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary/70" />
          </div>
        </Alert>
      ) : null}

      {pickError ? (
        <Alert variant="destructive" appearance="light" close onClose={() => setPickError(null)}>
          <AlertTitle>{pickError}</AlertTitle>
        </Alert>
      ) : null}

      {mutationError ? (
        <Alert variant="destructive" appearance="light">
          <AlertTitle>{errorMessage(mutationError, t('operationFailed'))}</AlertTitle>
        </Alert>
      ) : null}

      {zipError ? (
        <Alert
          variant="destructive"
          appearance="light"
          close
          onClose={() => setZipQueueError(null)}
        >
          <AlertTitle>{zipError}</AlertTitle>
        </Alert>
      ) : null}
    </>
  )
}
