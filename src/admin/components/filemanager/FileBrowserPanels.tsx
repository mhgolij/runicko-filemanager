import type { LfmItem } from '../../lib/filemanager/types.js'
import { useState, type FormEvent, type ReactNode } from 'react'
import { skipToken, useMutation, useQuery } from '@tanstack/react-query'
import type { FileManagerConflictPolicy, FileManagerSearch } from '../../../api/types/admin/filemanager.js'
import { formatBytes } from '../../../config/format-bytes.js'
import { useFileManagerAdapter, useFileManagerConfig } from '../../../provider.js'
import { Button } from '../../../components/ui/button.js'
import { Input } from '../../../components/ui/input.js'
import { AdminModal } from '../overlay/AdminModal.js'
import { FileBrowserConflictSelect } from './FileBrowserConflictSelect.js'
import { fileManagerErrorMessage } from './file-manager-error.js'
import { safeFileUrl } from './safe-file-url.js'
import type { FileBrowserSessionController } from './useFileBrowserSession.js'

type ExtraActionsController = Pick<FileBrowserSessionController,
  'canSelect' | 'selectionMode' | 'setSelectionMode' | 'setSelected' | 'items' | 'lastPage' |
  'selectedItems' | 'canOperate' | 'setPanel' | 'downloadMutation' | 'mode'>
type ItemDetailsController = Pick<FileBrowserSessionController, 'currentLocation'>
type CopyController = Pick<FileBrowserSessionController,
  'currentLocation' | 'requirePermission' | 'can' | 'setPanel' | 'setFlash' | 'refresh'>
type SearchController = Pick<FileBrowserSessionController,
  'currentLocation' | 'can' | 'keyword' | 'setKeyword' | 'setAppliedKeyword' | 'goTo'>
type TrashController = Pick<FileBrowserSessionController,
  'currentLocation' | 'requirePermission' | 'can' | 'canOperate' | 'setFlash' | 'refresh'>
type PanelsController = Pick<FileBrowserSessionController, 'panel' | 'canOperate' | 'setPanel'>
  & ItemDetailsController & CopyController & SearchController & TrashController

export function FileBrowserExtraActions({ controller }: { controller: ExtraActionsController }) {
  const adapter = useFileManagerAdapter()
  const { t } = useFileManagerConfig()
  const { selectedItems, canOperate, setPanel, downloadMutation, items, canSelect,
    selectionMode, setSelectionMode, setSelected, lastPage } = controller
  const allSelected = items.length > 0 && selectedItems.length === items.length

  return (
    <div className="flex flex-wrap gap-2">
      {adapter.searchLfmItems && canOperate('search') && (
        <Button size="sm" variant="outline" onClick={() => setPanel({ kind: 'search' })}>{t('advancedSearch')}</Button>
      )}
      {controller.mode === 'page' && adapter.trash && canOperate('trash') && (
        <Button size="sm" variant="outline" onClick={() => setPanel({ kind: 'trash' })}>{t('trash')}</Button>
      )}
      {controller.mode === 'page' && selectedItems.length > 0 && adapter.copyLfmItems && canOperate('copy') && (
        <Button size="sm" variant="outline" onClick={() => setPanel({ kind: 'copy', items: selectedItems })}>{t('copyFiles')}</Button>
      )}
      {adapter.downloadLfmItems && selectedItems.length > 1 && canOperate('download') && (
        <Button size="sm" variant="outline" disabled={downloadMutation.isPending}
          onClick={() => downloadMutation.mutate(selectedItems)}>{t('downloadZip')}</Button>
      )}
      {canSelect && items.length > 0 && (selectionMode || selectedItems.length > 0) && (
        <div className="ms-auto inline-flex items-center gap-3 rounded-lg bg-primary/10 px-3 text-xs font-medium text-primary">
          <span role="status" className="tabular-nums">
            {t('selectedItems', { count: selectedItems.length })}
          </span>
          <label className="flex min-h-9 cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="size-4 cursor-pointer accent-primary"
              checked={allSelected}
              ref={input => {
                if (input) input.indeterminate = selectedItems.length > 0 && !allSelected
              }}
              onChange={event => {
                const checked = event.currentTarget.checked
                setSelected(checked ? items.map(item => item.name) : [])
                setSelectionMode(checked)
              }}
            />
            {t(lastPage > 1 ? 'selectPage' : 'selectAll')}
          </label>
        </div>
      )}
    </div>
  )
}

export function FileBrowserPanels({ controller }: { controller: PanelsController }) {
  const { t } = useFileManagerConfig()
  const { panel, canOperate, setPanel } = controller
  if (!panel) return null
  const operation = panel.kind === 'preview' ? 'view' : panel.kind
  if (!canOperate(operation)) return null

  let body: ReactNode
  switch (panel.kind) {
    case 'preview':
    case 'properties':
      body = <ItemDetails controller={controller} item={panel.item} preview={panel.kind === 'preview'} />
      break
    case 'copy':
      body = <CopyForm controller={controller} items={panel.items} />
      break
    case 'search':
      body = <AdvancedSearch controller={controller} />
      break
    case 'trash':
      body = <TrashList controller={controller} />
      break
  }

  const title = t(panel.kind === 'copy' ? 'copyFiles' : panel.kind === 'search' ? 'advancedSearch' : panel.kind)
  return (
    <AdminModal open onOpenChange={(open) => { if (!open) setPanel(null) }} label={title}
      className="p-5 sm:max-w-2xl">
      <h2 className="mb-4 pe-8 text-base font-semibold">{title}</h2>
      {body}
    </AdminModal>
  )
}

