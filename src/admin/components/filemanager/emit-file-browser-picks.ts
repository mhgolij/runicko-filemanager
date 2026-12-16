import type { FileManagerAdapter } from '../../api/filemanager.api.js'
import type { MediaPick } from '../../../api/types/admin/media.js'
import { checkFilePolicy, type FileManagerFilePolicy } from '../../../config/file-policy.js'
import type { Translate } from '../../../config/messages.js'
import { resolveMediaUrl } from '../../lib/filemanager/items.js'
import type { FileManagerItem } from '../../lib/filemanager/types.js'
import { filePolicyMessage } from './file-policy-message.js'

interface PickOptions {
  fileItems: readonly FileManagerItem[]
  multiple: boolean
  imagesOnly: boolean
  filePolicy: FileManagerFilePolicy
  settings: { t: Translate; locale: string }
  disk: string
  workingDir: string
  canOperate: (operation: 'pick' | 'registerMedia') => boolean
  registerMedia: FileManagerAdapter['registerMedia']
  setPickError: (message: string | null) => void
  onPick?: (urls: string[]) => void
  onPickMedia?: (picks: MediaPick[]) => void
}

export async function emitFileBrowserPicks({
  fileItems, multiple, imagesOnly, filePolicy, settings, disk, workingDir,
  canOperate, registerMedia, setPickError, onPick, onPickMedia,
}: PickOptions): Promise<void> {
  const { t } = settings
  if (!canOperate('pick')) return
  const files = multiple ? fileItems : fileItems.slice(0, 1)
  const violation = checkFilePolicy(files.map((item) => ({
    ...item,
    isImage: item.is_image,
  })), filePolicy, imagesOnly)
  if (violation) {
    setPickError(filePolicyMessage(violation, settings))
    return
  }

  const candidates = files.map((item) => ({ item, url: resolveMediaUrl(item.url) }))
  const missingUrl = candidates.find(({ url }) => !url)
  if (missingUrl) {
    setPickError(t('fileUrlUnavailable', { name: missingUrl.item.name }))
    return
  }

  setPickError(null)
  const urls = candidates.map(({ url }) => url)
  if (urls.length === 0) return
  if (!onPickMedia) {
    onPick?.(urls)
    return
  }

  const picks: MediaPick[] = []
  const directory = workingDir.replace(/^\/+|\/+$/g, '')
  for (const { item, url } of candidates) {
    const path = item.path ?? (directory ? `${directory}/${item.name}` : item.name)
    if (!canOperate('pick')) return
    if (!registerMedia || !canOperate('registerMedia')) {
      picks.push({ mediaId: 0, disk, path, url })
      continue
    }
    try {
      picks.push(
        await registerMedia({
          disk,
          path,
          url,
          original_name: item.name,
        }),
      )
    } catch {
      picks.push({ mediaId: 0, disk, path, url })
    }
  }
  if (!canOperate('pick')) return
  onPickMedia(picks)
  onPick?.(urls)
}
