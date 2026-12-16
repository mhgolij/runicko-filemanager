import type { Translate } from '../../../config/messages.js'
import type { FileManagerOperation } from '../../../config/permissions.js'
import { isFolder, resolveMediaUrl } from '../../lib/filemanager/items.js'
import type { FileManagerItem } from '../../lib/filemanager/types.js'
import type { AdminContextMenuItem } from '../overlay/AdminContextMenu.shared.js'
import type { AdminFileBrowserMode, FileBrowserPanel } from './file-browser.types.js'

interface ItemMenuOptions {
  item: FileManagerItem
  selection: string[]
  selectedItems: FileManagerItem[]
  mode: AdminFileBrowserMode
  t: Translate
  canOperate: (operation: FileManagerOperation) => boolean
  canBrowseFolder: (path: string) => boolean
  canDownloadItems: boolean
  canCopyItems: boolean
  isDownloading: boolean
  goTo: (path: string) => void
  openItem: (item: FileManagerItem) => void
  setFlash: (message: string) => void
  setPanel: (panel: FileBrowserPanel) => void
  download: (items: FileManagerItem[]) => void
  beginRename: (items: FileManagerItem[]) => void
  beginMove: (names: string[]) => void
  beginDelete: (names: string[]) => void
}

export function buildItemMenu({
  item, selection, selectedItems, mode, t, canOperate, canBrowseFolder,
  canDownloadItems, canCopyItems, isDownloading, goTo, openItem, setFlash,
  setPanel, download, beginRename, beginMove, beginDelete,
}: ItemMenuOptions): AdminContextMenuItem[] {
  const folder = isFolder(item)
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
    if (mode === 'picker' && canOperate('pick')) items.push({
      id: 'open',
      label: t('selectFile'),
      icon: 'check',
      onSelect: () => openItem(item),
    })
  }

  if (!folder && !multi && canOperate('view')) items.push({
    id: 'preview',
    label: t('preview'),
    icon: 'eye',
    onSelect: () => setPanel({ kind: 'preview', item }),
  })
  if (!folder && mode !== 'picker' && canOperate('copyPath')) {
    items.push({
      id: 'copy',
      separatorBefore: items.length > 0,
      label: t('copyPath'),
      icon: 'link',
      onSelect: () => {
        if (!canOperate('copyPath')) return
        void navigator.clipboard.writeText(resolveMediaUrl(item.url))
        setFlash(t('pathCopied'))
      },
    })
  }
  if (canOperate('download') && (canDownloadItems || (!folder && !multi))) items.push({
    id: 'download',
    separatorBefore: items.length > 0 && items.at(-1)?.id !== 'copy',
    label: t(multi || folder ? 'downloadZip' : 'download'),
    icon: 'download',
    disabled: isDownloading,
    onSelect: () => download(targetItems),
  })
  if (!multi && canOperate('properties')) items.push({
    id: 'properties',
    separatorBefore: items.length > 0,
    label: t('properties'),
    icon: 'information-2',
    onSelect: () => setPanel({ kind: 'properties', item }),
  })

  const quick: AdminContextMenuItem[] = []
  if (mode === 'page' && canCopyItems && canOperate('copy')) quick.push({
    id: 'copyItems',
    label: t('copyFiles'),
    icon: 'copy',
    onSelect: () => setPanel({ kind: 'copy', items: targetItems }),
  })

  if (canOperate('move')) quick.push({
    id: 'move',
    label: multi ? t('moveItems', { count: targets.length }) : t('move'),
    icon: 'scissors',
    onSelect: () => beginMove(targets),
  })

  if (canOperate('rename')) {
    quick.push({
      id: 'rename',
      label: t('rename'),
      icon: 'pencil',
      onSelect: () => beginRename(targetItems),
    })
  }

  if (canOperate('delete')) quick.push({
    id: 'delete',
    label: multi ? t('deleteItems', { count: targets.length }) : t('delete'),
    icon: 'trash',
    danger: true,
    onSelect: () => beginDelete(targets),
  })

  return [...quick.map(item => ({ ...item, quick: true })), ...items]
}
