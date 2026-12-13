export type AdminContextMenuItem = {
  id: string
  label: string
  icon?: string
  quick?: boolean
  danger?: boolean
  disabled?: boolean
  separatorBefore?: boolean
  onSelect: () => void
}

export type AdminContextMenuState = {
  x: number
  y: number
  items: AdminContextMenuItem[]
} | null

export function openAdminContextMenu(
  event: { preventDefault: () => void; clientX: number; clientY: number },
  items: AdminContextMenuItem[],
  setMenu: (menu: AdminContextMenuState) => void,
): void {
  event.preventDefault()
  if (items.length === 0) return
  setMenu({ x: event.clientX, y: event.clientY, items })
}
