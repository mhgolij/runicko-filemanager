import { useFileManagerConfig } from '../provider.js'
import type { ReactNode } from 'react'
import { Button } from './ui/button.js'
import { FileManagerIcon } from './icons.js'

interface AdminSaveButtonProps {
  pending?: boolean
  label?: string
  pendingLabel?: string
  type?: 'submit' | 'button'
  onClick?: () => void
  disabled?: boolean
  icon?: string
  className?: string
  children?: ReactNode
}

export function AdminSaveButton({
  pending = false,
  label,
  pendingLabel,
  type = 'submit',
  onClick,
  disabled,
  icon = 'check',
  className,
  children,
}: AdminSaveButtonProps) {
  const { t } = useFileManagerConfig()
  const text = children ?? (pending ? pendingLabel ?? t('saving') : label ?? t('save'))
  return (
    <Button type={type} disabled={disabled || pending} onClick={onClick} className={className}>
      <FileManagerIcon icon={icon} className="text-base" />
      {text}
    </Button>
  )
}

export function AdminCancelButton({
  type = 'button',
  onClick,
  children,
  disabled,
}: {
  type?: 'submit' | 'button' | 'reset'
  onClick: () => void
  children?: ReactNode
  disabled?: boolean
}) {
  const { t } = useFileManagerConfig()
  return (
    <Button type={type} variant="outline" onClick={onClick} disabled={disabled}>
      {children ?? t('cancel')}
    </Button>
  )
}

export function AdminConfirmButton({
  pending = false,
  label,
  pendingLabel,
  onClick,
  disabled,
  icon = 'check',
  variant = 'primary',
}: {
  pending?: boolean
  label?: string
  pendingLabel?: string
  onClick?: () => void
  disabled?: boolean
  icon?: string
  variant?: 'primary' | 'destructive'
}) {
  const { t } = useFileManagerConfig()
  return (
    <Button type="button" variant={variant} disabled={disabled || pending} onClick={onClick}>
      <FileManagerIcon icon={icon} className="text-base" />
      {pending ? pendingLabel ?? t('working') : label ?? t('confirm')}
    </Button>
  )
}

export function AdminDeleteButton({
  pending = false,
  label,
  pendingLabel,
  onClick,
  disabled,
}: {
  pending?: boolean
  label?: string
  pendingLabel?: string
  onClick?: () => void
  disabled?: boolean
}) {
  const { t } = useFileManagerConfig()
  return (
    <AdminConfirmButton
      variant="destructive"
      icon="trash"
      pending={pending}
      label={label ?? t('delete')}
      pendingLabel={pendingLabel ?? t('deleting')}
      onClick={onClick}
      disabled={disabled}
    />
  )
}
