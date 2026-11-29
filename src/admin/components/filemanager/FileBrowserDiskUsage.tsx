import { formatBytes } from '../../../config/format-bytes.js'
import { skipToken, useQuery } from '@tanstack/react-query'
import { useFileManagerAdapter, useFileManagerConfig } from '../../../provider.js'
import type { FileManagerDisk } from '../../lib/filemanager/disks.js'

export function FileBrowserDiskUsage({ disk }: { disk: FileManagerDisk }) {
  const { fetchDiskUsage } = useFileManagerAdapter()
  const { locale, t } = useFileManagerConfig()
  const { data, isError } = useQuery({
    queryKey: ['admin-lfm', disk, 'usage'],
    queryFn: fetchDiskUsage ? () => fetchDiskUsage(disk) : skipToken,
    staleTime: 30_000,
    retry: false,
  })

  if (isError && !data) {
    return <p className="text-xs text-muted-foreground">{t('diskUsageUnavailable')}</p>
  }

  if (!data || !Number.isFinite(data.usedBytes) || data.usedBytes < 0) return null

  const { usedBytes, totalBytes } = data
  const hasCapacity = totalBytes != null && Number.isFinite(totalBytes) && totalBytes >= 0
  const percent = hasCapacity && totalBytes > 0 ? Math.min(100, usedBytes / totalBytes * 100) : null
  const usedLabel = t('diskUsed', { size: formatBytes(usedBytes, locale) })

  return (
    <section aria-label={t('diskUsage')} className="rounded-lg border border-border p-3 text-xs">
      <h2 className="font-semibold">{t('diskUsage')}</h2>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground">
        <span>{usedLabel}</span>
        {hasCapacity ? (
          <>
            <span>{t('diskCapacity', { size: formatBytes(totalBytes, locale) })}</span>
            <span>{t('diskAvailable', { size: formatBytes(Math.max(0, totalBytes - usedBytes), locale) })}</span>
          </>
        ) : null}
      </div>
      {percent !== null ? (
        <div
          role="progressbar"
          aria-label={t('diskUsage')}
          aria-valuenow={Math.round(percent)}
          aria-valuetext={usedLabel}
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
        </div>
      ) : null}
    </section>
  )
}
