import { useFileManagerConfig } from '../../../provider.js'
import { getParentDirectory } from '../../lib/filemanager/items.js'

import { Button } from '../../../components/ui/button.js'
import { Input } from '../../../components/ui/input.js'
import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

import type { FileBrowserSessionController } from './useFileBrowserSession.js'

interface FileBrowserToolbarProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'allowed'
    | 'canUpload'
    | 'canCreateFolder'
    | 'canSelect'
    | 'canRename'
    | 'canMove'
    | 'canDelete'
    | 'fileInputRef'
    | 'zipInputRef'
    | 'workingDir'
    | 'setPage'
    | 'sort'
    | 'setSort'
    | 'itemSize'
    | 'view'
    | 'setItemSize'
    | 'setView'
    | 'keyword'
    | 'setKeyword'
    | 'setAppliedKeyword'
    | 'selected'
    | 'setSelected'
    | 'setFolderOpen'
    | 'selectionMode'
    | 'setSelectionMode'
    | 'listQuery'
    | 'refreshManually'
    | 'crumbs'
    | 'selectedItems'
    | 'uploadMutation'
    | 'uploadFiles'
    | 'uploadAccept'
    | 'zipEnabled'
    | 'legacyZip'
    | 'zipMutation'
    | 'legacyStorageZip'
    | 'setLegacyStorageZip'
    | 'zipInFlight'
    | 'goTo'
    | 'beginRename'
    | 'beginDelete'
    | 'beginMove'
    | 'busy'
    | 'currentDir'
    | 'rootDir'
  >
}