function ItemDetails({ controller, item, preview }: {
  controller: ItemDetailsController
  item: LfmItem
  preview: boolean
}) {
  const { t, locale } = useFileManagerConfig()
  const { disk, workingDir } = controller.currentLocation
  const url = preview && item.url ? safeFileUrl(item.url) : undefined
  const pdf = item.mimeType === 'application/pdf' || (!item.mimeType && /\.pdf$/i.test(item.name))
  const date = (time: number) => new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium', timeStyle: 'short',
  }).format(time * 1000)

  if (preview) {
    return (
      <div className="space-y-3">
        <p dir="auto" className="break-all text-sm">{item.name}</p>
        {url && item.is_image ? (
          <img src={url} alt={item.name} className="mx-auto max-h-[65vh] max-w-full object-contain" />
        ) : url && pdf ? (
          <iframe src={url} title={item.name} sandbox="" className="h-[60vh] w-full rounded-md border" />
        ) : <p role="status">{t('previewUnavailable')}</p>}
        {url && <a href={url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">{t('openInTab')}</a>}
      </div>
    )
  }

  const details = [
    [t('name'), item.name],
    [t('kind'), t(item.is_file ? item.is_image ? 'imageKind' : 'fileKind' : 'folderKind')],
    [t('path'), item.path ?? [workingDir.replace(/\/$/, ''), item.name].join('/')],
    [t('activeDisk'), disk],
    [t('mime'), item.mimeType],
    [t('size'), item.sizeBytes == null ? null : formatBytes(item.sizeBytes, locale)],
    [t('time'), item.time == null ? null : date(item.time)],
  ]

  return (
    <dl className="grid grid-cols-2 gap-2 text-sm">
      {details.map(([label, value]) => (
        <div key={label} className="contents">
          <dt className="text-muted-foreground">{label}</dt>
          <dd dir="auto" className="break-all">{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  )
}

function PanelError({ error }: { error: unknown }) {
  const { t } = useFileManagerConfig()
  return error ? <p role="alert" className="text-sm text-destructive">{fileManagerErrorMessage(error, t('operationFailed'))}</p> : null
}

function CopyForm({ controller, items }: { controller: CopyController; items: LfmItem[] }) {
  const { copyLfmItems } = useFileManagerAdapter()
  const { t } = useFileManagerConfig()
  const [destination, setDestination] = useState(controller.currentLocation.workingDir || '/')
  const [conflict, setConflict] = useState<FileManagerConflictPolicy>('keepBoth')
  const copy = useMutation({
    mutationFn: async () => {
      controller.requirePermission('copy')
      const target = destination.trim()
      if (!controller.can('browse', target) || !controller.can('copy', target)) throw new Error(t('permissionDenied'))
      if (copyLfmItems) await copyLfmItems({ ...controller.currentLocation, items, destination: target, conflict })
    },
    onSuccess: () => {
      controller.setPanel(null)
      controller.setFlash(t('copiedFiles'))
      controller.refresh()
    },
  })
  return (
    <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); copy.mutate() }}>
      <p className="text-sm">{t('selectedItems', { count: items.length })}</p>
      <label className="block text-sm">
        {t('destination')}
        <Input dir="ltr" required value={destination} onChange={(event) => setDestination(event.target.value)} />
      </label>
      <FileBrowserConflictSelect value={conflict} onChange={setConflict} />
      <PanelError error={copy.error} />
      <Button type="submit" disabled={!destination.trim() || copy.isPending}>{t('copyFiles')}</Button>
    </form>
  )
}

function AdvancedSearch({ controller }: { controller: SearchController }) {
  const { searchLfmItems } = useFileManagerAdapter()
  const { t } = useFileManagerConfig()
  const [criteria, setCriteria] = useState<FileManagerSearch | null>(null)
  const [invalid, setInvalid] = useState(false)
  const search = useQuery({
    queryKey: ['admin-lfm', controller.currentLocation.disk, 'advanced-search', criteria],
    queryFn: criteria && searchLfmItems ? () => searchLfmItems(criteria) : skipToken,
  })
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const field = (key: string) => String(form.get(key) ?? '').trim()
    const number = (key: string) => field(key) ? Number(field(key)) : undefined
    const date = (key: string, time: string) => field(key) ? Date.parse(field(key) + time) / 1000 : undefined
    const minBytes = number('minBytes')
    const maxBytes = number('maxBytes')
    const modifiedAfter = date('modifiedAfter', 'T00:00:00')
    const modifiedBefore = date('modifiedBefore', 'T23:59:59')
    const badRange = (minBytes ?? 0) > (maxBytes ?? Infinity) ||
      (modifiedAfter ?? -Infinity) > (modifiedBefore ?? Infinity)
    setInvalid(badRange)
    if (badRange) return
    setCriteria({
      ...controller.currentLocation,
      keyword: field('keyword'),
      recursive: form.has('recursive'),
      kind: (field('kind') || undefined) as FileManagerSearch['kind'],
      minBytes, maxBytes, modifiedAfter, modifiedBefore, page: 1,
    })
  }

  const results = search.data?.results.filter(({ workingDir }) => controller.can('browse', workingDir))
  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="grid grid-cols-2 items-end gap-3 text-sm">
        <label className="col-span-2">{t('searchAction')}<Input name="keyword" defaultValue={controller.keyword} dir="auto" /></label>
        <label className="flex flex-col gap-1">{t('kind')}
          <select name="kind" className="rounded-md border bg-background p-2">
            <option value="">{t('allKinds')}</option>
            <option value="file">{t('fileKind')}</option>
            <option value="folder">{t('folderKind')}</option>
            <option value="image">{t('imageKind')}</option>
            <option value="pdf">PDF</option>
          </select>
        </label>
        <label><input name="recursive" type="checkbox" defaultChecked /> {t('recursiveSearch')}</label>
        <label>{t('minBytes')}<Input type="number" name="minBytes" min={0} /></label>
        <label>{t('maxBytes')}<Input type="number" name="maxBytes" min={0} /></label>
        <label>{t('modifiedAfter')}<Input type="date" name="modifiedAfter" /></label>
        <label>{t('modifiedBefore')}<Input type="date" name="modifiedBefore" /></label>
        <Button type="submit">{t('searchAction')}</Button>
      </form>
      {invalid && <p role="alert">{t('invalidSearchRange')}</p>}
      <PanelError error={search.error} />
      {search.isFetching && <p role="status">{t('loading')}</p>}
      {results?.length === 0 && <p role="status">{t('noResults')}</p>}
      <ul className="space-y-1">
        {results?.map(({ item, workingDir }) => {
          const destination = item.is_file ? workingDir : item.url
          return (
            <li key={JSON.stringify([workingDir, item.name])}>
              <Button variant="ghost" className="h-auto w-full justify-start whitespace-normal text-start"
                disabled={!controller.can('browse', destination)} onClick={() => {
                  controller.setKeyword('')
                  controller.setAppliedKeyword('')
                  controller.goTo(destination)
                }}>
                <span dir="auto">{item.name} — {workingDir || t('rootFolder')}</span>
              </Button>
            </li>
          )
        })}
      </ul>
      {criteria && (criteria.page > 1 || search.data?.hasMore) && (
        <div className="flex gap-2">
          <Button variant="outline" disabled={criteria.page <= 1}
            onClick={() => setCriteria({ ...criteria, page: criteria.page - 1 })}>{t('previous')}</Button>
          <Button variant="outline" disabled={!search.data?.hasMore}
            onClick={() => setCriteria({ ...criteria, page: criteria.page + 1 })}>{t('next')}</Button>
        </div>
      )}
    </div>
  )
}

