"use client"

import * as ResizablePrimitive from "react-resizable-panels"

import { cn } from "@/lib/utils"

function ResizablePanelGroup({
  className,
  ...props
}: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn(
        "flex h-full w-full aria-[orientation=vertical]:flex-col",
        className
      )}
      {...props}
    />
  )
}

function ResizablePanel({ ...props }: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  withHandle?: boolean
}) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "resize-handle group/handle relative flex items-center justify-center",
        "focus-visible:ring-ring focus-visible:ring-1 focus-visible:outline-hidden",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="pointer-events-none z-10 flex flex-col items-center gap-0.75 opacity-0 transition-opacity duration-200 group-hover/handle:opacity-100">
          <span className="h-0.75 w-0.75 rounded-full bg-muted-foreground/40 transition-colors duration-200 group-hover/handle:bg-primary/70" />
          <span className="h-0.75 w-0.75 rounded-full bg-muted-foreground/40 transition-colors duration-200 group-hover/handle:bg-primary/70" />
          <span className="h-0.75 w-0.75 rounded-full bg-muted-foreground/40 transition-colors duration-200 group-hover/handle:bg-primary/70" />
        </div>
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