export function FileBrowserToolbar({ controller }: FileBrowserToolbarProps) {
  const { t } = useFileManagerConfig()
  const {
    allowed,
    canUpload,
    canCreateFolder,
    canSelect,
    canRename,
    canMove,
    canDelete,
    fileInputRef,
    zipInputRef,
    workingDir,
    setPage,
    sort,
    setSort,
    view,
    setView,
    keyword,
    setKeyword,
    setAppliedKeyword,
    selected,
    setSelected,
    setFolderOpen,
    selectionMode,
    setSelectionMode,
    listQuery,
    refreshManually,
    crumbs,
    selectedItems,
    uploadMutation,
    uploadFiles,
    uploadAccept,
    zipEnabled,
    legacyZip,
    zipMutation,
    legacyStorageZip,
    setLegacyStorageZip,
    zipInFlight,
    goTo,
    beginRename,
    beginDelete,
    beginMove,
    busy,
    currentDir,
  } = controller
  const parentDir = getParentDirectory(listQuery.data?.working_dir || workingDir)
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={
            !currentDir || currentDir === '/' || currentDir === (controller.rootDir ?? crumbs[0]?.path) ||
            listQuery.isFetching || !allowed('browse', parentDir)
          }
          onClick={() => goTo(parentDir)}
        >
          <FileManagerIcon icon="arrow-right" className="text-base ltr:rotate-180" />
          {t('back')}
        </Button>
        {canUpload && (
          <>
            <Button
              type="button"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={busy || !currentDir}
            >
              <FileManagerIcon icon="cloud-add" className="text-base" />
              {uploadMutation.isPending ? t('uploading') : t('uploadFile')}
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              multiple
              accept={uploadAccept}
              onChange={(event) => {
                const files = Array.from(event.target.files ?? [])
                event.target.value = ''
                if (files.length) uploadFiles(files)
              }}
            />
          </>
        )}
        {zipEnabled ? (
          <>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => zipInputRef.current?.click()}
              disabled={busy || !currentDir}
              title={
                legacyZip && legacyStorageZip
                  ? t('legacyZipHint')
                  : t('zipHint')
              }
            >
              <FileManagerIcon icon="file-up" className="text-base" />
              {zipMutation.isPending
                ? t('uploadingZip')
                : zipInFlight
                  ? t('extractingZip')
                  : t('uploadZip')}
            </Button>
            <input
              ref={zipInputRef}
              type="file"
              className="hidden"
              accept=".zip,application/zip,application/x-zip-compressed"
              onChange={(event) => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) zipMutation.mutate(file)
              }}
            />
            {legacyZip ? (
              <label className="inline-flex max-w-[16rem] cursor-pointer items-start gap-2 text-[0.7rem] leading-snug text-muted-foreground">
                <input
                  type="checkbox"
                  className="mt-0.5 size-3.5 shrink-0 rounded border-border"
                  checked={legacyStorageZip}
                  disabled={busy}
                  onChange={(event) => setLegacyStorageZip(event.target.checked)}
                />
                <span>{t('legacyZip')}</span>
              </label>
            ) : null}
          </>
        ) : null}
        {canCreateFolder && (
          <Button type="button" size="sm" variant="outline" onClick={() => setFolderOpen(true)}>
            <FileManagerIcon icon="plus" className="text-base" />
            {t('newFolder')}
          </Button>
        )}
        {canSelect && (
          <Button
            type="button"
            size="sm"
            variant={selectionMode ? 'primary' : 'outline'}
            onClick={() => {
              if (selectionMode) {
                setSelectionMode(false)
                setSelected([])
                return
              }
              setSelectionMode(true)
            }}
          >
            <FileManagerIcon icon="check-square" className="text-base" />
            {selectionMode ? t('cancelSelection') : t('multiSelect')}
          </Button>
        )}
        {canRename && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="hidden sm:inline-flex"
            disabled={!selectedItems.length}
            onClick={() => beginRename(selectedItems)}
          >
            <FileManagerIcon icon="pencil" className="text-base" />
            {t('rename')}
          </Button>
        )}
        {canMove && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="hidden sm:inline-flex"
            disabled={selected.length === 0}
            onClick={() => beginMove(selected)}
          >
            <FileManagerIcon icon="exit-right-corner" className="text-base" />
            {t('move')}
          </Button>
        )}
        {canDelete && (
          <Button
            type="button"
            size="sm"
            variant="destructive"
            className="hidden sm:inline-flex"
            disabled={selected.length === 0}
            onClick={() => beginDelete(selected)}
          >
            <FileManagerIcon icon="trash" className="text-base" />
            {t('delete')}
          </Button>
        )}
        <div className="ms-auto flex flex-wrap items-center gap-2">
          <form
            className="flex items-center gap-1"
            onSubmit={(event) => {
              event.preventDefault()
              setAppliedKeyword(keyword.trim())
              setPage(1)
            }}
          >
            <Input
              className="h-8 w-40 sm:w-52"
              placeholder={t('search')}
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />
            <Button type="submit" size="sm" variant="outline" aria-label={t('searchAction')}>
              <FileManagerIcon icon="magnifier" />
            </Button>
          </form>
          <label dir="ltr" className="flex h-8 items-center gap-1 text-muted-foreground" title={t('itemSize')}>
            <span aria-hidden="true">−</span>
            <input
              type="range"
              min={96}
              max={320}
              value={controller.itemSize}
              onChange={(event) => controller.setItemSize(event.currentTarget.valueAsNumber)}
              aria-label={t('itemSize')}
              className="h-8 w-24 cursor-pointer accent-primary"
            />
            <span aria-hidden="true">+</span>
          </label>
          <Button
            type="button"
            size="sm"
            mode="icon"
            variant={view === 'grid' ? 'primary' : 'outline'}
            onClick={() => setView('grid')}
            aria-label={t('gridView')}
          >
            <FileManagerIcon icon="category" />
          </Button>
          <Button
            type="button"
            size="sm"
            mode="icon"
            variant={view === 'list' ? 'primary' : 'outline'}
            onClick={() => setView('list')}
            aria-label={t('listView')}
          >
            <FileManagerIcon icon="row-horizontal" />
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setSort((prev) => (prev === 'alphabetic' ? 'time' : 'alphabetic'))}
          >
            <FileManagerIcon icon="sort" className="text-base" />
            {sort === 'alphabetic' ? t('alphabetical') : t('time')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={listQuery.isFetching}
            aria-label={t('refresh')}
            onClick={refreshManually}
          >
            <FileManagerIcon icon="arrows-circle" className="text-base" />
          </Button>
        </div>
      </div>

      <nav
        className="flex flex-wrap items-center gap-1 text-xs text-muted-foreground"
        aria-label={t('path')}
      >
        {crumbs.map((crumb, index) => (
          <span key={crumb.path} className="inline-flex items-center gap-1">
            {index > 0 ? <span className="opacity-40">/</span> : null}
            <button
              type="button"
              className={cn(
                'rounded px-1.5 py-0.5 hover:bg-muted hover:text-foreground',
                index === crumbs.length - 1 && 'font-medium text-foreground',
              )}
              disabled={!allowed('browse', crumb.path)}
              onClick={() => goTo(crumb.path)}
            >
              {crumb.label}
            </button>
          </span>
        ))}
      </nav>
    </>
  )
}
