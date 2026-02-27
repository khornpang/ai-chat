"use client";

import { Bot } from "lucide-react";

export function ThinkingBubble() {
  return (
    <div className="flex gap-3 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/15">
        <Bot className="h-4.5 w-4.5" />
      </div>

      <div className="flex items-center gap-2 pt-1">
        <span className="text-sm text-muted-foreground">Thinking</span>
        <div className="flex items-center gap-1">
          <span
            className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce"
            style={{ animationDelay: "0ms", animationDuration: "1.2s" }}
          />
          <span
            className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce"
            style={{ animationDelay: "200ms", animationDuration: "1.2s" }}
          />
          <span
            className="inline-block w-1.5 h-1.5 rounded-full bg-primary/50 animate-bounce"
            style={{ animationDelay: "400ms", animationDuration: "1.2s" }}
          />
        </div>
      </div>
    </div>
  );
}
