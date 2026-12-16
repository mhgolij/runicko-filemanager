import type { FileManagerFilePolicy } from '../../../config/file-policy.js'
import type { FileManagerType } from './types.js'
import type { FileManagerDisk } from './disks.js'
import type { MediaPick } from '../../../api/types/admin/media.js'

export type FileManagerPickerProps = {
  mode?: 'drawer' | 'modal'
  drawerSide?: 'left' | 'right' | 'top' | 'bottom'
  title?: string
  description?: string
  className?: string
  overlayClassName?: string
  headerClassName?: string
  bodyClassName?: string
  browserClassName?: string
}

export type FileManagerPickerRequest = {
  appearance: FileManagerPickerProps
  type: FileManagerType
  multiple: boolean
  filePolicy?: FileManagerFilePolicy
  pickAfterUpload?: boolean
  disk?: FileManagerDisk
  onPick: (urls: string[]) => void
  onPickMedia?: (picks: MediaPick[]) => void
}

type Listener = (request: FileManagerPickerRequest) => void

let listener: Listener | null = null

export function registerFileManagerPickerHost(next: Listener | null): void {
  listener = next
}

export function requestFileManagerPicker(request: FileManagerPickerRequest): boolean {
  if (!listener) return false
  listener(request)
  return true
}
