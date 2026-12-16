import { splitName } from './batch-rename.js'
import { useFileBrowserListing } from './useFileBrowserListing.js'
import { emitFileBrowserPicks } from './emit-file-browser-picks.js'
import { safeFileUrl } from './safe-file-url.js'
import { buildItemMenu } from './file-browser-item-menu.js'
import type { AdminFileBrowserProps, FileBrowserPanel } from './file-browser.types.js'
import type { FileManagerOperation } from '../../../config/permissions.js'
import { useFileBrowserMutations } from './useFileBrowserMutations.js'
import { useFileBrowserPermissions } from './useFileBrowserPermissions.js'
import { useFileBrowserUploads } from './useFileBrowserUploads.js'
import { fileManagerErrorMessage as errorMessage } from './file-manager-error.js'

import {
  useMemo,
  useEffect,
  useRef,
  useCallback,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  isFolder,
  resolveMediaUrl,
} from '../../lib/filemanager/items.js'

import { useFileManagerAdapter, useFileManagerConfig } from '../../../provider.js'
import type { FileManagerItem } from '../../lib/filemanager/types.js'

import {
  openAdminContextMenu,
  type AdminContextMenuItem,
  type AdminContextMenuState,
} from '../overlay/AdminContextMenu.shared.js'

function useToastMessage() {
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null)
  const notify = useCallback((message: string | null) => {
    setToast(previous => message ? { message, id: (previous?.id ?? 0) + 1 } : null)
  }, [])
  return [toast, notify] as const
}

