import { Popover } from 'radix-ui'
import * as picker from 'react-multi-date-picker'
import persian from 'react-date-object/calendars/persian.js'
import gregorian from 'react-date-object/calendars/gregorian.js'
import persianFa from 'react-date-object/locales/persian_fa.js'
import gregorianEn from 'react-date-object/locales/gregorian_en.js'
import { ArrowLeft, Trash2, Undo2, RefreshCw, CalendarDays, File, Folder, Search, X } from 'lucide-react'
import type { LfmItem } from '../../lib/filemanager/types.js'
import { useRef, useState, type FormEvent, type ReactNode } from 'react'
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
  'setPanel' | 'currentLocation' | 'requirePermission' | 'can' | 'canOperate' | 'setFlash' | 'refresh'>
type PanelsController = Pick<FileBrowserSessionController, 'panel' | 'canOperate' | 'setPanel'>
  & ItemDetailsController & CopyController & SearchController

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
        <Button size="sm" variant="outline" onClick={() => setPanel({ kind: 'trash' })}><Trash2 size={16} />{t('trash')}</Button>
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
      return null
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
      <div className="flex justify-end">
        <Button type="submit" disabled={!destination.trim() || copy.isPending}>{t('copyFiles')}</Button>
      </div>
    </form>
  )
}

// Node exposes the CommonJS build through default, bundlers use named exports.
const Calendar = picker.Calendar ?? (picker.default as unknown as typeof picker).Calendar

