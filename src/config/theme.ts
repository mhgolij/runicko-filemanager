import type { CSSProperties } from 'react'

const colorVariables = {
  background: '--rfm-background',
  foreground: '--rfm-foreground',
  border: '--rfm-border',
  primary: '--rfm-primary',
  primaryForeground: '--rfm-primary-foreground',
  muted: '--rfm-muted',
  mutedForeground: '--rfm-muted-foreground',
  destructive: '--rfm-destructive',
  destructiveForeground: '--rfm-destructive-foreground',
  overlay: '--rfm-overlay',
  primarySoft: '--rfm-primary-soft',
  primaryBorder: '--rfm-primary-border',
  successSoft: '--rfm-success-soft',
  successBorder: '--rfm-success-border',
  destructiveSoft: '--rfm-destructive-soft',
  destructiveBorder: '--rfm-destructive-border',
  infoSoft: '--rfm-info-soft',
  infoBorder: '--rfm-info-border',
  warningSoft: '--rfm-warning-soft',
  warningBorder: '--rfm-warning-border',
} as const

export interface FileManagerTheme {
  appearance?: 'light' | 'dark'
  fontFamily?: CSSProperties['fontFamily']
  colors?: Partial<Record<keyof typeof colorVariables, string>>
}

export function createThemeProps({ appearance, colors, fontFamily }: FileManagerTheme = {}) {
  const style: CSSProperties & Record<string, string> = {}
  if (fontFamily !== undefined) style.fontFamily = fontFamily
  for (const name of Object.keys(colorVariables) as (keyof typeof colorVariables)[]) {
    const value = colors?.[name]
    if (value !== undefined) style[colorVariables[name]] = value
  }
  return { 'data-rfm-theme': appearance ?? 'light', style }
}
