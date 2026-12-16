import { useCallback, useEffect, useMemo, useState } from 'react'
import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query'
import type { FileManagerAdapter } from '../../api/filemanager.api.js'
import { isFolder, getBreadcrumbs } from '../../lib/filemanager/items.js'
import type { FileManagerItem, FileManagerSort, FileManagerType, FileManagerView } from '../../lib/filemanager/types.js'

interface ListingOptions {
  type: FileManagerType
  disk: string
  workingDir: string
  canBrowse: boolean
  fetchItems: FileManagerAdapter['fetchItems']
}

const EMPTY_ITEMS: FileManagerItem[] = []

export function useFileBrowserListing({ type, disk, workingDir, canBrowse, fetchItems }: ListingOptions) {
  const queryClient = useQueryClient()
  const [rootDir, setRootDir] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [sort, setSort] = useState<FileManagerSort>('alphabetic')
  const [view, setView] = useState<FileManagerView>('grid')
  const [keyword, setKeyword] = useState('')
  const [appliedKeyword, setAppliedKeyword] = useState('')

  const queryKey = ['file-manager', disk, type, workingDir, page, sort, view, appliedKeyword] as const

  const listQuery = useQuery({
    queryKey,
    queryFn: canBrowse ? () =>
      fetchItems({
        type,
        disk,
        workingDir: workingDir || undefined,
        page,
        sort,
        view,
        keyword: appliedKeyword,
      }) : skipToken,
  })

  useEffect(() => {
    if (!workingDir && listQuery.data) setRootDir(listQuery.data.working_dir || '/')
  }, [workingDir, listQuery.data])

  const items = listQuery.data?.items ?? EMPTY_ITEMS
  const paginator = listQuery.data?.paginator
  const currentDir = listQuery.data?.working_dir || workingDir
  const crumbs = useMemo(() => getBreadcrumbs(currentDir), [currentDir])
  const folders = useMemo(() => items.filter((item) => isFolder(item)), [items])

  const invalidate = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: ['file-manager', disk] })
  }, [queryClient, disk])

  const lastPage = paginator
    ? Math.max(1, Math.ceil(paginator.total / Math.max(1, paginator.per_page)))
    : 1

  return {
    async refreshList() {
      await queryClient.invalidateQueries({ queryKey: ['file-manager', disk] })
      const state = queryClient.getQueryState(queryKey)
      return state?.status === 'success' && !state.isInvalidated
    },
    listQuery, items, folders, crumbs, paginator, lastPage, rootDir, currentDir,
    page, setPage, sort, setSort, view, setView,
    appliedKeyword, keyword, setKeyword, setAppliedKeyword, invalidate,
  }
}
