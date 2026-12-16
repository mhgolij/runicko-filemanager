import { useFileManagerConfig } from '../../../provider.js'
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type TouchEvent as ReactTouchEvent,
} from 'react'
import { isFolder, resolveMediaUrl } from '../../lib/filemanager/items.js'
import type { FileManagerItem } from '../../lib/filemanager/types.js'
import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

function formatTime(time: number | null, locale: string): string {
  if (!time) return '—'
  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(time * 1000))
}

const LONG_PRESS_MS = 480
const LONG_PRESS_MOVE_PX = 12

type ItemPressHandlers = {
  onContextMenu: (event: ReactMouseEvent) => void
  onTouchStart: (event: ReactTouchEvent) => void
  onTouchMove: (event: ReactTouchEvent) => void
  onTouchEnd: () => void
  onTouchCancel: () => void
  consumeSuppressClick: () => boolean
}

function useItemPressHandlers(onContextMenu: (event: ReactMouseEvent) => void): ItemPressHandlers {
  const timerRef = useRef<number | null>(null)
  const originRef = useRef<{ x: number; y: number } | null>(null)
  const suppressClickRef = useRef(false)

  const clearTimer = useCallback(() => {
    if (timerRef.current != null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const resetPress = useCallback(() => {
    clearTimer()
    originRef.current = null
  }, [clearTimer])

  useEffect(() => () => resetPress(), [resetPress])

  return {
    onContextMenu,
    onTouchStart: (event) => {
      if (event.touches.length !== 1) return
      const touch = event.touches[0]!
      clearTimer()
      originRef.current = { x: touch.clientX, y: touch.clientY }
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        const point = originRef.current
        originRef.current = null
        if (!point) return
        suppressClickRef.current = true
        onContextMenu({
          preventDefault: () => undefined,
          clientX: point.x,
          clientY: point.y,
        } as ReactMouseEvent)
      }, LONG_PRESS_MS)
    },
    onTouchMove: (event) => {
      if (!originRef.current || event.touches.length !== 1) return
      const touch = event.touches[0]!
      const dx = Math.abs(touch.clientX - originRef.current.x)
      const dy = Math.abs(touch.clientY - originRef.current.y)
      if (dx > LONG_PRESS_MOVE_PX || dy > LONG_PRESS_MOVE_PX) resetPress()
    },
    onTouchEnd: () => resetPress(),
    onTouchCancel: () => resetPress(),
    consumeSuppressClick: () => {
      if (!suppressClickRef.current) return false
      suppressClickRef.current = false
      return true
    },
  }
}

export function FileCard({
  item,
  selected,
  selectionMode,
  showPreview,
  onToggle,
  onOpen,
  onContextMenu,
}: {
  item: FileManagerItem
  selected: boolean
  selectionMode: boolean
  showPreview: boolean
  onToggle?: () => void
  onOpen: (clickCount: number) => void
  onContextMenu: (event: ReactMouseEvent) => void
}) {
  const { locale, t } = useFileManagerConfig()
  const folder = isFolder(item)
  const [broken, setBroken] = useState(false)
  const previewSrc = resolveMediaUrl(item.thumb_url || item.url, item.time)
  const fullSrc = resolveMediaUrl(item.url, item.time)
  const press = useItemPressHandlers(onContextMenu)

  const activate = (event: ReactMouseEvent) => {
    if (press.consumeSuppressClick()) return
    if (event.metaKey || event.ctrlKey) {
      event.preventDefault()
      onToggle?.()
      return
    }
    onOpen(event.detail)
  }

  return (
    <div
      data-file-manager-item=""
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border bg-background transition-colors select-none',
        selected
          ? 'border-primary ring-2 ring-primary/20'
          : 'border-border hover:border-primary/40',
      )}
      onContextMenu={press.onContextMenu}
      onTouchStart={press.onTouchStart}
      onTouchMove={press.onTouchMove}
      onTouchEnd={press.onTouchEnd}
      onTouchCancel={press.onTouchCancel}
    >
      <button
        type="button"
        className="[container-type:inline-size] relative aspect-square w-full overflow-hidden bg-muted/40"
        onClick={activate}
      >
        {folder ? (
          <div className="flex size-full items-center justify-center">
            <FileManagerIcon icon="folder" className="text-[24cqw] text-amber-500" />
          </div>
        ) : showPreview && item.is_image && !broken ? (
          <img
            src={previewSrc}
            alt=""
            className="pointer-events-none size-full object-cover"
            draggable={false}
            onError={(event) => {
              const img = event.currentTarget
              if (fullSrc && img.src !== fullSrc && !img.dataset.fallback) {
                img.dataset.fallback = '1'
                img.src = fullSrc
                return
              }
              setBroken(true)
            }}
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
            <FileManagerIcon icon="document" className="text-[20cqw]" />
            <span className="text-[0.65rem] uppercase" dir="ltr">
              {item.name.split('.').pop()}
            </span>
          </div>
        )}
        {selectionMode || selected ? (
          <span
            className={cn(
              'absolute start-2 top-2 flex size-6 items-center justify-center rounded-md border shadow-sm',
              selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-background/90 text-transparent',
            )}
          >
            <FileManagerIcon icon="check" className="text-sm" />
          </span>
        ) : null}
      </button>
      <div className="flex items-center gap-2 p-2">
        {onToggle && (
          <button
            type="button"
            className={cn(
              'flex size-5 shrink-0 items-center justify-center rounded border text-[0.65rem]',
              selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-transparent hover:border-primary/50',
              selectionMode ? 'opacity-100' : 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100',
            )}
            aria-label={selected ? t('deselect') : t('multiSelect')}
            title={t('longPressHint')}
            onClick={(event) => {
              event.stopPropagation()
              onToggle?.()
            }}
          >
            <FileManagerIcon icon="check" className="text-xs" />
          </button>
        )}
        <button type="button" className="min-w-0 flex-1 text-start" onClick={activate}>
          <div className="truncate text-xs font-medium" dir="ltr" title={item.name}>
            {item.name}
          </div>
          <div className="text-[0.65rem] text-muted-foreground">{formatTime(item.time, locale)}</div>
        </button>
      </div>
    </div>
  )
}

