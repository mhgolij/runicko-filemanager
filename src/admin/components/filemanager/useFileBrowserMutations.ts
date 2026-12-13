import { planRename } from './batch-rename.js'
import { useMutation } from '@tanstack/react-query'
import type { Translate } from '../../../config/messages.js'
import type { FileManagerOperation } from '../../../config/permissions.js'
import { useFileManagerAdapter } from '../../../provider.js'
import type { LfmItem, LfmType } from '../../lib/filemanager/types.js'

interface FileBrowserMutationOptions {
  location: { type: LfmType; disk: string; workingDir: string }
  folderName: string
  renameTargets: LfmItem[]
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
  location, folderName, renameTargets, renameValue, moveTarget, selected,
  t, requirePermission, invalidate, setFlash, clearSelection,
  onFolderCreated, onRenamed, onDeleted, onMoved,
}: FileBrowserMutationOptions) {
  const { fetchLfmItems, createLfmFolder, renameLfmItem, deleteLfmItems, moveLfmItems } = useFileManagerAdapter()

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
    mutationFn: async () => {
      requirePermission('rename')
      const first = renameTargets[0]
      if (!first) throw new Error(t('nothingSelected'))
      const base = renameValue.trim()
      if (renameTargets.length === 1) {
        await renameLfmItem({ ...location, file: first.name, newName: base })
        return
      }

      const existing: string[] = []
      let lastPage = 1
      for (let page = 1; page <= lastPage; page++) {
        const { items, paginator } = await fetchLfmItems({
          ...location, page, sort: 'alphabetic', view: 'grid', keyword: '',
        })
        existing.push(...items.map(item => item.name))
        if (paginator) lastPage = Math.ceil(paginator.total / Math.max(1, paginator.per_page))
      }
      for (const change of planRename(renameTargets, base, existing)) {
        if (change.file !== change.newName) await renameLfmItem({ ...location, ...change })
      }
    },
    onError: () => {
      if (renameTargets.length > 1) {
        onRenamed()
        clearSelection()
        invalidate()
      }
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
