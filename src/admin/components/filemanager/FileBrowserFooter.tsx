import { useFileManagerConfig } from '../../../provider.js'
import { AdminCancelButton } from '../../../components/form-buttons.js'

import { Button } from '../../../components/ui/button.js'

import { FileManagerIcon } from '../../../components/icons.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

interface FileBrowserFooterProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'canSelect'
    | 'canRename'
    | 'canMove'
    | 'canDelete'
    | 'canPick'
    | 'mode'
    | 'onCancelPick'
    | 'page'
    | 'setPage'
    | 'selected'
    | 'setSelected'
    | 'selectionMode'
    | 'setSelectionMode'
    | 'paginator'
    | 'selectedItems'
    | 'confirmPick'
    | 'beginRename'
    | 'beginDelete'
    | 'beginMove'
    | 'lastPage'
  >
}

export function FileBrowserFooter({ controller }: FileBrowserFooterProps) {
  const { t } = useFileManagerConfig()
  const {
    canSelect,
    canRename,
    canMove,
    canDelete,
    canPick,
    mode,
    onCancelPick,
    page,
    setPage,
    selected,
    setSelected,
    selectionMode,
    setSelectionMode,
    paginator,
    selectedItems,
    confirmPick,
    beginRename,
    beginDelete,
    beginMove,
    lastPage,
  } = controller
  return (
    <>
      {canSelect && selected.length > 0 ? (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-background/95 p-3 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80">
          <div className="text-sm font-medium">
            {t('selectedItems', { count: selected.length })}
            {selectionMode ? (
              <span className="ms-2 text-xs font-normal text-muted-foreground">
                {t('selectHint')}
              </span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {canRename && selected.length === 1 && selectedItems[0] ? (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => beginRename(selectedItems[0]!)}
              >
                <FileManagerIcon icon="pencil" className="text-base" />
                {t('rename')}
              </Button>
            ) : null}
            {canMove && (
              <Button type="button" size="sm" variant="outline" onClick={() => beginMove(selected)}>
                <FileManagerIcon icon="exit-right-corner" className="text-base" />
                {t('move')}
              </Button>
            )}
            {canDelete && (
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => beginDelete(selected)}
              >
                <FileManagerIcon icon="trash" className="text-base" />
                {t('delete')}
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => {
                setSelected([])
                setSelectionMode(false)
              }}
            >
              {t('clear')}
            </Button>
          </div>
        </div>
      ) : null}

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
