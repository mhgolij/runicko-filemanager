import type { FileManagerFilePolicy } from '../../../config/file-policy.js'
import type { FileManagerDisk } from '../../lib/filemanager/disks.js'
import type { MediaPick } from '../../../api/types/admin/media.js'
import type { FileManagerItem, FileManagerType } from '../../lib/filemanager/types.js'

export type AdminFileBrowserMode = 'page' | 'picker'

export type AdminFileBrowserProps = {
  type: FileManagerType
  disk?: FileManagerDisk
  mode?: AdminFileBrowserMode
  multiple?: boolean
  filePolicy?: FileManagerFilePolicy
  pickAfterUpload?: boolean
  className?: string
  onPick?: (urls: string[]) => void
  onPickMedia?: (picks: MediaPick[]) => void
  onCancelPick?: () => void
}

export type FileBrowserPanel =
  | { kind: 'preview' | 'properties'; item: FileManagerItem }
  | { kind: 'copy'; items: FileManagerItem[] }
  | { kind: 'search' | 'trash' }
