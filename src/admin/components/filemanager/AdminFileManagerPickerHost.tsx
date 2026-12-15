import { useEffect, useState } from 'react'
import { AdminModal } from '../overlay/AdminModal.js'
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
  type FileManagerPickerProps,
} from '../../lib/filemanager/picker-bus.js'
import { Button } from '../../../components/ui/button.js'
import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

export function AdminFileManagerPickerHost(defaults: FileManagerPickerProps) {
  const { disks, defaultDisk, t } = useFileManagerConfig()
  const [appearance, setAppearance] = useState<FileManagerPickerProps>({})
  const [request, setRequest] = useState<FileManagerPickerRequest | null>(null)
  const [selectedDisk, setDisk] = useState<FileManagerDisk | null>(null)

  useEffect(() => {
    registerFileManagerPickerHost((next) => {
      setAppearance(next.appearance)
      setRequest(next)
      setDisk(next.disk ?? null)
    })
    return () => registerFileManagerPickerHost(null)
  }, [])

  const disk = selectedDisk ?? (disks.length <= 1 ? defaultDisk : null)
  const ui = { ...defaults, ...appearance }

  const close = () => {
    setRequest(null)
    setDisk(null)
  }

  const handlePicked = (urls: string[]) => {
    if (!request) return
    close()
    request.onPick(urls)
  }

  const shared = {
    open: request !== null,
    onOpenChange: (open: boolean) => {
      if (!open) close()
    },
    overlayClassName: cn('z-[70]', ui.overlayClassName),
  }

  const content = (
    <>
      <AdminSheetHeader
        title={ui.title ?? t('pickerTitle')}
        description={ui.description ?? (disk ? t('pickerFileHint') : t('pickerDiskHint'))}
        className={cn('px-5 py-4 pe-12', ui.headerClassName)}
        descriptionClassName="text-xs"
      />
      <AdminSheetBody className={cn('p-4', ui.bodyClassName)}>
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
              className={ui.browserClassName}
              onCancelPick={close}
            />
          </div>
        ) : null}
      </AdminSheetBody>
    </>
  )

  if (ui.mode === 'modal') {
    return (
      <AdminModal {...shared} className={cn('flex max-w-5xl flex-col overflow-hidden', ui.className)}>
        {content}
      </AdminModal>
    )
  }

  const vertical = ui.drawerSide === 'top' || ui.drawerSide === 'bottom'
  return (
    <AdminSheet
      {...shared}
      side={ui.drawerSide}
      className={cn('z-[70]', vertical ? 'max-h-[90dvh] sm:max-w-none' : 'sm:max-w-5xl', ui.className)}
    >
      {content}
    </AdminSheet>
  )
}
