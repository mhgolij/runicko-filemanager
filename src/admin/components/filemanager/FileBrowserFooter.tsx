import { useFileManagerConfig } from '../../../provider.js'
import { AdminCancelButton } from '../../../components/form-buttons.js'

import { Button } from '../../../components/ui/button.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

interface FileBrowserFooterProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'canPick'
    | 'mode'
    | 'onCancelPick'
    | 'page'
    | 'setPage'
    | 'paginator'
    | 'selectedItems'
    | 'confirmPick'
    | 'lastPage'
  >
}

export function FileBrowserFooter({ controller }: FileBrowserFooterProps) {
  const { t } = useFileManagerConfig()
  const {
    canPick,
    mode,
    onCancelPick,
    page,
    setPage,
    paginator,
    selectedItems,
    confirmPick,
    lastPage,
  } = controller
  return (
    <>
      {paginator && lastPage > 1 ? (
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>
            {t('pagination', { page: paginator.current_page, pages: lastPage, total: paginator.total })}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              {t('previous')}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={page >= lastPage}
              onClick={() => setPage((p) => p + 1)}
            >
              {t('next')}
            </Button>
          </div>
        </div>
      ) : null}

      {mode === 'picker' ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <span className="text-xs text-muted-foreground">
            {t('selectedFiles', { count: selectedItems.filter((item) => item.is_file).length })}
          </span>
          <div className="flex gap-2">
            <AdminCancelButton onClick={() => onCancelPick?.()} />
            {canPick && (
              <Button
                type="button"
                disabled={selectedItems.filter((item) => item.is_file).length === 0}
                onClick={confirmPick}
              >
                {t('confirmSelection')}
              </Button>
            )}
          </div>
        </div>
      ) : null}
    </>
  )
}
