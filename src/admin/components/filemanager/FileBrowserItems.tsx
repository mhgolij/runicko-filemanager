import { useFileManagerConfig } from '../../../provider.js'
import { FileCard, FileRow } from './AdminFileItems.js'

import { openAdminContextMenu } from '../overlay/AdminContextMenu.shared.js'

import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

interface FileBrowserItemsProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'canUpload'
    | 'canSelect'
    | 'canView'
    | 'mode'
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
          if ((event.target as HTMLElement).closest('[data-lfm-item]')) return
          openAdminContextMenu(event, buildEmptyMenu(), setContextMenu)
        }}
      >
        {listQuery.isLoading ? (
          <p className="p-8 text-center text-sm text-muted-foreground">{t('loading')}</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 p-12 text-center">
            <FileManagerIcon icon="folder" className="text-3xl text-muted-foreground" />
            <p className="text-sm text-muted-foreground">
              {t('emptyFolder')}
            </p>
            {(canUpload || zipEnabled) && (
              <p className="text-[0.7rem] text-muted-foreground">{t('folderHint')}</p>
            )}
          </div>
        ) : view === 'grid' ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
            {items.map((item) => (
              <FileCard
                key={`${item.name}-${item.url}`}
                item={item}
                selected={canSelect && selected.includes(item.name)}
                selectionMode={canSelect && selectionMode}
                showPreview={canView}
                onToggle={canSelect ? () => toggleSelect(item) : undefined}
                onOpen={() => handleItemActivate(item)}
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
              <tbody>
                {items.map((item) => (
                  <FileRow
                    key={`${item.name}-${item.url}`}
                    item={item}
                    selected={canSelect && selected.includes(item.name)}
                    selectionMode={canSelect && selectionMode}
                    showPreview={canView}
                    onToggle={canSelect ? () => toggleSelect(item) : undefined}
                    onOpen={() => handleItemActivate(item)}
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
