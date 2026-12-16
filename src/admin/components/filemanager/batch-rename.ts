import type { FileManagerItem } from '../../lib/filemanager/types.js'

type Target = Pick<FileManagerItem, 'name' | 'is_file'>

export function splitName({ name, is_file }: Target) {
  const dot = is_file ? name.lastIndexOf('.') : -1
  return dot > 0 && dot < name.length - 1
    ? { base: name.slice(0, dot), extension: name.slice(dot) }
    : { base: name, extension: '' }
}

export function planRename(targets: Target[], base: string, existing: string[]) {
  const occupied = new Set(existing.map(name => name.toLowerCase()))
  let index = 1
  return targets.map(item => {
    const { extension } = splitName(item)
    let newName: string
    do {
      newName = base + ' (' + index++ + ')' + extension
    } while (newName !== item.name && occupied.has(newName.toLowerCase()))
    return { file: item.name, newName }
  })
}
