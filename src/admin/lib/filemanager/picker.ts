
import type { FileManagerFilePolicy } from '../../../config/file-policy.js'
import { requestFileManagerPicker } from './picker-bus.js'
import type { FileManagerDisk } from './disks.js'
import type { MediaPick } from '../../../api/types/admin/media.js'
import type { LfmType } from './types.js'

export type OpenFileManagerOptions = {
  type?: LfmType
  multiple?: boolean
  filePolicy?: FileManagerFilePolicy
  pickAfterUpload?: boolean
  disk?: FileManagerDisk
  onPickMedia?: (picks: MediaPick[]) => void
}

export function openFileManager(
  onPick: (urls: string[]) => void,
  options: OpenFileManagerOptions = {},
): void {
  const { type = 'image', multiple = false, disk, filePolicy, pickAfterUpload, onPickMedia } = options
  const opened = requestFileManagerPicker({
    type,
    multiple,
    disk,
    filePolicy,
    pickAfterUpload,
    onPick,
    onPickMedia,
  })
  if (!opened) {
    console.warn('[filemanager] Picker host is not mounted inside FileManagerProvider.')
  }
}

export function openFileManagerOnce(
  onPick: (url: string) => void,
  options: Omit<OpenFileManagerOptions, 'multiple'> = {},
): void {
  openFileManager(
    (urls) => {
      const first = urls[0]
      if (first) onPick(first)
    },
    { ...options, multiple: false },
  )
}
