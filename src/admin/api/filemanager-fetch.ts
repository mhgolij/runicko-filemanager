export interface FileManagerFetchOptions {
  baseUrl?: string
  withCredentials?: string | boolean
  fetch?: typeof fetch
}

export function createFileManagerFetch(options?: string | FileManagerFetchOptions): typeof fetch {
  const settings = typeof options === 'string' ? { withCredentials: options } : options
  const value = settings?.withCredentials
  const normalized = typeof value === 'string' ? value.trim().toLowerCase() : value
  let credentials: RequestCredentials | undefined

  switch (normalized) {
    case undefined:
    case '':
      break
    case true:
    case 'true':
      credentials = 'include'
      break
    case false:
    case 'false':
      credentials = 'omit'
      break
    default:
      throw new TypeError('The file manager credentials setting must be true or false.')
  }

  const baseUrl = settings?.baseUrl?.trim()
  const fetcher = settings?.fetch ?? ((input, init) => globalThis.fetch(input, init))

  return (input, init) => {
    let target = input
    if (baseUrl && typeof input === 'string' && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(input)) {
      const base = new URL(baseUrl, globalThis.location?.href)
      if (base.protocol !== 'https:' && base.protocol !== 'http:') {
        throw new TypeError('The file manager base URL must use HTTP or HTTPS.')
      }
      if (!base.pathname.endsWith('/')) base.pathname += '/'
      target = new URL(input, base)
    }

    return fetcher(target, credentials ? { ...init, credentials } : init)
  }
}
