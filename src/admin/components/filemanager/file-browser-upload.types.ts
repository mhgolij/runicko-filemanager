import type { FileManagerOperation } from '../../../config/permissions.js'
import type { FileManagerDisk } from '../../lib/filemanager/disks.js'
import type { LfmType } from '../../lib/filemanager/types.js'
import type { FileManagerFilePolicy } from '../../../config/file-policy.js'

export interface FileBrowserUploadOptions {
  type: LfmType
  disk: FileManagerDisk
  filePolicy: FileManagerFilePolicy
  canExtractZip: boolean
  canExtractLegacyZip: boolean
  requirePermission: (operation: FileManagerOperation) => void
  workingDir: string
  invalidate: () => void
  onMessage: (message: string) => void
}

export interface UploadProgress {
  uploadPercent: number | null
  uploadLabel: string | null
  setUploadPercent: (value: number | null) => void
  setUploadLabel: (value: string | null) => void
  beginUpload: () => void
  clearProgress: () => void
}
