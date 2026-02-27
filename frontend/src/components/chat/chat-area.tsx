"use client";

import { useEffect } from "react";
import { MessageBubble } from "./message-bubble";
import { ChatInput } from "./chat-input";
import { EmptyState } from "./empty-state";
import { useScrollAnchor } from "@/hooks/use-scroll-anchor";
import type { Message } from "@/types";
import { ThinkingBubble } from "./thinking-bubble";

interface ChatAreaProps {
  messages: Message[];
  streamingContent: string;
  isStreaming: boolean;
  onSend: (content: string, files?: File[]) => void;
  onStop: () => void;
}

export function ChatArea({
  messages,
  streamingContent,
  isStreaming,
  onSend,
  onStop,
}: ChatAreaProps) {
  const { scrollRef, scrollToBottom } = useScrollAnchor();

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingContent, isStreaming, scrollToBottom]);

  const hasMessages = messages.length > 0 || streamingContent || isStreaming;

  return (
    <div className="relative flex flex-1 flex-col h-full">
      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth">
        {hasMessages ? (
          <div className="mx-auto max-w-4xl px-6 py-6 space-y-2">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                role={message.role}
                content={message.content}
              />
            ))}
            {isStreaming && !streamingContent && <ThinkingBubble />}
            {isStreaming && streamingContent && (
              <MessageBubble
                role="assistant"
                content={streamingContent}
                isStreaming
              />
            )}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>

      <ChatInput onSend={onSend} onStop={onStop} isStreaming={isStreaming} />
    </div>
  );
}
