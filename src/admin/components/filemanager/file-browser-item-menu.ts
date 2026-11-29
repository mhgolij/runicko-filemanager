import type { Translate } from '../../../config/messages.js'
import type { FileManagerOperation } from '../../../config/permissions.js'
import { isLfmFolder, resolveLfmMediaUrl } from '../../lib/filemanager/items.js'
import type { LfmItem } from '../../lib/filemanager/types.js'
import type { AdminContextMenuItem } from '../overlay/AdminContextMenu.shared.js'
import type { AdminFileBrowserMode, FileBrowserPanel } from './file-browser.types.js'

interface ItemMenuOptions {
  item: LfmItem
  selection: string[]
  selectedItems: LfmItem[]
  mode: AdminFileBrowserMode
  t: Translate
  canOperate: (operation: FileManagerOperation) => boolean
  canBrowseFolder: (path: string) => boolean
  canDownloadItems: boolean
  canCopyItems: boolean
  isDownloading: boolean
  goTo: (path: string) => void
  openItem: (item: LfmItem) => void
  setFlash: (message: string) => void
  setPanel: (panel: FileBrowserPanel) => void
  download: (items: LfmItem[]) => void
  beginRename: (item: LfmItem) => void
  beginMove: (names: string[]) => void
  beginDelete: (names: string[]) => void
}

export function buildItemMenu({
  item, selection, selectedItems, mode, t, canOperate, canBrowseFolder,
  canDownloadItems, canCopyItems, isDownloading, goTo, openItem, setFlash,
  setPanel, download, beginRename, beginMove, beginDelete,
}: ItemMenuOptions): AdminContextMenuItem[] {
  const folder = isLfmFolder(item)
  const targets = selection.includes(item.name) && selection.length > 1 ? selection : [item.name]
  const multi = targets.length > 1
  const targetItems = multi ? selectedItems : [item]
  const items: AdminContextMenuItem[] = []

  if (folder && canBrowseFolder(item.url)) {
    items.push({
      id: 'open',
      label: t('openFolder'),
      icon: 'folder',
      onSelect: () => goTo(item.url),
    })
  } else if (!folder) {
    if (canOperate(mode === 'picker' ? 'pick' : 'view')) items.push({
      id: 'open',
      label: mode === 'picker' ? t('selectFile') : t('view'),
      icon: mode === 'picker' ? 'check' : 'eye',
      onSelect: () => openItem(item),
    })
    if (mode !== 'picker' && canOperate('copyPath')) {
      items.push({
        id: 'copy',
        label: t('copyPath'),
        icon: 'copy',
        onSelect: () => {
          if (!canOperate('copyPath')) return
          void navigator.clipboard.writeText(resolveLfmMediaUrl(item.url))
          setFlash(t('pathCopied'))
        },
      })
    }
  }

  if (!folder && !multi && canOperate('view')) items.push({
    id: 'preview',
    label: t('preview'),
    icon: 'eye',
    onSelect: () => setPanel({ kind: 'preview', item }),
  })
  if (!multi && canOperate('properties')) items.push({
    id: 'properties',
    label: t('properties'),
    onSelect: () => setPanel({ kind: 'properties', item }),
  })
  if (canOperate('download') && (canDownloadItems || (!folder && !multi))) items.push({
    id: 'download',
    label: t(multi || folder ? 'downloadZip' : 'download'),
    disabled: isDownloading,
    onSelect: () => download(targetItems),
  })
  if (mode === 'page' && canCopyItems && canOperate('copy')) items.push({
    id: 'copyItems',
    label: t('copyFiles'),
    onSelect: () => setPanel({ kind: 'copy', items: targetItems }),
  })

  if (!multi && canOperate('rename')) {
    items.push({
      id: 'rename',
      label: t('rename'),
      icon: 'pencil',
      separatorBefore: true,
      onSelect: () => beginRename(item),
    })
  }

  if (canOperate('move')) items.push({
    id: 'move',
    label: multi ? t('moveItems', { count: targets.length }) : t('move'),
    icon: 'exit-right-corner',
    separatorBefore: multi,
    onSelect: () => beginMove(targets),
  })

  if (canOperate('delete')) items.push({
    id: 'delete',
    label: multi ? t('deleteItems', { count: targets.length }) : t('delete'),
    icon: 'trash',
    danger: true,
    onSelect: () => beginDelete(targets),
  })

  return items
}
