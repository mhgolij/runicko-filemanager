import type { FileManagerConflictPolicy } from '../../../api/types/admin/filemanager.js'
import { useFileManagerConfig } from '../../../provider.js'

export function FileBrowserConflictSelect({ value, onChange }: {
  value: FileManagerConflictPolicy
  onChange: (value: FileManagerConflictPolicy) => void
}) {
  const { t } = useFileManagerConfig()
  return (
    <label className="flex flex-col gap-1 text-sm">
      {t('conflict')}
      <select className="rounded-md border bg-background p-2" value={value}
        onChange={(event) => onChange(event.target.value as FileManagerConflictPolicy)}>
        <option value="skip">{t('skip')}</option>
        <option value="keepBoth">{t('keepBoth')}</option>
        <option value="replace">{t('replace')}</option>
      </select>
    </label>
  )
}
