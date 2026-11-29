import type { FileManagerDisk } from '../../../admin/lib/filemanager/disks.js'

export type MediaPick = {
  mediaId: number
  disk: FileManagerDisk
  path: string
  url: string
}

export type RegisterMediaInput = {
  disk: FileManagerDisk
  path: string
  url?: string
  original_name?: string
  mime?: string
  size?: number
}

export type RegisterMediaResponse = {
  success: boolean
  data: {
    id: number
    disk: string
    path: string
    url: string
  }
}
