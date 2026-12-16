import { Button } from '../../../components/ui/button.js'
import { useFileManagerConfig } from '../../../provider.js'
import { FileCard, FileRow } from './AdminFileItems.js'

import { openAdminContextMenu } from '../overlay/AdminContextMenu.shared.js'

import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

interface FileBrowserItemsProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'appliedKeyword'
    | 'currentDir'
    | 'fileInputRef'
    | 'canUpload'
    | 'canSelect'
    | 'canView'
    | 'mode'
    | 'itemSize'
    | 'view'
    | 'selected'
    | 'setContextMenu'
    | 'selectionMode'
    | 'listQuery'
    | 'items'
    | 'uploadFiles'
    | 'zipEnabled'
    | 'zipMutation'
    | 'toggleSelect'
    | 'handleItemActivate'
    | 'busy'
    | 'buildEmptyMenu'
    | 'onItemContextMenu'
  >
}

export function FileBrowserItems({ controller }: FileBrowserItemsProps) {
  const { t } = useFileManagerConfig()
  const {
    canUpload,
    canSelect,
    canView,
    mode,
    view,
    selected,
    setContextMenu,
    selectionMode,
    listQuery,
    items,
    uploadFiles,
    zipEnabled,
    zipMutation,
    toggleSelect,
    handleItemActivate,
    busy,
    buildEmptyMenu,
    onItemContextMenu,
  } = controller
  return (
    <>
      <div
        className={cn(
          'min-h-[22rem] rounded-xl border border-border bg-muted/20 p-3',
          items.length === 0 && 'flex flex-col justify-center',
          mode === 'picker' && 'max-h-[55vh] overflow-y-auto',
          mode === 'page' && 'min-h-[min(60vh,640px)]',
        )}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          if (busy) return
          const files = Array.from(event.dataTransfer.files ?? [])
          if (files.length === 0) return
          const onlyZip =
            files.length === 1 &&
            (files[0]!.type === 'application/zip' ||
              files[0]!.type === 'application/x-zip-compressed' ||
              files[0]!.name.toLowerCase().endsWith('.zip'))
          if (zipEnabled && onlyZip) {
            zipMutation.mutate(files[0]!)
            return
          }
          if (canUpload) uploadFiles(files)
        }}
        onContextMenu={(event) => {
          if ((event.target as HTMLElement).closest('[data-file-manager-item]')) return
          openAdminContextMenu(event, buildEmptyMenu(), setContextMenu)
        }}
      >
        {listQuery.isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">{t('loading')}</p>
        ) : !listQuery.data && listQuery.isError ? (
          <div className="text-center">
            <p className="mb-3 text-sm">{t('listFailed')}</p>
            <Button type="button" variant="outline" disabled={listQuery.isFetching} onClick={() => void listQuery.refetch()}>
              {t('retry')}
            </Button>
          </div>
        ) : items.length === 0 && controller.appliedKeyword ? (
          <p className="text-center text-sm text-muted-foreground">{t('noResults')}</p>
        ) : items.length === 0 ? (
          <div className={cn('flex flex-col items-center gap-3 rounded-xl px-4 py-10 text-center',
            canUpload && 'border border-dashed border-primary/30 bg-primary/5')}>
            <div aria-hidden="true" className="relative mb-2 grid size-20 place-items-center rounded-full bg-primary/10 text-primary">
              <FileManagerIcon icon="folder" className="-rotate-6 text-5xl" />
              {canUpload && <span className="absolute bottom-0 end-0 grid size-8 place-items-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
                <FileManagerIcon icon="plus" className="text-lg" />
              </span>}
            </div>
            {canUpload ? (
              <>
                <p className="max-w-sm text-sm font-medium leading-6">{t('emptyFolder')}</p>
                <Button type="button" size="sm" disabled={busy || !controller.currentDir} onClick={() => controller.fileInputRef.current?.click()}>
                  <FileManagerIcon icon="cloud-add" className="text-base" />
                  {t('uploadFile')}
                </Button>
              </>
            ) : <p className="font-medium">{t('emptyFolderTitle')}</p>}
          </div>
        ) : view === 'grid' ? (
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: `repeat(auto-fill, min(100%, ${controller.itemSize}px))` }}
          >
            {items.map((item) => (
              <FileCard
                key={`${item.name}-${item.url}`}
                item={item}
                selected={canSelect && selected.includes(item.name)}
                selectionMode={canSelect && selectionMode}
                showPreview={canView}
                onToggle={canSelect ? () => toggleSelect(item) : undefined}
                onOpen={(clickCount) => handleItemActivate(item, clickCount)}
                onContextMenu={(event) => onItemContextMenu(event, item)}
              />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-sm">
              <thead className="text-xs text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="w-10 px-2 py-2 text-start font-medium" />
                  <th className="px-2 py-2 text-start font-medium">{t('name')}</th>
                  <th className="px-2 py-2 text-start font-medium">{t('time')}</th>
                </tr>
              </thead>
              <tbody style={{ fontSize: controller.itemSize / 5 }}>
                {items.map((item) => (
                  <FileRow
                    key={`${item.name}-${item.url}`}
                    item={item}
                    selected={canSelect && selected.includes(item.name)}
                    selectionMode={canSelect && selectionMode}
                    showPreview={canView}
                    onToggle={canSelect ? () => toggleSelect(item) : undefined}
                    onOpen={(clickCount) => handleItemActivate(item, clickCount)}
                    onContextMenu={(event) => onItemContextMenu(event, item)}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