function AdvancedSearch({ controller }: { controller: SearchController }) {
  const { searchLfmItems } = useFileManagerAdapter()
  const { t, language, locale, searchCalendar, themeProps } = useFileManagerConfig()
  const [selectedSolar, setSolar] = useState<boolean>()
  const solar = searchCalendar === 'both'
    ? selectedSolar ?? /^fa(-|$)/i.test(language)
    : searchCalendar === 'persian'
  const [keyword, setKeyword] = useState(controller.keyword)
  const [dates, setDates] = useState<[Date?, Date?]>([])
  const [active, setActive] = useState<0 | 1 | null>(null)
  const formatter = new Intl.DateTimeFormat(locale, {
    calendar: solar ? 'persian' : 'gregory', year: 'numeric', month: '2-digit', day: '2-digit',
  })
  const formRef = useRef<HTMLFormElement>(null)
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
    const scale = Number(field('unit'))
    const bytes = (key: string) => field(key) ? Math.round(Number(field(key)) * scale) : undefined
    const minBytes = bytes('minBytes')
    const maxBytes = bytes('maxBytes')
    const modifiedAfter = dates[0] && new Date(dates[0]).setHours(0, 0, 0, 0) / 1000
    const modifiedBefore = dates[1] && new Date(dates[1]).setHours(23, 59, 59, 0) / 1000
    setActive(null)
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
    <>
      <form ref={formRef} hidden={!!criteria} onSubmit={submit} onChange={() => setInvalid(false)}
        onReset={() => {
          setKeyword('')
          setDates([])
          setActive(null)
          setCriteria(null)
          setInvalid(false)
        }} className="space-y-4 text-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1.5 sm:col-span-2">{t('name')}
            <Input autoFocus name="keyword" value={keyword} onChange={event => setKeyword(event.target.value)}
              placeholder={t('search')} dir="auto" />
          </label>
          <label className="grid gap-1.5">{t('kind')}
            <select name="kind" className="rounded-md border bg-background p-2">
              <option value="">{t('allKinds')}</option>
              <option value="file">{t('fileKind')}</option>
              <option value="folder">{t('folderKind')}</option>
              <option value="image">{t('imageKind')}</option>
              <option value="pdf">PDF</option>
            </select>
          </label>
        </div>
        <label className="flex cursor-pointer items-center gap-2">
          <input name="recursive" type="checkbox" defaultChecked className="size-4 accent-primary" />
          {t('recursiveSearch')}
          <span dir="auto" className="truncate text-xs text-muted-foreground">{controller.currentLocation.workingDir || t('rootFolder')}</span>
        </label>
        <fieldset className="grid min-w-0 grid-cols-[1fr_1fr_auto] items-end gap-2 rounded-xl border p-3">
          <legend className="px-1 font-medium">{t('size')}</legend>
          {(['minBytes', 'maxBytes'] as const).map(key => (
            <label key={key} className="grid min-w-0 gap-1.5 text-xs">
              {t(key === 'minBytes' ? 'minimumSize' : 'maximumSize')}
              <Input type="number" name={key} min={0} step="any" dir="ltr" placeholder="—" />
            </label>
          ))}
          <select name="unit" aria-label={t('size')} defaultValue="1048576" className="h-9 rounded-md border bg-background px-2" dir="ltr">
            {['B', 'KiB', 'MiB', 'GiB'].map((unit, i) => <option key={unit} value={1024 ** i}>{unit}</option>)}
          </select>
        </fieldset>
        <section className="space-y-3 rounded-xl border bg-muted/20 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-medium">{t('dateModified')}</h3>
            {searchCalendar === 'both' && (
              <div className="flex rounded-lg bg-muted p-1">
                {[true, false].map(value => (
                  <button type="button" key={String(value)} aria-pressed={solar === value}
                    className="rounded-md px-3 py-1 text-xs aria-pressed:bg-background aria-pressed:shadow-sm"
                    onClick={() => setSolar(value)}>{t(value ? 'persianCalendar' : 'gregorianCalendar')}</button>
                ))}
              </div>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {([0, 1] as const).map(index => {
              const label = t(index ? 'modifiedBefore' : 'modifiedAfter')
              const date = dates[index]
              return (
                <div key={index} className="flex items-center rounded-lg border bg-background focus-within:border-primary">
                  <Popover.Root open={active === index} onOpenChange={open => setActive(open ? index : null)}>
                    <Popover.Trigger asChild>
                      <button type="button"
                        className="flex flex-1 items-center gap-2 p-2 text-start aria-expanded:text-primary">
                        <CalendarDays size={16} />
                        <span className="text-xs">{label}</span>
                        {date && <bdi className="ms-auto">{formatter.format(date)}</bdi>}
                      </button>
                    </Popover.Trigger>
                    <Popover.Portal>
                      <Popover.Content {...themeProps} aria-label={label} dir={solar ? 'rtl' : 'ltr'}
                        sideOffset={6} collisionPadding={12}
                        className="react-file-manager z-[80] max-h-[var(--radix-popover-content-available-height)] max-w-[calc(100vw-1.5rem)] overflow-auto rounded-xl bg-background shadow-xl">
                        <Calendar key={String(solar) + index} calendar={solar ? persian : gregorian}
                          locale={solar ? persianFa : gregorianEn} value={dates[index]}
                          minDate={index === 1 ? dates[0] : undefined} maxDate={index === 0 ? dates[1] : undefined}
                          onChange={day => {
                            if (!day) return
                            setDates(index ? [dates[0], day.toDate()] : [day.toDate(), dates[1]])
                            setActive(null)
                            setInvalid(false)
                            setCriteria(null)
                          }} />
                      </Popover.Content>
                    </Popover.Portal>
                  </Popover.Root>
                  {date && <button type="button" className="p-2" aria-label={t('clear') + ' ' + label}
                    onClick={() => {
                      setDates(index ? [dates[0]] : [undefined, dates[1]])
                      setInvalid(false)
                      setCriteria(null)
                    }}><X size={14} /></button>}
                </div>
              )
            })}
          </div>
        </section>
        {invalid && <p className="text-sm text-destructive" role="alert">{t('invalidSearchRange')}</p>}
        <div className="flex justify-end gap-2 border-t pt-3">
          <Button type="reset" variant="ghost">{t('clear')}</Button>
          <Button type="submit" disabled={search.isFetching}><Search size={16} />{t('searchAction')}</Button>
        </div>
      </form>
      {criteria && (
        <section className="space-y-3 text-sm">
          <div className="flex items-center justify-between gap-2 border-b pb-3">
            <h3 className="min-w-0 font-medium">
              {t('searchResults')}
              {criteria.keyword && <bdi className="block truncate text-muted-foreground">{criteria.keyword}</bdi>}
            </h3>
            <Button autoFocus size="sm" variant="outline" onClick={() => {
              setCriteria(null)
              requestAnimationFrame(() => formRef.current?.querySelector('input')?.focus())
            }}>
              <ArrowLeft size={16} className="rtl:rotate-180" />
              {t('editFilters')}
            </Button>
          </div>
          <PanelError error={search.error} />
          {search.isFetching && <p role="status">{t('loading')}</p>}
          {!search.isFetching && !search.error && results?.length === 0 && <p className="py-12 text-center text-muted-foreground" role="status">{t('noResults')}</p>}
          <ul key={criteria.page} className="max-h-[52dvh] overscroll-contain divide-y overflow-y-auto empty:hidden">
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
                    {item.is_file ? <File size={18} /> : <Folder size={18} />}
                    <span className="grid min-w-0 gap-1">
                      <bdi className="truncate">{item.name}</bdi>
                      <bdi className="truncate text-xs text-muted-foreground">{workingDir || t('rootFolder')}</bdi>
                    </span>
                  </Button>
                </li>
              )
            })}
          </ul>
          {(criteria.page > 1 || search.data?.hasMore) && (
            <div className="flex justify-end gap-2 border-t pt-3">
              <Button variant="outline" disabled={criteria.page <= 1}
                onClick={() => setCriteria({ ...criteria, page: criteria.page - 1 })}>{t('previous')}</Button>
              <Button variant="outline" disabled={!search.data?.hasMore}
                onClick={() => setCriteria({ ...criteria, page: criteria.page + 1 })}>{t('next')}</Button>
            </div>
          )}
        </section>
      )}
    </>
  )
}