function TrashList({ controller }: { controller: TrashController }) {
  const { trash } = useFileManagerAdapter()
  const { t } = useFileManagerConfig()
  const [conflict, setConflict] = useState<FileManagerConflictPolicy>('keepBoth')
  const location = controller.currentLocation
  const list = useQuery({
    queryKey: ['admin-lfm', location.disk, 'trash', location.type, location.workingDir],
    queryFn: trash ? () => trash.list(location) : skipToken,
  })
  const restore = useMutation({
    mutationFn: async ({ id, workingDir }: { id: string; workingDir: string }) => {
      controller.requirePermission('restore')
      if (!controller.can('browse', workingDir) || !controller.can('restore', workingDir)) {
        throw new Error(t('permissionDenied'))
      }
      await trash?.restore({ ...location, id, conflict })
    },
    onSuccess: () => {
      controller.setFlash(t('restored'))
      controller.refresh()
    },
  })
  const entries = list.data?.filter((entry) => controller.can('browse', entry.workingDir))
  return (
    <div className="space-y-3">
      {controller.canOperate('restore') && <FileBrowserConflictSelect value={conflict} onChange={setConflict} />}
      <PanelError error={list.error || restore.error} />
      {list.isPending && <p role="status">{t('loading')}</p>}
      {entries?.length === 0 && <p role="status">{t('trashEmpty')}</p>}
      <ul className="space-y-2">
        {entries?.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-2 rounded-md border p-2">
            <div className="min-w-0 break-all">
              <p dir="auto">{entry.item.name}</p>
              <p dir="auto" className="text-xs text-muted-foreground">{entry.workingDir || t('rootFolder')}</p>
            </div>
            {controller.canOperate('restore') && controller.can('restore', entry.workingDir) && (
              <Button variant="outline" size="sm" disabled={restore.isPending}
                onClick={() => restore.mutate(entry)}>{t('restore')}</Button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
