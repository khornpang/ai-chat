"use client";

import { useRef, useState } from "react";
import TextareaAutosize from "react-textarea-autosize";
import { ArrowUp, Square, Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ChatInputProps {
  onSend: (content: string, files?: File[]) => void;
  onStop: () => void;
  isStreaming: boolean;
  disabled?: boolean;
}

export function ChatInput({
  onSend,
  onStop,
  isStreaming,
  disabled,
}: ChatInputProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);

  const handleSend = () => {
    const content = textareaRef.current?.value.trim();
    if ((!content && attachedFiles.length === 0) || isStreaming) return;
    onSend(content || "", attachedFiles.length > 0 ? attachedFiles : undefined);
    if (textareaRef.current) {
      textareaRef.current.value = "";
      textareaRef.current.style.height = "auto";
    }
    setAttachedFiles([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      setAttachedFiles((prev) => [...prev, ...files]);
    }
    // Reset input so the same file can be selected again
    e.target.value = "";
  };

  const removeFile = (index: number) => {
    setAttachedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes}B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
  };

  return (
    <div className="bg-background/90 backdrop-blur-md px-6 pb-6 pt-3">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-2xl border border-border/50 bg-background shadow-lg focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary/30 transition-all duration-200">
          {/* Attached files preview */}
          {attachedFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 px-3 pt-3">
              {attachedFiles.map((file, index) => (
                <div
                  key={`${file.name}-${index}`}
                  className="flex items-center gap-1.5 rounded-lg bg-muted px-2.5 py-1.5 text-xs"
                >
                  <Paperclip className="h-3 w-3 shrink-0 text-primary/60" />
                  <span className="max-w-[150px] truncate">{file.name}</span>
                  <span className="text-muted-foreground">
                    ({formatFileSize(file.size)})
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    className="ml-0.5 rounded-full p-0.5 hover:bg-background cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 p-2">
            {/* File attach button */}
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-9 w-9 shrink-0 rounded-xl"
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled || isStreaming}
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileSelect}
              accept=".txt,.md,.csv,.json,.xml,.yaml,.yml,.toml,.html,.css,.scss,.js,.jsx,.ts,.tsx,.py,.rb,.java,.go,.rs,.c,.cpp,.h,.hpp,.sh,.sql,.graphql,.env,.ini,.cfg,.conf,.log,.svelte,.vue,.php,.swift,.kt,.pdf"
            />

            <TextareaAutosize
              ref={textareaRef}
              placeholder="Message..."
              className="flex-1 resize-none bg-transparent px-3 py-2 text-sm focus:outline-none placeholder:text-muted-foreground"
              maxRows={6}
              onKeyDown={handleKeyDown}
              disabled={disabled}
            />
            {isStreaming ? (
              <Button
                size="icon"
                variant="destructive"
                className="h-9 w-9 shrink-0 rounded-xl"
                onClick={onStop}
              >
                <Square className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                size="icon"
                className="h-9 w-9 shrink-0 rounded-xl"
                onClick={handleSend}
                disabled={disabled}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}
