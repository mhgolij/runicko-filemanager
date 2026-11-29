import type { FileManagerDisk } from '../../../admin/lib/filemanager/disks.js'
import type { LfmItem, LfmSort, LfmType, LfmView } from '../../../admin/lib/filemanager/types.js'

export type BrowseParams = {
  type: LfmType
  workingDir?: string
  page?: number
  sort?: LfmSort
  view?: LfmView
  keyword?: string
  disk?: FileManagerDisk
}

export type UploadProgressHandler = (percent: number) => void

export type ZipExtractJobStatus = 'pending' | 'processing' | 'completed' | 'failed'

export type ZipExtractMode = 'lfm' | 'legacy_storage' | 'auto'

export type ZipExtractJob = {
  id: number
  status: ZipExtractJobStatus
  status_label: string
  disk: string
  lfm_type: string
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
  type: LfmType
  disk: FileManagerDisk
  workingDir: string
}

export interface FileManagerItemSelection extends FileManagerLocation {
  items: LfmItem[]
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
  item: LfmItem
  workingDir: string
}

export interface FileManagerTrashEntry {
  id: string
  item: LfmItem
  workingDir: string
  deletedAt?: number
}
