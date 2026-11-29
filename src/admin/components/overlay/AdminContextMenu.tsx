import { useFileManagerConfig } from '../../../provider.js'
import { type AdminContextMenuState } from './AdminContextMenu.shared.js'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { FileManagerIcon } from '../../../components/icons.js'
import { cn } from '../../../lib/utils.js'

type AdminContextMenuProps = {
  menu: AdminContextMenuState
  onClose: () => void
}

export function AdminContextMenu({ menu, onClose }: AdminContextMenuProps) {
  const { direction, language, themeProps } = useFileManagerConfig()
  const ref = useRef<HTMLDivElement>(null)
  const [coords, setCoords] = useState({ x: 0, y: 0 })

  useLayoutEffect(() => {
    if (!menu || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const pad = 8
    let x = menu.x
    let y = menu.y
    if (x + rect.width > window.innerWidth - pad)
      x = Math.max(pad, window.innerWidth - rect.width - pad)
    if (y + rect.height > window.innerHeight - pad)
      y = Math.max(pad, window.innerHeight - rect.height - pad)
    if (direction === 'rtl' && menu.x - rect.width > pad) {
      x = Math.min(menu.x - rect.width, window.innerWidth - rect.width - pad)
    }
    setCoords({ x, y })
  }, [menu])

  useEffect(() => {
    if (!menu) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    const onPointer = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null
      if (ref.current?.contains(target)) return
      onClose()
    }
    const onScroll = () => onClose()
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onPointer)
    window.addEventListener('touchstart', onPointer, { passive: true })
    window.addEventListener('scroll', onScroll, true)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onPointer)
      window.removeEventListener('touchstart', onPointer)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [direction, menu, onClose])

  if (!menu || typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={ref}
      {...themeProps} role="menu" dir={direction} lang={language}
      className={cn(
        'react-file-manager fixed z-[80] min-w-[12rem] overflow-hidden rounded-xl border border-border bg-background py-1 shadow-lg',
        'animate-in fade-in-0 zoom-in-95',
      )}
      style={{ left: coords.x, top: coords.y }}
    >
      {menu.items.map((item) => (
        <div key={item.id}>
          {item.separatorBefore ? <div className="my-1 border-t border-border" /> : null}
          <button
            type="button"
            role="menuitem"
            disabled={item.disabled}
            className={cn(
              'flex w-full items-center gap-2 px-3 py-2 text-start text-sm transition-colors',
              'hover:bg-muted disabled:pointer-events-none disabled:opacity-40',
              item.danger ? 'text-destructive hover:bg-destructive/10' : 'text-foreground',
            )}
            onClick={() => {
              if (item.disabled) return
              item.onSelect()
              onClose()
            }}
          >
            {item.icon ? (
              <FileManagerIcon icon={item.icon} className="text-base opacity-80" />
            ) : null}
            <span>{item.label}</span>
          </button>
        </div>
      ))}
    </div>,
    document.body,
  )
}

export function AdminContextMenuLabel({ children }: { children: ReactNode }) {
  return (
    <div className="px-3 py-1.5 text-[0.65rem] font-medium text-muted-foreground">{children}</div>
  )
}
