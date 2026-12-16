import { useQuery } from '@tanstack/react-query'
import { ExternalLink, File, FileText, Image, LoaderCircle } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { useState } from 'react'
import { formatBytes } from '../../../config/format-bytes.js'
import { useFileManagerConfig } from '../../../provider.js'
import type { FileManagerItem } from '../../lib/filemanager/types.js'
import { safeFileUrl } from './safe-file-url.js'

const maxTextBytes = 1024 * 1024

async function readText(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok || !response.body) throw new Error('Preview unavailable')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    bytes += value.byteLength
    if (bytes > maxTextBytes) {
      await reader.cancel()
      throw new Error('Preview too large')
    }
    text += decoder.decode(value, { stream: true })
  }
}

export function FilePreview({ item }: { item: FileManagerItem }) {
  const { t, locale } = useFileManagerConfig()
  const url = item.url && safeFileUrl(item.url)
  const mime = item.mimeType?.split(';')[0].toLowerCase()
  const pdf = mime === 'application/pdf' || (!mime && /\.pdf$/i.test(item.name))
  const text = !item.is_image && !pdf && (mime?.startsWith('text/') ||
    mime === 'application/json' || /\.(txt|md|csv|log|json)$/i.test(item.name))
  const [broken, setBroken] = useState(false)
  const Icon = item.is_image ? Image : text || pdf ? FileText : File
  const query = useQuery({
    queryKey: ['file-preview', url, item.time],
    enabled: Boolean(url && text && (item.sizeBytes ?? 0) <= maxTextBytes),
    queryFn: ({ signal }) => readText(url!, signal),
    retry: false,
    gcTime: 0,
    refetchOnWindowFocus: false,
  })

  return (
    <>
      <div className="flex items-center gap-3 border-b p-4 pe-12">
        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon size={21} aria-hidden />
        </span>
        <div className="min-w-0">
          <Dialog.Title className="break-all text-base font-semibold">
            <bdi>{item.name}</bdi>
          </Dialog.Title>
          <div className="mt-1 flex gap-3 text-xs text-muted-foreground">
            <bdi>{item.name.match(/\.([a-z0-9]{1,10})$/i)?.[1].toUpperCase() || mime || t('fileKind')}</bdi>
            {item.sizeBytes != null && <bdi>{formatBytes(item.sizeBytes, locale)}</bdi>}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 min-h-40 place-items-center bg-muted/40 p-4">
        {url && item.is_image && !broken ? (
          <img src={url} alt={item.name} onError={() => setBroken(true)} className="max-h-[60dvh] max-w-full object-contain" />
        ) : url && pdf ? (
          <iframe src={url} title={item.name} sandbox="" className="h-[60dvh] w-full rounded-md border" />
        ) : text && query.isLoading ? (
          <div role="status" className="flex items-center gap-2 text-sm">
            <LoaderCircle size={16} className="motion-safe:animate-spin" />{t('loading')}
          </div>
        ) : text && query.isSuccess ? (
          <pre dir="auto" tabIndex={0} className="max-h-[60dvh] min-h-36 w-full min-w-0 overflow-auto whitespace-pre-wrap rounded-lg border bg-background p-4 font-sans text-sm leading-7 [overflow-wrap:anywhere] [unicode-bidi:plaintext]">
            {query.data || t('emptyFile')}
          </pre>
        ) : (
          <div role="status" className="flex flex-col items-center gap-3 text-center text-sm text-muted-foreground">
            <File size={32} strokeWidth={1.4} aria-hidden />
            {t('previewUnavailable')}
          </div>
        )}
      </div>
      {url && (
        <footer className="flex justify-end border-t p-3">
          <a href={url} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border px-4 text-sm font-medium text-primary hover:bg-muted focus-visible:ring-2">
            <ExternalLink size={16} aria-hidden />{t('openInTab')}
          </a>
        </footer>
      )}
    </>
  )
}
