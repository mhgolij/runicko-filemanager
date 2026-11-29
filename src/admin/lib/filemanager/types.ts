
export type LfmType = 'image' | 'file'

export type LfmItem = {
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

export type LfmItemsResponse = {
  items: LfmItem[]
  paginator: {
    current_page: number
    total: number
    per_page: number
  }
  display: string
  working_dir: string
}

export type LfmSort = 'alphabetic' | 'time'
export type LfmView = 'grid' | 'list'
