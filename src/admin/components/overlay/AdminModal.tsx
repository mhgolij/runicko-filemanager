import { useFileManagerConfig } from '../../../provider.js'
import type { ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { FileManagerIcon } from '../../../components/icons.js'
import { preventOverlayDismiss } from '../../lib/prevent-overlay-dismiss.js'
import { cn } from '../../../lib/utils.js'

interface AdminModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  label?: string
  className?: string
  overlayClassName?: string
  closeDisabled?: boolean
}

export function AdminModal({
  open,
  onOpenChange,
  children,
  label,
  className,
  overlayClassName,
  closeDisabled = false,
}: AdminModalProps) {
  const { direction, language, t, themeProps } = useFileManagerConfig()
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next && closeDisabled) return
        onOpenChange(next)
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay
          {...themeProps}
          className={cn(
            'react-file-manager fixed inset-0 z-[70] bg-overlay [backdrop-filter:blur(4px)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
            overlayClassName,
          )}
        />
        <Dialog.Content {...themeProps} dir={direction} lang={language}
          className={cn(
            'react-file-manager fixed inset-0 z-[70] m-auto h-fit max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-md overflow-y-auto',
            'rounded-xl border border-border bg-background p-0 shadow-lg outline-none',
            'motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=open]:animate-in data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95',
            className,
          )}
          onPointerDownOutside={(event) => preventOverlayDismiss(event)}
          onInteractOutside={(event) => preventOverlayDismiss(event)}
          onEscapeKeyDown={(event) => preventOverlayDismiss(event)}
        >
          {label ? <Dialog.Title className="sr-only">{label}</Dialog.Title> : null}
          <Dialog.Close asChild>
            <button
              type="button"
              disabled={closeDisabled}
              className="absolute end-4 top-4 z-10 cursor-pointer rounded-sm text-muted-foreground opacity-70 transition-opacity hover:opacity-100 disabled:pointer-events-none"
              aria-label={t('close')}
            >
              <FileManagerIcon icon="cross" className="text-base" />
            </button>
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
