"use client";

import { Bot, Code, FileText, Lightbulb, MessageCircle } from "lucide-react";

const suggestions = [
  { icon: Code, label: "Write code", prompt: "Help me write a function that..." },
  { icon: FileText, label: "Summarize", prompt: "Summarize the following text..." },
  { icon: Lightbulb, label: "Brainstorm", prompt: "Give me ideas for..." },
  { icon: MessageCircle, label: "Explain", prompt: "Explain how..." },
];

export function EmptyState() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 px-4">
      <div className="relative">
        <div className="absolute -inset-3 rounded-full bg-linear-to-br from-primary/20 via-primary/10 to-transparent blur-md" />
        <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
          <Bot className="h-10 w-10 text-primary" />
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-2xl font-semibold tracking-tight">How can I help you today?</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Choose a suggestion below or type your own message.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-md">
        {suggestions.map((s) => (
          <button
            key={s.label}
            type="button"
            className="flex items-center gap-3 rounded-xl border border-border/50 bg-card px-4 py-3 text-left text-sm shadow-sm transition-all hover:bg-accent hover:shadow-md hover:border-primary/20 cursor-pointer"
          >
            <s.icon className="h-4 w-4 shrink-0 text-primary/70" />
            <div>
              <div className="font-medium">{s.label}</div>
              <div className="text-xs text-muted-foreground truncate">{s.prompt}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
