import { planRename } from './batch-rename.js'
import { useFileManagerConfig } from '../../../provider.js'
import { AdminDeleteModal } from '../overlay/AdminDeleteModal.js'
import { AdminContextMenu } from '../overlay/AdminContextMenu.js'

import { AdminModal } from '../overlay/AdminModal.js'
import { AdminCancelButton, AdminSaveButton } from '../../../components/form-buttons.js'

import { Input } from '../../../components/ui/input.js'
import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'
import { Dialog } from 'radix-ui'
import type { FileBrowserSessionController } from './useFileBrowserSession.js'

interface FileBrowserDialogsProps {
  controller: Pick<
    FileBrowserSessionController,
    | 'canCreateFolder'
    | 'canRename'
    | 'canMove'
    | 'canDelete'
    | 'trashEnabled'
    | 'selected'
    | 'folderOpen'
    | 'setFolderOpen'
    | 'folderName'
    | 'setFolderName'
    | 'items'
    | 'renameTargets'
    | 'renameOpen'
    | 'setRenameOpen'
    | 'renameValue'
    | 'setRenameValue'
    | 'deleteOpen'
    | 'setDeleteOpen'
    | 'moveOpen'
    | 'setMoveOpen'
    | 'moveTarget'
    | 'setMoveTarget'
    | 'contextMenu'
    | 'setContextMenu'
    | 'folders'
    | 'folderMutation'
    | 'renameMutation'
    | 'deleteMutation'
    | 'moveMutation'
  >
}

export function FileBrowserDialogs({ controller }: FileBrowserDialogsProps) {
  const { t } = useFileManagerConfig()
  const {
    canCreateFolder,
    canRename,
    canMove,
    canDelete,
    selected,
    folderOpen,
    setFolderOpen,
    folderName,
    setFolderName,
    items,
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
    folders,
    folderMutation,
    renameMutation,
    deleteMutation,
    moveMutation,
  } = controller
  return (
    <>
      <AdminModal
        open={canCreateFolder && folderOpen}
        onOpenChange={setFolderOpen}
        label={t('newFolder')}
        className="max-w-md p-5"
      >
        <Dialog.Title className="mb-1 text-base font-semibold">{t('newFolder')}</Dialog.Title>
        <p className="mb-4 text-xs text-muted-foreground">{t('folderNameHint')}</p>
        <Input
          value={folderName}
          onChange={(event) => setFolderName(event.target.value)}
          placeholder={t('folderName')}
          dir="auto"
          className="mb-4"
        />
        <div className="flex justify-end gap-2">
          <AdminCancelButton onClick={() => setFolderOpen(false)} />
          <AdminSaveButton
            type="button"
            pending={folderMutation.isPending}
            disabled={!folderName.trim() || folderMutation.isPending}
            label={t('create')}
            onClick={() => folderMutation.mutate()}
          />
        </div>
      </AdminModal>

      <AdminModal
        open={canRename && renameOpen}
        onOpenChange={open => { if (!renameMutation.isPending) setRenameOpen(open) }}
        label={t('rename')}
        className="max-w-md p-5"
      >
        <Dialog.Title className="mb-1 text-base font-semibold">
          {t('rename')} {renameTargets.length > 1 && ('(' + renameTargets.length + ')')}
        </Dialog.Title>
        {renameTargets.length > 1 && renameValue.trim() && (
          <div dir="ltr" className="text-sm text-muted-foreground break-all">
            {planRename(renameTargets.slice(0, 2), renameValue.trim(), items.map(item => item.name))
              .map(change => <div key={change.file}>{change.newName}</div>)}
            {renameTargets.length > 2 && '…'}
          </div>
        )}
        <Input
          disabled={renameMutation.isPending}
          value={renameValue}
          onChange={(event) => setRenameValue(event.target.value)}
          dir="ltr"
          className="mt-3 mb-4"
        />
        <div className="flex justify-end gap-2">
          <AdminCancelButton disabled={renameMutation.isPending} onClick={() => setRenameOpen(false)} />
          <AdminSaveButton
            type="button"
            pending={renameMutation.isPending}
            disabled={!renameValue.trim() || renameMutation.isPending}
            label={t('save')}
            onClick={() => renameMutation.mutate()}
          />
        </div>
      </AdminModal>

      <AdminModal
        open={canMove && moveOpen}
        onOpenChange={setMoveOpen}
        label={t('move')}
        className="max-w-md p-5"
      >
        <Dialog.Title className="mb-1 text-base font-semibold">{t('moveToFolder')}</Dialog.Title>
        <p className="mb-3 text-xs text-muted-foreground">
          {t('chooseFolder')}
        </p>
        <div className="mb-4 max-h-56 space-y-1 overflow-y-auto rounded-lg border border-border p-2">
          {folders.length === 0 ? (
            <p className="p-2 text-xs text-muted-foreground">{t('noFolders')}</p>
          ) : (
            folders.map((folder) => (
              <button
                key={folder.url}
                type="button"
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm hover:bg-muted',
                  moveTarget === folder.url && 'bg-primary/10 text-primary',
                )}
                onClick={() => setMoveTarget(folder.url)}
              >
                <FileManagerIcon icon="folder" className="text-amber-500" />
                <span dir="ltr">{folder.name}</span>
              </button>
            ))
          )}
        </div>
        <div className="flex justify-end gap-2">
          <AdminCancelButton onClick={() => setMoveOpen(false)} />
          <AdminSaveButton
            type="button"
            pending={moveMutation.isPending}
            disabled={!moveTarget || moveMutation.isPending}
            label={t('move')}
            onClick={() => moveMutation.mutate()}
          />
        </div>
      </AdminModal>

      <AdminDeleteModal
        open={canDelete && deleteOpen}
        onOpenChange={setDeleteOpen}
        reversible={controller.trashEnabled}
        title={controller.trashEnabled ? t('trashPrompt', { count: selected.length }) : undefined}
        description={controller.trashEnabled ? '' : t('deleteItemsPrompt', { count: selected.length })}
        pending={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate()}
      />

      <AdminContextMenu menu={contextMenu} onClose={() => setContextMenu(null)} />
    </>
  )
}
