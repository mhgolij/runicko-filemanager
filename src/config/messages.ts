import german from '../locales/de.json'
import english from '../locales/en.json'
import persian from '../locales/fa.json'
import portuguese from '../locales/pt.json'
import turkish from '../locales/tr.json'
import chinese from '../locales/zh.json'

const en = { ...english }
export type FileManagerMessages = typeof en

export const fa: FileManagerMessages = persian

type MessageKey = keyof FileManagerMessages
type MessageValues = Record<string, string | number>
export type Translate = (key: MessageKey, values?: MessageValues) => string

const catalogs = new Map<string, FileManagerMessages>([
  ['de', german],
  ['en', en],
  ['fa', fa],
  ['pt', portuguese],
  ['tr', turkish],
  ['zh', chinese],
])

export function createTranslator(language: string, locale: string, messages?: Partial<FileManagerMessages>): Translate {
  const catalog = catalogs.get(language)
  const number = new Intl.NumberFormat(locale)

  return (key, values) =>
    (messages?.[key] ?? catalog?.[key] ?? en[key]).replace(/\{(\w+)\}/g, (token, name: string) => {
      const value = values?.[name]
      return typeof value === 'number' ? number.format(value) : value ?? token
    })
}
