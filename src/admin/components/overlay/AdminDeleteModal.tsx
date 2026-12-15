import { useFileManagerConfig } from '../../../provider.js'
import {
  AdminConfirmModal,
  type AdminConfirmDetail,
} from './AdminConfirmModal.js'

export type AdminDeleteDetail = AdminConfirmDetail

interface AdminDeleteModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title?: string
  description: string
  details?: AdminDeleteDetail[]
  confirmLabel?: string
  reversible?: boolean
  pending?: boolean
  onConfirm: () => void
}

export function AdminDeleteModal({
  open,
  onOpenChange,
  title,
  description,
  details,
  confirmLabel,
  reversible = false,
  pending = false,
  onConfirm,
}: AdminDeleteModalProps) {
  const { t } = useFileManagerConfig()
  return (
    <AdminConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      tone={reversible ? 'primary' : 'danger'}
      icon="trash"
      title={title ?? t('deleteTitle')}
      description={description}
      details={details}
      warning={reversible ? undefined : t('irreversible')}
      confirmLabel={confirmLabel ?? t(reversible ? 'confirm' : 'delete')}
      confirmPendingLabel={t('deleting')}
      pending={pending}
      onConfirm={onConfirm}
    />
  )
}
