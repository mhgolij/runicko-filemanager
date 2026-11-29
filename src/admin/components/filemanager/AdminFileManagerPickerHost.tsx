import { useEffect, useState } from 'react'
import { AdminFileBrowser } from './AdminFileBrowser.js'
import {
  AdminSheet,
  AdminSheetBody,
  AdminSheetHeader,
} from '../overlay/AdminSheet.js'
import type { FileManagerDisk } from '../../lib/filemanager/disks.js'
import { useFileManagerConfig } from '../../../provider.js'
import {
  registerFileManagerPickerHost,
  type FileManagerPickerRequest,
} from '../../lib/filemanager/picker-bus.js'
import { Button } from '../../../components/ui/button.js'
import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

export function AdminFileManagerPickerHost() {
  const { disks, defaultDisk, t } = useFileManagerConfig()
  const [request, setRequest] = useState<FileManagerPickerRequest | null>(null)
  const [selectedDisk, setDisk] = useState<FileManagerDisk | null>(null)

  useEffect(() => {
    registerFileManagerPickerHost((next) => {
      setRequest(next)
      setDisk(next.disk ?? null)
    })
    return () => registerFileManagerPickerHost(null)
  }, [])

  const open = request !== null
  const disk = selectedDisk ?? (disks.length <= 1 ? defaultDisk : null)

  const handlePicked = (urls: string[]) => {
    if (!request) return
    request.onPick(urls)
    setRequest(null)
    setDisk(null)
  }

  return (
    <AdminSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          setRequest(null)
          setDisk(null)
        }
      }}
      className="z-[70] sm:max-w-5xl"
      overlayClassName="z-[70]"
    >
      <AdminSheetHeader
        title={t('pickerTitle')}
        description={disk ? t('pickerFileHint') : t('pickerDiskHint')}
        className="px-5 py-4 pe-12"
        descriptionClassName="text-xs"
      />
      <AdminSheetBody className="p-4">
        {request && !disk ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {disks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDisk(item.id)}
                className={cn(
                  'rounded-lg border border-border bg-background p-4 text-start transition-colors',
                  'hover:border-primary hover:bg-muted/40',
                  item.id === defaultDisk && 'ring-1 ring-primary/40',
                )}
              >
                <div className="flex items-center gap-2">
                  <FileManagerIcon
                    icon={item.icon ?? 'folder'}
                    className="text-lg text-primary"
                  />
                  <span className="font-semibold">{item.title}</span>
                </div>
                {item.description ? (
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}
        {request && disk ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                {t('activeDisk')}{' '}
                <span className="font-medium text-foreground">
                  {disks.find((d) => d.id === disk)?.title ?? disk}
                </span>
              </p>
              {disks.length > 1 ? (
                <Button type="button" size="sm" variant="outline" onClick={() => setDisk(null)}>
                  {t('changeDisk')}
                </Button>
              ) : null}
            </div>
            <AdminFileBrowser
              type={request.type}
              disk={disk}
              mode="picker"
              multiple={request.multiple}
              filePolicy={request.filePolicy}
              pickAfterUpload={request.pickAfterUpload}
              onPick={handlePicked}
              onPickMedia={request.onPickMedia}
              onCancelPick={() => {
                setRequest(null)
                setDisk(null)
              }}
            />
          </div>
        ) : null}
      </AdminSheetBody>
    </AdminSheet>
  )
}