export function useFileBrowserSession({
  type,
  disk,
  mode = 'page',
  multiple = false,
  className,
  filePolicy: overrides,
  pickAfterUpload,
  onPick,
  onPickMedia,
  onCancelPick,
}: AdminFileBrowserProps & { disk: string }) {
  const settings = useFileManagerConfig()
  const { t } = settings
  const filePolicy = { ...settings.filePolicy, ...overrides }
  const fileInputRef = useRef<HTMLInputElement>(null)
  const zipInputRef = useRef<HTMLInputElement>(null)

  const adapter = useFileManagerAdapter()
  const { fetchItems, registerMedia } = adapter

  const [itemSize, setItemSize] = useState(160)
  const [workingDir, setWorkingDir] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const [flash, setFlash] = useToastMessage()
  const [pickError, setPickError] = useToastMessage()

  const [folderOpen, setFolderOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [renameOpen, setRenameOpen] = useState(false)
  const [renameValue, setRenameValue] = useState('')
  const [renameTargets, setRenameTargets] = useState<FileManagerItem[]>([])
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [moveOpen, setMoveOpen] = useState(false)
  const [moveTarget, setMoveTarget] = useState('')
  const [contextMenu, setContextMenu] = useState<AdminContextMenuState>(null)
  const [panel, setPanel] = useState<FileBrowserPanel | null>(null)
  const [selectionMode, setSelectionMode] = useState(false)
  const { allowed, can } = useFileBrowserPermissions(settings.permissions, { type, disk, mode, workingDir })
  const canBrowse = allowed('browse')
  const canCreateFolder = canBrowse && allowed('createFolder')
  const canUpload = canBrowse && allowed('upload')
  const canExtractZip = canBrowse && allowed('extractZip')
  const canExtractLegacyZip = canExtractZip && allowed('extractLegacyZip')
  const canRename = canBrowse && allowed('rename')
  const canMove = canBrowse && allowed('move')
  const canDelete = canBrowse && allowed('delete')
  const canPick = canBrowse && allowed('pick')
  const canView = canBrowse && allowed('view')
  const canSelect = (mode === 'page' && (
    (Boolean(adapter.downloadItems) && allowed('download')) ||
    (Boolean(adapter.copyItems) && allowed('copy'))
  )) || canRename || canMove || canDelete || (mode === 'picker' && canPick)

  useEffect(() => {
    setContextMenu(null)
    if (!canCreateFolder) setFolderOpen(false)
    if (!canRename) setRenameOpen(false)
    if (!canMove) setMoveOpen(false)
    if (!canDelete) setDeleteOpen(false)
    if (!canSelect) {
      setSelected([])
      setSelectionMode(false)
    }
  }, [
    settings.permissions, workingDir, canBrowse, canCreateFolder, canRename,
    canMove, canDelete, canPick, canView, canUpload, canExtractZip,
    canExtractLegacyZip, canSelect,
  ])

  const canOperate = (operation: FileManagerOperation) =>
    can('browse', workingDir) && can(operation, workingDir)
  const requirePermission = (operation: FileManagerOperation) => {
    if (!canOperate(operation)) throw new Error(t('permissionDenied'))
  }

  const {
    listQuery, items, folders, crumbs, paginator, lastPage, rootDir, currentDir,
    page, setPage, sort, setSort, view, setView,
    appliedKeyword, refreshList, keyword, setKeyword, setAppliedKeyword, invalidate,
  } = useFileBrowserListing({
    type, disk, workingDir, canBrowse, fetchItems,
  })
  async function refreshManually() {
    if (await refreshList()) setFlash(t('listRefreshed'))
  }

  const currentLocation = { type, disk, workingDir: currentDir }

  const downloadMutation = useMutation({
    mutationFn: async (items: FileManagerItem[]) => {
      requirePermission('download')
      const result = adapter.downloadItems
        ? await adapter.downloadItems({ ...currentLocation, items })
        : { url: items[0]?.url, filename: items[0]?.name }
      const url = result.url && safeFileUrl(result.url)
      if (!url) throw new Error(t('unsafeDownload'))
      const link = document.createElement('a')
      link.href = url
      link.download = result.filename ?? ''
      link.target = '_blank'
      link.rel = 'noopener noreferrer'
      document.body.append(link)
      link.click()
      link.remove()
    },
  })

  const selectedItems = useMemo(
    () => items.filter((item) => selected.includes(item.name)),
    [items, selected],
  )

  const {
    uploadMutation,
    uploadConflict,
    setUploadConflict,
    canCancelUpload,
    canChooseUploadConflict,
    cancelUpload,
    retryUpload,
    zipEnabled,
    legacyZip,
    zipMutation,
    zipJob,
    zipQueueError,
    setZipQueueError,
    uploadPercent,
    uploadLabel,
    legacyStorageZip,
    setLegacyStorageZip,
    zipInFlight,
  } = useFileBrowserUploads({
    type,
    disk,
    filePolicy,
    canExtractZip,
    canExtractLegacyZip,
    requirePermission,
    workingDir: currentDir,
    invalidate,
    onMessage: setFlash,
  })

  const { folderMutation, renameMutation, deleteMutation, moveMutation } = useFileBrowserMutations({
    location: currentLocation,
    folderName,
    renameTargets,
    renameValue,
    moveTarget,
    selected,
    t,
    requirePermission,
    invalidate,
    setFlash,
    clearSelection: () => setSelected([]),
    onFolderCreated: () => {
      setFolderOpen(false)
      setFolderName('')
    },
    onRenamed: () => {
      setRenameOpen(false)
      setRenameTargets([])
    },
    onDeleted: () => setDeleteOpen(false),
    onMoved: () => {
      setMoveOpen(false)
      setMoveTarget('')
    },
  })

  const goTo = (path: string) => {
    if (!can('browse') || !can('browse', path)) return
    setPickError(null)
    setPanel(null)
    setWorkingDir(path)
    setPage(1)
    setSelected([])
    setSelectionMode(false)
  }

  const toggleSelect = (item: FileManagerItem) => {
    setSelected((prev) => {
      if (prev.includes(item.name)) {
        const next = prev.filter((name) => name !== item.name)
        if (next.length === 0) setSelectionMode(false)
        return next
      }
      setSelectionMode(true)
      return [...prev, item.name]
    })
  }

  const handleItemActivate = (item: FileManagerItem, clickCount: number) => {
    if (item.is_image) {
      // Keyboard activation has a click count of zero.
      if (clickCount === 0 || clickCount === 2) openItem(item)
      else if (clickCount === 1 && canSelect && !selected.includes(item.name)) toggleSelect(item)
      return
    }
    if (canSelect && selectionMode) {
      toggleSelect(item)
      return
    }
    openItem(item)
  }

  const emitPicks = (fileItems: FileManagerItem[]) => emitFileBrowserPicks({
    fileItems,
    multiple,
    imagesOnly: type === 'image',
    filePolicy,
    settings,
    disk,
    workingDir: currentLocation.workingDir,
    canOperate,
    registerMedia,
    setPickError,
    onPick,
    onPickMedia,
  })

  const uploadFiles = (files: File[], alreadyUploaded?: FileManagerItem[]) => {
    if (!canOperate('upload') || uploadMutation.isPending || zipInFlight) return
    setFlash(null)
    setPickError(null)
    uploadMutation.mutate({ files, alreadyUploaded }, {
      onSuccess: ({ items, cancelled }) => {
        if (!cancelled && mode === 'picker' && pickAfterUpload && items.length) {
          void emitPicks(items.filter((item) => item.is_file))
        }
      },
    })
  }

  const openItem = (item: FileManagerItem) => {
    if (isFolder(item)) {
      goTo(item.url)
      return
    }
    if (mode === 'picker') {
      void emitPicks([item])
      return
    }
    if (!canOperate('view')) return
    window.open(resolveMediaUrl(item.url), '_blank', 'noopener,noreferrer')
  }

  const confirmPick = () => {
    const fileItems = selectedItems.filter((item) => item.is_file)
    if (fileItems.length === 0) return
    void emitPicks(multiple ? fileItems : fileItems.slice(0, 1))
  }

  const beginRename = (targets: FileManagerItem[]) => {
    const item = targets[0]
    if (!item || renameMutation.isPending) return
    if (!canOperate('rename')) return
    setRenameTargets(targets)
    setRenameValue(targets.length > 1 ? splitName(item).base : item.name)
    setRenameOpen(true)
  }

  const beginDelete = (names: string[]) => {
    if (!canOperate('delete')) return
    setSelected(names)
    setDeleteOpen(true)
  }

  const beginMove = (names: string[]) => {
    if (!canOperate('move')) return
    setSelected(names)
    setMoveTarget('')
    setMoveOpen(true)
  }

  const busy = uploadMutation.isPending || zipInFlight

  const buildEmptyMenu = () => ([
    {
      id: 'upload',
      label: t('uploadFile'),
      icon: 'cloud-add',
      disabled: !currentDir || busy,
      onSelect: () => fileInputRef.current?.click(),
    },
    {
      id: 'zip',
      label: t('uploadZipWithFolders'),
      icon: 'file-up',
      disabled: !zipEnabled || !currentDir || busy,
      onSelect: () => zipInputRef.current?.click(),
    },
    {
      id: 'folder',
      label: t('newFolder'),
      icon: 'plus',
      onSelect: () => {
        if (canOperate('createFolder')) setFolderOpen(true)
      },
    },
    {
      id: 'refresh',
      label: t('refresh'),
      icon: 'arrows-circle',
      separatorBefore: true,
      onSelect: refreshManually,
    },
  ] satisfies AdminContextMenuItem[]).filter(({ id }) => {
    if (id === 'upload') return canUpload
    if (id === 'zip') return canExtractZip
    if (id === 'folder') return canCreateFolder
    return true
  })

  const onItemContextMenu = (event: ReactMouseEvent, item: FileManagerItem) => {
    if (!can('browse', workingDir)) return
    const menu = buildItemMenu({
      item,
      selection: selected,
      selectedItems,
      mode,
      t,
      canOperate,
      canBrowseFolder: (path) => can('browse', path),
      canDownloadItems: Boolean(adapter.downloadItems),
      canCopyItems: Boolean(adapter.copyItems),
      isDownloading: downloadMutation.isPending,
      goTo,
      openItem,
      setFlash,
      setPanel,
      download: downloadMutation.mutate,
      beginRename,
      beginMove,
      beginDelete,
    })
    if (menu.length === 0) return
    if (canSelect && !selected.includes(item.name)) setSelected([item.name])
    openAdminContextMenu(event, menu, setContextMenu)
  }

  const mutationError =
    downloadMutation.error ||
    uploadMutation.error ||
    folderMutation.error ||
    renameMutation.error ||
    deleteMutation.error ||
    moveMutation.error
  const zipError = zipQueueError || (zipMutation.error ? errorMessage(zipMutation.error, t('operationFailed')) : null)
  return {
    type,
    mode,
    panel,
    setPanel,
    currentLocation,
    can,
    canOperate,
    requirePermission,
    downloadMutation,
    trashEnabled: Boolean(adapter.trash),
    className,
    allowed,
    canBrowse,
    canCreateFolder,
    canUpload,
    canRename,
    canMove,
    canDelete,
    canPick,
    canView,
    canSelect,
    onCancelPick,
    fileInputRef,
    zipInputRef,
    workingDir,
    page,
    setPage,
    sort,
    setSort,
    view,
    setView,
    itemSize,
    setItemSize,
    keyword,
    setKeyword,
    setAppliedKeyword,
    selected,
    setSelected,
    flash,
    setFlash,
    pickError,
    setPickError,
    folderOpen,
    setFolderOpen,
    folderName,
    setFolderName,
    renameTargets,
    renameOpen,
    setRenameOpen,
    renameValue,
    setRenameValue,
    deleteOpen,
    setDeleteOpen,
    moveOpen,
    setMoveOpen,
    moveTarget,
    setMoveTarget,
    contextMenu,
    setContextMenu,
    selectionMode,
    setSelectionMode,
    listQuery,
    appliedKeyword,
    refreshManually,
    refresh: invalidate,
    items,
    paginator,
    crumbs,
    folders,
    selectedItems,
    uploadMutation,
    uploadConflict,
    setUploadConflict,
    canCancelUpload,
    canChooseUploadConflict,
    cancelUpload,
    retryUpload,
    uploadFiles,
    uploadAccept: filePolicy.accept?.trim() || (type === 'image' ? 'image/*' : undefined),
    zipEnabled,
    legacyZip,
    zipMutation,
    zipJob,
    setZipQueueError,
    uploadPercent,
    uploadLabel,
    legacyStorageZip,
    setLegacyStorageZip,
    zipInFlight,
    folderMutation,
    renameMutation,
    deleteMutation,
    moveMutation,
    goTo,
    toggleSelect,
    handleItemActivate,
    confirmPick,
    beginRename,
    beginDelete,
    beginMove,
    busy,
    currentDir,
    rootDir,
    buildEmptyMenu,
    onItemContextMenu,
    lastPage,
    mutationError,
    zipError,
  }
}

export type FileBrowserSessionController = ReturnType<typeof useFileBrowserSession>
