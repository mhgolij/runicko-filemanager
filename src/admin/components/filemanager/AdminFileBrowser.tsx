import { FileBrowserExtraActions, FileBrowserPanels, TrashView } from './FileBrowserPanels.js'
import { FileBrowserToolbar } from './FileBrowserToolbar.js'
import { FileBrowserFeedback } from './FileBrowserFeedback.js'
import { FileBrowserItems } from './FileBrowserItems.js'
import { FileBrowserDiskUsage } from './FileBrowserDiskUsage.js'
import { FileBrowserFooter } from './FileBrowserFooter.js'
import { FileBrowserDialogs } from './FileBrowserDialogs.js'
import { useFileBrowserSession } from './useFileBrowserSession.js'
import type { AdminFileBrowserProps } from './file-browser.types.js'
export type {
  AdminFileBrowserMode,
  AdminFileBrowserProps,
} from './file-browser.types.js'

import { useFileManagerConfig } from '../../../provider.js'

import { AdminCancelButton } from '../../../components/form-buttons.js'
import { cn } from '../../../lib/utils.js'

export function AdminFileBrowser(props: AdminFileBrowserProps) {
  const { defaultDisk } = useFileManagerConfig()
  const disk = props.disk ?? defaultDisk

  return (
    <FileBrowserSession
      key={JSON.stringify([props.type, disk])}
      {...props}
      disk={disk}
    />
  )
}

function FileBrowserSession(props: AdminFileBrowserProps & { disk: string }) {
  const { direction, language, themeProps, t } = useFileManagerConfig()
  const controller = useFileBrowserSession(props)
  const { className, canBrowse, allowed } = controller

  const inTrash = controller.panel?.kind === 'trash' && controller.mode === 'page'
    && controller.trashEnabled && controller.canOperate('trash')

  return (
    <div {...themeProps} dir={direction} lang={language} className={cn('react-file-manager flex min-h-0 flex-col gap-3 bg-background', className)}>
      {allowed('diskUsage') && <FileBrowserDiskUsage disk={props.disk} />}
      {canBrowse && inTrash ? (
        <>
          <TrashView controller={controller} />
          <FileBrowserFeedback controller={{ ...controller, canUpload: false }} />
        </>
      ) : canBrowse ? (
        <>
          <FileBrowserToolbar controller={controller} />
          <FileBrowserExtraActions controller={controller} />
          <FileBrowserPanels controller={controller} />
          <FileBrowserFeedback controller={controller} />
          <FileBrowserItems controller={controller} />
          <FileBrowserFooter controller={controller} />
        </>
      ) : (
        <>
          <p role="status" className="text-sm text-muted-foreground">{t('permissionDenied')}</p>
          {props.mode === 'picker' && props.onCancelPick && (
            <AdminCancelButton onClick={props.onCancelPick} />
          )}
        </>
      )}
      {canBrowse && <FileBrowserDialogs controller={controller} />}
    </div>
  )
}
