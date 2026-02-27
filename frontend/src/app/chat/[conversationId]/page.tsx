"use client";

import { useEffect, useState, use } from "react";
import { ChatArea } from "@/components/chat/chat-area";
import { useChatStream } from "@/hooks/use-chat-stream";
import { useChatContext } from "../chat-context";
import { api } from "@/lib/api-client";
import type { Message } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";

export default function ConversationPage({
  params,
}: {
  params: Promise<{ conversationId: string }>;
}) {
  const { conversationId } = use(params);
  const { selectedModel, onRefreshConversations } = useChatContext();
  const { sendMessage, stopStreaming, isStreaming, streamingContent } =
    useChatStream();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.conversations
      .get(conversationId)
      .then((conv) => {
        setMessages(conv.messages || []);
      })
      .catch((err) => console.error("Failed to load conversation:", err))
      .finally(() => setLoading(false));
  }, [conversationId]);

  const handleSend = async (content: string, files?: File[]) => {
    // Build display content (show file names in UI)
    const displayContent = files?.length
      ? `${files.map((f) => `📎 ${f.name}`).join("\n")}\n\n${content}`
      : content;

    // Optimistically add user message to UI
    const tempMessage: Message = {
      id: `temp-${Date.now()}`,
      conversationId,
      role: "user",
      content: displayContent,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempMessage]);

    try {
      const response = await sendMessage(
        conversationId,
        content,
        selectedModel,
        files,
      );

      // After streaming completes, add assistant message and refresh
      if (response) {
        const assistantMessage: Message = {
          id: `assistant-${Date.now()}`,
          conversationId,
          role: "assistant",
          content: response,
          model: selectedModel,
          createdAt: new Date().toISOString(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      }

      // Refresh conversations to update title/order
      await onRefreshConversations();
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8">
        <Skeleton className="h-12 w-full max-w-md" />
        <Skeleton className="h-12 w-full max-w-lg" />
        <Skeleton className="h-12 w-full max-w-sm" />
      </div>
    );
  }

  return (
    <ChatArea
      messages={messages}
      streamingContent={streamingContent}
      isStreaming={isStreaming}
      onSend={handleSend}
      onStop={stopStreaming}
    />
  );
}
