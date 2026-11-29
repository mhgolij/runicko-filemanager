const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'petabyte']

export function formatBytes(bytes: number, locale: string): string {
  let unitIndex = 0
  while (bytes >= 1000 && unitIndex < units.length - 1) {
    bytes /= 1000
    unitIndex++
  }
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: units[unitIndex],
    maximumFractionDigits: 2,
  }).format(bytes)
}
