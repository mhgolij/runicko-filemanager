import {
  ArrowRight, ArrowUpDown, Check, Cloud, CloudUpload, Copy, Download, Eye, FileText,
  FileUp, Folder, Info, LayoutGrid, Link, List, LogOut, Pencil, Plus, RefreshCw,
  Scissors, Search, SquareCheck, Trash2, X,
} from 'lucide-react'
import { cn } from '../lib/utils.js'

const icons = new Map([
  ['arrow-right', ArrowRight],
  ['arrows-circle', RefreshCw],
  ['category', LayoutGrid],
  ['check', Check],
  ['check-square', SquareCheck],
  ['cloud', Cloud],
  ['cloud-add', CloudUpload],
  ['copy', Copy],
  ['cross', X],
  ['document', FileText],
  ['download', Download],
  ['exit-right-corner', LogOut],
  ['eye', Eye],
  ['file-up', FileUp],
  ['folder', Folder],
  ['information-2', Info],
  ['link', Link],
  ['magnifier', Search],
  ['pencil', Pencil],
  ['plus', Plus],
  ['row-horizontal', List],
  ['scissors', Scissors],
  ['sort', ArrowUpDown],
  ['trash', Trash2],
])

export function FileManagerIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = icons.get(icon) ?? Info
  return <Icon aria-hidden="true" size="1em" className={cn('shrink-0', className)} />
}
