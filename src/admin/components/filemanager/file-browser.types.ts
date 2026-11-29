import type { FileManagerFilePolicy } from '../../../config/file-policy.js'
import type { FileManagerDisk } from '../../lib/filemanager/disks.js'
import type { MediaPick } from '../../../api/types/admin/media.js'
import type { LfmItem, LfmType } from '../../lib/filemanager/types.js'

export type AdminFileBrowserMode = 'page' | 'picker'

export type AdminFileBrowserProps = {
  type: LfmType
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
  | { kind: 'preview' | 'properties'; item: LfmItem }
  | { kind: 'copy'; items: LfmItem[] }
  | { kind: 'search' | 'trash' }