export function FileRow({
  item,
  selected,
  selectionMode,
  showPreview,
  onToggle,
  onOpen,
  onContextMenu,
}: {
  item: FileManagerItem
  selected: boolean
  selectionMode: boolean
  showPreview: boolean
  onToggle?: () => void
  onOpen: (clickCount: number) => void
  onContextMenu: (event: ReactMouseEvent) => void
}) {
  const { locale, t } = useFileManagerConfig()
  const folder = isFolder(item)
  const press = useItemPressHandlers(onContextMenu)

  return (
    <tr
      data-file-manager-item=""
      className={cn('border-b border-border/60 select-none', selected && 'bg-primary/5')}
      onContextMenu={press.onContextMenu}
      onTouchStart={press.onTouchStart}
      onTouchMove={press.onTouchMove}
      onTouchEnd={press.onTouchEnd}
      onTouchCancel={press.onTouchCancel}
      onClick={(event) => {
        if (press.consumeSuppressClick()) return
        if (event.metaKey || event.ctrlKey) {
          onToggle?.()
          return
        }
        onOpen(event.detail)
      }}
    >
      <td className="px-2 py-2">
        {onToggle && (
          <button
            type="button"
            className={cn(
              'flex size-5 items-center justify-center rounded border',
              selected
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border text-transparent',
              !selectionMode && !selected && 'opacity-70 sm:opacity-40',
            )}
            aria-label={selected ? t('deselect') : t('select')}
            onClick={(event) => {
              event.stopPropagation()
              onToggle?.()
            }}
          >
            <FileManagerIcon icon="check" className="text-xs" />
          </button>
        )}
      </td>
      <td className="px-2 py-2">
        <div className="inline-flex items-center gap-2 font-medium">
          {folder ? (
            <FileManagerIcon icon="folder" className="text-amber-500" />
          ) : showPreview && item.is_image ? (
            <img
              src={resolveMediaUrl(item.thumb_url || item.url, item.time)}
              alt=""
              className="pointer-events-none size-[1em] shrink-0 rounded object-cover"
              draggable={false}
              onError={(event) => {
                const img = event.currentTarget
                if (item.url && img.src !== resolveMediaUrl(item.url, item.time)) {
                  img.src = resolveMediaUrl(item.url, item.time)
                  return
                }
                img.style.display = 'none'
              }}
            />
          ) : (
            <FileManagerIcon icon="document" />
          )}
          <span className="max-w-[16rem] truncate text-sm" dir="ltr">
            {item.name}
          </span>
        </div>
      </td>
      <td className="px-2 py-2 text-xs text-muted-foreground">{formatTime(item.time, locale)}</td>
    </tr>
  )
}
