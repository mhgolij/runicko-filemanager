import { useMutation } from '@tanstack/react-query'
import type { Translate } from '../../../config/messages.js'
import type { FileManagerOperation } from '../../../config/permissions.js'
import { useFileManagerAdapter } from '../../../provider.js'
import type { LfmType } from '../../lib/filemanager/types.js'

interface FileBrowserMutationOptions {
  location: { type: LfmType; disk: string; workingDir: string }
  folderName: string
  renameName: string | undefined
  renameValue: string
  moveTarget: string
  selected: string[]
  t: Translate
  requirePermission: (operation: FileManagerOperation) => void
  invalidate: () => void
  setFlash: (message: string) => void
  clearSelection: () => void
  onFolderCreated: () => void
  onRenamed: () => void
  onDeleted: () => void
  onMoved: () => void
}

export function useFileBrowserMutations({
  location, folderName, renameName, renameValue, moveTarget, selected,
  t, requirePermission, invalidate, setFlash, clearSelection,
  onFolderCreated, onRenamed, onDeleted, onMoved,
}: FileBrowserMutationOptions) {
  const { createLfmFolder, renameLfmItem, deleteLfmItems, moveLfmItems } = useFileManagerAdapter()

  const folderMutation = useMutation({
    mutationFn: () => {
      requirePermission('createFolder')
      return createLfmFolder({
        ...location,
        name: folderName.trim(),
      })
    },
    onSuccess: () => {
      onFolderCreated()
      setFlash(t('folderCreated'))
      invalidate()
    },
  })

  const renameMutation = useMutation({
    mutationFn: () => {
      requirePermission('rename')
      if (renameName === undefined) throw new Error(t('nothingSelected'))
      return renameLfmItem({
        ...location,
        file: renameName,
        newName: renameValue.trim(),
      })
    },
    onSuccess: () => {
      onRenamed()
      setFlash(t('renamed'))
      clearSelection()
      invalidate()
    },
  })

  const deleteMutation = useMutation({
    mutationFn: () => {
      requirePermission('delete')
      return deleteLfmItems({
        ...location,
        items: selected,
      })
    },
    onSuccess: () => {
      onDeleted()
      clearSelection()
      setFlash(t('deleted'))
      invalidate()
    },
  })

  const moveMutation = useMutation({
    mutationFn: () => {
      requirePermission('move')
      return moveLfmItems({
        ...location,
        goToFolder: moveTarget,
        items: selected,
      })
    },
    onSuccess: () => {
      onMoved()
      clearSelection()
      setFlash(t('moved'))
      invalidate()
    },
  })

  return { folderMutation, renameMutation, deleteMutation, moveMutation }
}
