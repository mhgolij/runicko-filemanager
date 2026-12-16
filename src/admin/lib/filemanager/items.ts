import type { FileManagerItem } from './types.js'

export function isFolder(item: FileManagerItem): boolean {
  return !item.is_file
}

export function resolveMediaUrl(
  url: string | null | undefined,
  cacheBust?: number | null,
): string {
  const path = url?.trim() ?? ''
  if (!path || !cacheBust || /^[a-z][a-z0-9+.-]*:|^\/\//i.test(path)) return path

  const hashIndex = path.indexOf('#')
  const base = hashIndex < 0 ? path : path.slice(0, hashIndex)
  const hash = hashIndex < 0 ? '' : path.slice(hashIndex)
  const separator = base.includes('?') ? '&' : '?'
  return `${base}${separator}t=${cacheBust}${hash}`
}

export function getParentDirectory(workingDir: string): string {
  const parts = workingDir.split('/').filter(Boolean)
  parts.pop()
  return `/${parts.join('/')}`
}

export function getBreadcrumbs(workingDir: string): { label: string; path: string }[] {
  const parts = workingDir.split('/').filter(Boolean)
  const crumbs: { label: string; path: string }[] = []
  let acc = ''
  for (const part of parts) {
    acc += `/${part}`
    crumbs.push({ label: part, path: acc })
  }
  return crumbs
}
