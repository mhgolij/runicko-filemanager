import { fa } from '../../../config/messages.js'

export type FileManagerDisk = string

export interface FileManagerDiskOption {
  id: FileManagerDisk
  title: string
  description?: string
  icon?: 'cloud' | 'folder'
}

export const FILE_MANAGER_DISKS: readonly FileManagerDiskOption[] = [
  {
    id: 's3',
    title: 'S3',
    description: fa.s3Description,
    icon: 'cloud',
  },
  {
    id: 'public',
    title: 'Local public',
    description: fa.publicDescription,
  },
]

export const DEFAULT_FILE_MANAGER_DISK: FileManagerDisk = 's3'
