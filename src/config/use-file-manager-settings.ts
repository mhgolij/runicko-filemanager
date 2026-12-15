import { useMemo } from 'react'
import {
  DEFAULT_FILE_MANAGER_DISK,
  FILE_MANAGER_DISKS,
  type FileManagerDisk,
  type FileManagerDiskOption,
} from '../admin/lib/filemanager/disks.js'

import { createTranslator, type FileManagerMessages } from './messages.js'
import type { FileManagerPermissions } from './permissions.js'
import type { FileManagerFilePolicy } from './file-policy.js'
import { createThemeProps, type FileManagerTheme } from './theme.js'

export interface FileManagerConfig {
  disks?: readonly FileManagerDiskOption[]
  defaultDisk?: FileManagerDisk
  language?: string
  direction?: 'rtl' | 'ltr'
  messages?: Partial<FileManagerMessages>
  locale?: string
  /** Calendars available in advanced search. Defaults to both. */
  searchCalendar?: 'persian' | 'gregorian' | 'both'
  legacyZip?: boolean
  /** Milliseconds before dismissal (default 4000), or false for manual dismissal. */
  toastAutoClose?: number | false
  theme?: FileManagerTheme
  filePolicy?: FileManagerFilePolicy
  permissions?: FileManagerPermissions
}

export function useFileManagerSettings(config?: FileManagerConfig) {
  const language = config?.language?.trim() || 'fa'
  const baseLanguage = language.split('-')[0].toLowerCase()
  const direction = config?.direction ?? (['fa', 'ar', 'he', 'ur'].includes(baseLanguage) ? 'rtl' : 'ltr')
  const locale = config?.locale?.trim() || (language === 'fa' ? 'fa-IR' : language)
  const searchCalendar = config?.searchCalendar ?? 'both'
  const messages = config?.messages
  const t = useMemo(() => createTranslator(baseLanguage, locale, messages), [baseLanguage, locale, messages])
  const disks = useMemo(() => config?.disks ?? FILE_MANAGER_DISKS.map((disk) => ({
    ...disk,
    title: disk.id === 'public' ? t('publicTitle') : disk.title,
    description: disk.id === 'public' ? t('publicDescription') : t('s3Description'),
  })), [config?.disks, t])
  const defaultDisk = config?.defaultDisk?.trim() || disks[0]?.id || DEFAULT_FILE_MANAGER_DISK
  const legacyZip = config?.legacyZip ?? true
  const toastAutoClose = config?.toastAutoClose ?? 4000
  const themeProps = useMemo(() => createThemeProps(config?.theme), [config?.theme])
  const filePolicy = config?.filePolicy
  const permissions = config?.permissions
  return useMemo(
    () => ({ disks, defaultDisk, language, direction, locale, searchCalendar, legacyZip, toastAutoClose, t, themeProps, filePolicy: filePolicy ?? {}, permissions }),
    [disks, defaultDisk, language, direction, locale, searchCalendar, legacyZip, toastAutoClose, t, themeProps, filePolicy, permissions],
  )

}
