import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { FileManagerAdapter } from './admin/api/filemanager.api.js'
import { DEFAULT_FILE_MANAGER_DISK, FILE_MANAGER_DISKS } from './admin/lib/filemanager/disks.js'
import { createTranslator } from './config/messages.js'
import type { FileManagerFilePolicy } from './config/file-policy.js'
import type { FileManagerPermissions } from './config/permissions.js'
import { createThemeProps } from './config/theme.js'
import { useFileManagerSettings, type FileManagerConfig } from './config/use-file-manager-settings.js'

export type { FileManagerConfig } from './config/use-file-manager-settings.js'

const ConfigContext = createContext({
  disks: FILE_MANAGER_DISKS,
  defaultDisk: DEFAULT_FILE_MANAGER_DISK,
  language: 'fa',
  direction: 'rtl' as 'rtl' | 'ltr',
  locale: 'fa-IR',
  searchCalendar: 'both' as NonNullable<FileManagerConfig['searchCalendar']>,
  legacyZip: true,
  toastAutoClose: 4000 as number | false,
  t: createTranslator('fa', 'fa-IR'),
  themeProps: createThemeProps(),
  filePolicy: {} as FileManagerFilePolicy,
  permissions: undefined as FileManagerPermissions | undefined,
})

export function useFileManagerConfig() {
  return useContext(ConfigContext)
}

const AdapterContext = createContext<FileManagerAdapter | null>(null)

export function FileManagerProvider({
  adapter,
  config,
  children,
}: {
  adapter: FileManagerAdapter
  config?: FileManagerConfig
  children: ReactNode
}) {
  const queryClient = useMemo(() => new QueryClient(), [adapter])

  const settings = useFileManagerSettings(config)

  return (
    <ConfigContext.Provider value={settings}>
      <AdapterContext.Provider value={adapter}>
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      </AdapterContext.Provider>
    </ConfigContext.Provider>
  )
}

export function useFileManagerAdapter(): FileManagerAdapter {
  const adapter = useContext(AdapterContext)
  if (!adapter) throw new Error('Mount the file manager inside a FileManagerProvider.')
  return adapter
}
