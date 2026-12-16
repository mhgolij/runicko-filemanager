import type { FileManagerDisk } from '../../../admin/lib/filemanager/disks.js'
import type { FileManagerItem, FileManagerSort, FileManagerType, FileManagerView } from '../../../admin/lib/filemanager/types.js'

export type BrowseParams = {
  type: FileManagerType
  workingDir?: string
  page?: number
  sort?: FileManagerSort
  view?: FileManagerView
  keyword?: string
  disk?: FileManagerDisk
}

export type UploadProgressHandler = (percent: number) => void

export type ZipExtractJobStatus = 'pending' | 'processing' | 'completed' | 'failed'

export type ZipExtractMode = 'file_manager' | 'legacy_storage' | 'auto'

export type ZipExtractJob = {
  id: number
  status: ZipExtractJobStatus
  status_label: string
  disk: string
  file_manager_type: string
  extract_mode: ZipExtractMode | string
  working_dir: string
  original_name: string | null
  uploaded: number
  directories: number
  skipped: number
  paths: string[]
  error_message: string | null
  completed_at: string | null
}

export type ZipExtractResponse = {
  success: boolean
  message?: string
  data: ZipExtractJob
}

export interface FileManagerDiskUsage {
  usedBytes: number
  totalBytes?: number | null
}


export type FileManagerConflictPolicy = 'replace' | 'keepBoth' | 'skip'

export interface FileManagerLocation {
  type: FileManagerType
  disk: FileManagerDisk
  workingDir: string
}

export interface FileManagerItemSelection extends FileManagerLocation {
  items: FileManagerItem[]
}

export interface FileManagerSearch extends FileManagerLocation {
  keyword: string
  recursive: boolean
  kind?: 'file' | 'folder' | 'image' | 'pdf'
  minBytes?: number
  maxBytes?: number
  modifiedAfter?: number
  modifiedBefore?: number
  page: number
}

export interface FileManagerSearchResult {
  item: FileManagerItem
  workingDir: string
}

export interface FileManagerTrashEntry {
  id: string
  item: FileManagerItem
  workingDir: string
  deletedAt?: number
}
