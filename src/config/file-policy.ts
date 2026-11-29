export interface FileManagerFilePolicy {
  accept?: string
  maxFileBytes?: number
  maxFiles?: number
  allowZipExtraction?: boolean
  maxZipBytes?: number
}

function acceptTokens(accept?: string): string[] {
  return accept?.toLowerCase().split(',').map((token) => token.trim()).filter(Boolean) ?? []
}

function matchesFileAccept(tokens: readonly string[], name: string, mimeType?: string, isImage?: boolean): boolean {
  if (!tokens.length) return true

  const filename = name.toLowerCase()
  const mime = mimeType?.toLowerCase()
  return tokens.some((token) => {
    if (token.startsWith('.')) return filename.endsWith(token)
    if (token === 'image/*' && isImage) return true
    if (token.endsWith('/*')) return mime?.startsWith(token.slice(0, -1)) ?? false
    return token === mime
  })
}

interface FileMetadata {
  name: string
  mimeType?: string | null
  sizeBytes?: number | null
  isImage?: boolean
}

export type FilePolicyViolation =
  | { key: 'tooManyFiles'; count: number }
  | { key: 'disallowedFileType' | 'fileSizeUnknown'; name: string }
  | { key: 'fileTooLarge'; name: string; maxBytes: number }

export function checkFilePolicy(
  files: readonly FileMetadata[],
  policy: FileManagerFilePolicy,
  imagesOnly = false,
): FilePolicyViolation | undefined {
  if (policy.maxFiles !== undefined && files.length > policy.maxFiles) {
    return { key: 'tooManyFiles', count: policy.maxFiles }
  }

  const tokens = acceptTokens(policy.accept)
  for (const { name, mimeType, sizeBytes, isImage } of files) {
    const mime = mimeType ?? undefined
    if ((imagesOnly && !matchesFileAccept(['image/*'], name, mime, isImage)) ||
      !matchesFileAccept(tokens, name, mime, isImage)) {
      return { key: 'disallowedFileType', name }
    }

    if (policy.maxFileBytes !== undefined) {
      if (sizeBytes == null || !Number.isFinite(sizeBytes) || sizeBytes < 0) {
        return { key: 'fileSizeUnknown', name }
      }
      if (sizeBytes > policy.maxFileBytes) {
        return { key: 'fileTooLarge', name, maxBytes: policy.maxFileBytes }
      }
    }
  }
}
