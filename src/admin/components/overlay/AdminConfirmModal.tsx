import type { ReactNode } from 'react'
import { Dialog } from 'radix-ui'
import { FileManagerIcon } from '../../../components/icons.js'
import { Alert, AlertIcon, AlertTitle } from '../../../components/ui/alert.js'
import { AdminCancelButton, AdminConfirmButton } from '../../../components/form-buttons.js'
import { AdminModal } from './AdminModal.js'
import { cn } from '../../../lib/utils.js'

export type AdminConfirmTone = 'danger' | 'warning' | 'primary'

export interface AdminConfirmDetail {
  label: string
  value: ReactNode
}

const TONE: Record<
  AdminConfirmTone,
  { wrap: string; icon: string; variant: 'destructive' | 'primary' }
> = {
  danger: { wrap: 'bg-destructive/10 text-destructive', icon: 'trash', variant: 'destructive' },
  warning: {
    wrap: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
    icon: 'information-2',
    variant: 'primary',
  },
  primary: { wrap: 'bg-primary/10 text-primary', icon: 'check', variant: 'primary' },
}

interface AdminConfirmModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tone?: AdminConfirmTone
  icon?: string
  title: string
  description: string
  details?: AdminConfirmDetail[]
  warning?: string
  confirmLabel?: string
  confirmPendingLabel?: string
  pending?: boolean
  onConfirm: () => void
}

export function AdminConfirmModal({
  open,
  onOpenChange,
  tone = 'primary',
  icon,
  title,
  description,
  details,
  warning,
  confirmLabel,
  confirmPendingLabel,
  pending = false,
  onConfirm,
}: AdminConfirmModalProps) {
  const skin = TONE[tone]
  const close = () => {
    if (!pending) onOpenChange(false)
  }

  return (
    <AdminModal open={open} onOpenChange={onOpenChange} closeDisabled={pending}>
      <div className="flex flex-col gap-5 px-6 py-6">
        <div className="flex items-start gap-3">
          <span
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-full',
              skin.wrap,
            )}
          >
            <FileManagerIcon icon={icon ?? skin.icon} className="text-xl" />
          </span>
          <div className="min-w-0 flex-1 space-y-1 pe-6">
            <Dialog.Title className="text-base font-semibold text-foreground">{title}</Dialog.Title>
            <Dialog.Description className="text-sm leading-6 text-muted-foreground">
              {description}
            </Dialog.Description>
          </div>
        </div>

        {details && details.length > 0 ? (
          <dl className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-muted/40">
            {details.map((item) => (
              <div
                key={item.label}
                className="grid grid-cols-[7rem_minmax(0,1fr)] gap-3 px-4 py-2.5"
              >
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="truncate text-sm font-medium">{item.value ?? '—'}</dd>
              </div>
            ))}
          </dl>
        ) : null}

        {warning ? (
          <Alert variant="warning" appearance="light" size="sm">
            <AlertIcon>
              <FileManagerIcon icon="information-2" />
            </AlertIcon>
            <AlertTitle>{warning}</AlertTitle>
          </Alert>
        ) : null}
      </div>

      <div className="flex justify-end gap-2 border-t border-border px-6 py-4">
        <AdminCancelButton onClick={close} disabled={pending} />
        <AdminConfirmButton
          variant={skin.variant}
          icon={icon ?? skin.icon}
          pending={pending}
          label={confirmLabel}
          pendingLabel={confirmPendingLabel}
          onClick={onConfirm}
        />
      </div>
    </AdminModal>
  )
}
