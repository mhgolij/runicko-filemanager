import { ChevronDown, HardDrive, RefreshCw } from 'lucide-react'
import { formatBytes } from '../../../config/format-bytes.js'
import { skipToken, useQuery } from '@tanstack/react-query'
import { useFileManagerAdapter, useFileManagerConfig } from '../../../provider.js'
import type { FileManagerDisk } from '../../lib/filemanager/disks.js'

export function FileBrowserDiskUsage({ disk }: { disk: FileManagerDisk }) {
  const { fetchDiskUsage } = useFileManagerAdapter()
  const { locale, t } = useFileManagerConfig()
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ['file-manager', disk, 'usage'],
    queryFn: fetchDiskUsage ? () => fetchDiskUsage(disk) : skipToken,
    staleTime: 30_000,
    retry: false,
  })

  if (!fetchDiskUsage) return null
  const refresh = (
    <button
      type="button"
      disabled={isFetching}
      onClick={() => void refetch()}
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-primary hover:bg-muted disabled:opacity-60"
    >
      <RefreshCw aria-hidden className={isFetching ? 'size-3.5 animate-spin' : 'size-3.5'} />
      {t(isFetching ? 'loading' : isError ? 'retry' : 'refresh')}
    </button>
  )
  if (!data) {
    if (!isError && !isFetching) return null
    return (
      <div role="status" className="flex items-center gap-2 text-xs text-muted-foreground">
        <HardDrive aria-hidden className="size-4" />
        {isError ? <>{t('diskUsageUnavailable')}{refresh}</> : <>{t('diskUsage')} · {t('loading')}</>}
      </div>
    )
  }
  if (!Number.isFinite(data.usedBytes) || data.usedBytes < 0) return null

  const { usedBytes, totalBytes } = data
  const capacity = totalBytes != null && Number.isFinite(totalBytes) && totalBytes >= 0 ? totalBytes : null
  const ratio = capacity ? usedBytes / capacity : null
  const available = capacity === null ? null : Math.max(0, capacity - usedBytes)
  const usedLabel = t('diskUsed', { size: formatBytes(usedBytes, locale) })
  const freeLabel = available === null ? null : t('diskAvailable', { size: formatBytes(available, locale) })
  const percent = ratio === null ? null : new Intl.NumberFormat(locale, {
    style: 'percent', maximumFractionDigits: 1,
  }).format(ratio)
  const full = available === 0
  const barColor = full ? 'bg-destructive' : ratio !== null && ratio >= 0.9 ? 'bg-amber-500' : 'bg-primary'

  return (
    <details className="group shrink-0 rounded-lg border border-border bg-muted/20 text-xs">
      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted/50 [&::-webkit-details-marker]:hidden">
        <HardDrive aria-hidden className="size-4 text-muted-foreground" />
        <span className="font-semibold">{t('diskUsage')}</span>
        <bdi className="max-w-32 truncate text-muted-foreground">{disk}</bdi>
        {ratio !== null && (
          <>
            <div
              role="meter"
              aria-label={t('diskUsage')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.min(100, ratio * 100)}
              aria-valuetext={usedLabel + ' · ' + percent}
              className="h-1.5 min-w-16 flex-1 overflow-hidden rounded-full bg-muted"
            >
              <div className={'h-full rounded-full ' + barColor} style={{ width: Math.min(100, ratio * 100) + '%' }} />
            </div>
            <bdi className="font-semibold tabular-nums">{percent}</bdi>
          </>
        )}
        <span className={full ? 'text-destructive' : 'text-muted-foreground'}>{freeLabel ?? usedLabel}</span>
        <ChevronDown aria-hidden className="ms-auto size-4 group-open:rotate-180" />
      </summary>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border px-3 py-2">
        <span>{usedLabel}</span>
        {capacity !== null && <span>{t('diskCapacity', { size: formatBytes(capacity, locale) })}</span>}
        {freeLabel && <span>{freeLabel}</span>}
        <div className="ms-auto">{refresh}</div>
      </div>
      {isError && <p role="status" className="px-3 pb-2 text-destructive">{t('diskUsageUnavailable')}</p>}
    </details>
  )
}
