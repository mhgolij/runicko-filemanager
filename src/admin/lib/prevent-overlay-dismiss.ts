type DismissEvent = { preventDefault: () => void }

export function preventOverlayDismiss<E extends DismissEvent>(event: E, next?: (event: E) => void) {
  event.preventDefault()
  next?.(event)
}