export function TrashView({ controller }: { controller: TrashController }) {
  const { trash } = useFileManagerAdapter()
  const { t, locale } = useFileManagerConfig()
  const [conflict, setConflict] = useState<FileManagerConflictPolicy>('keepBoth')
  const [search, setSearch] = useState('')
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

  const keyword = search.trim().toLocaleLowerCase(locale)
  const visible = entries?.filter(({ item, workingDir }) =>
    [item.name, workingDir].some(value => value.toLocaleLowerCase(locale).includes(keyword))
  ).sort((a, b) => (b.deletedAt ?? 0) - (a.deletedAt ?? 0))
  const dates = new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' })
  const canRestore = controller.canOperate('restore')

  return (
    <section aria-label={t('trash')} className="flex min-h-0 flex-1 flex-col gap-3">
      <header className="flex flex-wrap items-center gap-3">
        <Button autoFocus type="button" variant="outline" size="sm" onClick={() => controller.setPanel(null)}>
          <ArrowLeft size={16} className="rtl:rotate-180" />{t('back')}
        </Button>
        <h2 className="flex items-center gap-2 text-base font-semibold">
          <Trash2 size={18} />{t('trash')}
          {entries && <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{entries.length.toLocaleString(locale)}</span>}
        </h2>
        <Button type="button" className="ms-auto" variant="outline" size="sm" aria-label={t('refresh')}
          disabled={list.isFetching || restore.isPending} onClick={() => void list.refetch()}>
          <RefreshCw size={16} className={list.isFetching ? 'animate-spin' : ''} />
        </Button>
      </header>
      {!!entries?.length && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative min-w-0 flex-auto">
            <Search size={16} className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" className="ps-9" aria-label={t('search')} placeholder={t('search')}
              value={search} onChange={event => setSearch(event.target.value)} />
          </div>
          {canRestore && <FileBrowserConflictSelect value={conflict} onChange={setConflict} />}
        </div>
      )}
      <PanelError error={list.error || restore.error} />
      {list.isError && <Button type="button" variant="outline" disabled={list.isFetching}
        onClick={() => void list.refetch()}>{t('retry')}</Button>}
      {(list.isPending || (!list.isError && !visible?.length)) && (
        <div role="status" className="flex min-h-48 flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/20 text-sm text-muted-foreground">
          {entries?.length ? <Search size={32} /> : <Trash2 size={32} />}
          {t(list.isPending ? 'loading' : entries?.length ? 'noResults' : 'trashEmpty')}
        </div>
      )}
      {!!visible?.length && (
        <ul className="min-h-0 flex-1 divide-y overflow-auto rounded-xl border text-sm">
          {visible.map(entry => {
            const Icon = entry.item.is_file ? File : Folder
            const pending = restore.isPending && restore.variables.id === entry.id
            return (
              <li key={entry.id} className="flex items-center gap-3 p-3 hover:bg-muted/40">
                <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary sm:flex">
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="break-all font-medium"><bdi>{entry.item.name}</bdi></p>
                  <p className="mt-1 break-all text-xs text-muted-foreground">
                    {t('originalLocation')} · <bdi>{entry.workingDir || t('rootFolder')}</bdi>
                  </p>
                  <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                    {entry.deletedAt != null && <span>{t('deletedAt')} · {dates.format(entry.deletedAt * 1000)}</span>}
                    {entry.item.sizeBytes != null && <span>{formatBytes(entry.item.sizeBytes, locale)}</span>}
                  </div>
                </div>
                {canRestore && controller.can('restore', entry.workingDir) && (
                  <Button type="button" variant="outline" size="sm" disabled={restore.isPending || list.isFetching}
                    aria-label={t('restore') + ' ' + entry.item.name} onClick={() => restore.mutate(entry)}>
                    <Undo2 size={16} />{t(pending ? 'loading' : 'restore')}
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
