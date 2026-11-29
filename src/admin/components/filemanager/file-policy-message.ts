import type { FilePolicyViolation } from '../../../config/file-policy.js'
import { formatBytes } from '../../../config/format-bytes.js'
import type { Translate } from '../../../config/messages.js'

export function filePolicyMessage(violation: FilePolicyViolation, { t, locale }: { t: Translate; locale: string }): string {
  switch (violation.key) {
    case 'tooManyFiles':
      return t(violation.key, { count: violation.count })
    case 'fileTooLarge':
      return t(violation.key, { name: violation.name, size: formatBytes(violation.maxBytes, locale) })
    default:
      return t(violation.key, { name: violation.name })
  }
}
