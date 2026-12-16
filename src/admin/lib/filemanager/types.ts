
export type FileManagerType = 'image' | 'file'

export type FileManagerItem = {
  name: string
  url: string
  path?: string
  time: number | null
  icon: string
  is_file: boolean
  is_image: boolean
  thumb_url?: string | null
  mimeType?: string | null
  sizeBytes?: number | null
}

export type FileManagerItemsResponse = {
  items: FileManagerItem[]
  paginator: {
    current_page: number
    total: number
    per_page: number
  }
  display: string
  working_dir: string
}

export type FileManagerSort = 'alphabetic' | 'time'
export type FileManagerView = 'grid' | 'list'
