import type {
  BrowseParams,
  FileManagerConflictPolicy,
  FileManagerItemSelection,
  FileManagerLocation,
  FileManagerSearch,
  FileManagerSearchResult,
  FileManagerTrashEntry,
  FileManagerDiskUsage,
  UploadProgressHandler,
  ZipExtractMode,
  ZipExtractJob,
} from '../../api/types/admin/filemanager.js'
export type {
  UploadProgressHandler,
  ZipExtractJobStatus,
  ZipExtractMode,
  ZipExtractJob,
} from '../../api/types/admin/filemanager.js'
import type { RegisterMediaInput, MediaPick } from '../../api/types/admin/media.js'
import type { FileManagerDisk } from '../lib/filemanager/disks.js'
import type { FileManagerItem, FileManagerItemsResponse, FileManagerType } from '../lib/filemanager/types.js'

interface StorageBrowser {
  fetchItems(params: BrowseParams): Promise<FileManagerItemsResponse>

  fetchDiskUsage?(disk: FileManagerDisk): Promise<FileManagerDiskUsage | null>

  searchItems?(input: FileManagerSearch): Promise<{ results: FileManagerSearchResult[]; hasMore: boolean }>
}

interface StorageUpload {
  uploadCapabilities?: {
    cancel?: boolean
    conflict?: boolean
    perFile?: boolean
  }

  uploadFiles(input: {
    type: FileManagerType
    workingDir: string
    disk?: FileManagerDisk
    files: File[]
    signal?: AbortSignal
    conflict?: FileManagerConflictPolicy
    onProgress?: UploadProgressHandler
  }): Promise<void | FileManagerItem[]>
}

interface StorageZipExtraction {
  queueZipExtract?(input: {
    type: FileManagerType
    workingDir: string
    disk?: FileManagerDisk
    file: File
    extractMode?: ZipExtractMode
    onProgress?: UploadProgressHandler
  }): Promise<{ job: ZipExtractJob; message: string }>

  fetchZipExtractStatus?(id: number): Promise<ZipExtractJob>
}

interface StorageItemOperations {
  createFolder(input: {
    type: FileManagerType
    workingDir: string
    disk?: FileManagerDisk
    name: string
  }): Promise<void>

  renameItem(input: {
    type: FileManagerType
    workingDir: string
    disk?: FileManagerDisk
    file: string
    newName: string
  }): Promise<void>

  deleteItems(input: {
    type: FileManagerType
    workingDir: string
    disk?: FileManagerDisk
    items: string[]
  }): Promise<void>

  moveItems(input: {
    type: FileManagerType
    workingDir: string
    disk?: FileManagerDisk
    goToFolder: string
    items: string[]
  }): Promise<void>

  downloadItems?(input: FileManagerItemSelection): Promise<{ url: string; filename: string }>

  copyItems?(input: FileManagerItemSelection & {
    destination: string
    conflict: FileManagerConflictPolicy
  }): Promise<void>
}

interface StorageTrash {
  trash?: {
    list(input: FileManagerLocation): Promise<FileManagerTrashEntry[]>
    restore(input: FileManagerLocation & { id: string; conflict: FileManagerConflictPolicy }): Promise<void>
  }
}

interface MediaRegistration {
  registerMedia?(input: RegisterMediaInput): Promise<MediaPick>
}

export interface FileManagerAdapter
  extends StorageBrowser, StorageUpload, StorageZipExtraction, StorageItemOperations, StorageTrash, MediaRegistration {}
