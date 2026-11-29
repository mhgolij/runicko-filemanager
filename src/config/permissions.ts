import type { FileManagerDisk } from '../admin/lib/filemanager/disks.js'
import type { LfmType } from '../admin/lib/filemanager/types.js'

export type FileManagerOperation =
  | 'browse'
  | 'view'
  | 'copyPath'
  | 'pick'
  | 'diskUsage'
  | 'upload'
  | 'extractZip'
  | 'extractLegacyZip'
  | 'createFolder'
  | 'rename'
  | 'move'
  | 'delete'
  | 'registerMedia'
  | 'download'
  | 'copy'
  | 'properties'
  | 'search'
  | 'trash'
  | 'restore'

export interface FileManagerPermissionContext {
  disk: FileManagerDisk
  type: LfmType
  mode: 'page' | 'picker'
  workingDir: string
}

export type FileManagerPermissions = Partial<Record<
  FileManagerOperation,
  boolean | ((context: FileManagerPermissionContext) => boolean)
>>
