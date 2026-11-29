import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../../../lib/utils.js'
import { preventOverlayDismiss } from '../../lib/prevent-overlay-dismiss.js'
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '../../../components/ui/sheet.js'

export const ADMIN_SHEET_CONTENT_CLASS = 'w-full gap-0 overflow-hidden p-0 sm:max-w-lg'

type AdminSheetContentProps = ComponentProps<typeof SheetContent>

export function AdminSheetContent({
  className,
  onEscapeKeyDown,
  onInteractOutside,
  onPointerDownOutside,
  close = true,
  ...props
}: AdminSheetContentProps) {
  return (
    <SheetContent
      {...props}
      close={close}
      className={className}
      onEscapeKeyDown={(event) => preventOverlayDismiss(event, onEscapeKeyDown)}
      onPointerDownOutside={(event) => preventOverlayDismiss(event, onPointerDownOutside)}
      onInteractOutside={(event) => preventOverlayDismiss(event, onInteractOutside)}
    />
  )
}

type AdminSheetProps = {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children: ReactNode
} & Omit<AdminSheetContentProps, 'children'>

export function AdminSheet({
  open,
  onOpenChange,
  children,
  side = 'right',
  className,
  ...contentProps
}: AdminSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <AdminSheetContent
        side={side}
        className={cn(ADMIN_SHEET_CONTENT_CLASS, className)}
        {...contentProps}
      >
        {children}
      </AdminSheetContent>
    </Sheet>
  )
}

interface AdminSheetHeaderProps {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  className?: string
  descriptionClassName?: string
  children?: ReactNode
}

export function AdminSheetHeader({
  title,
  description,
  icon,
  className,
  descriptionClassName,
  children,
}: AdminSheetHeaderProps) {
  const copy = (
    <>
      <SheetTitle>{title}</SheetTitle>
      {description ? (
        <SheetDescription className={descriptionClassName}>{description}</SheetDescription>
      ) : null}
    </>
  )

  return (
    <SheetHeader className={cn('shrink-0 border-b border-border px-6 py-5', className)}>
      {icon ? (
        <div className="flex items-center gap-1.5 pe-8 text-start">
          {icon}
          <div className="flex min-w-0 flex-col gap-1">{copy}</div>
        </div>
      ) : (
        copy
      )}
      {children}
    </SheetHeader>
  )
}

export function AdminSheetBody({ className, ...props }: ComponentProps<typeof SheetBody>) {
  return (
    <SheetBody
      className={cn(
        'flex min-h-0 flex-1 flex-col gap-5 overflow-x-hidden overflow-y-auto px-6 py-5',
        className,
      )}
      {...props}
    />
  )
}

export function AdminSheetFooter({ className, ...props }: ComponentProps<typeof SheetFooter>) {
  return (
    <SheetFooter
      className={cn(
        'relative z-10 shrink-0 justify-end gap-2 border-t border-border bg-background px-6 py-4 sm:space-x-0',
        className,
      )}
      {...props}
    />
  )
}
