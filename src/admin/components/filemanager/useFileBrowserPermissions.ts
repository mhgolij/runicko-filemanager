import { useEffect, useLayoutEffect, useRef } from 'react'
import type {
  FileManagerOperation,
  FileManagerPermissionContext,
  FileManagerPermissions,
} from '../../../config/permissions.js'

const useCommitEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export function useFileBrowserPermissions(
  policies: FileManagerPermissions | undefined,
  context: FileManagerPermissionContext,
) {
  const evaluate = (operation: FileManagerOperation, workingDir = context.workingDir) => {
    const rule = policies?.[operation]
    return typeof rule === 'function' ? rule({ ...context, workingDir }) : rule ?? true
  }

  const current = useRef(evaluate)
  useCommitEffect(() => {
    current.current = evaluate
  })

  const can = (operation: FileManagerOperation, workingDir?: string) =>
    current.current(operation, workingDir)

  return { allowed: evaluate, can }
}
