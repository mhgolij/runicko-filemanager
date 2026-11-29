export function safeFileUrl(url: string): string | undefined {
  try {
    const resolved = new URL(url, document.baseURI)
    if (['http:', 'https:', 'blob:'].includes(resolved.protocol)) return resolved.href
  } catch {
    return undefined
  }
}
