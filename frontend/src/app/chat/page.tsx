"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChatArea } from "@/components/chat/chat-area";
import { useChatStream } from "@/hooks/use-chat-stream";
import { useChatContext } from "./chat-context";
import { api } from "@/lib/api-client";

export default function NewChatPage() {
  const router = useRouter();
  const { selectedModel, onRefreshConversations } = useChatContext();
  const { sendMessage, stopStreaming, isStreaming, streamingContent } =
    useChatStream();
  const [sending, setSending] = useState(false);

  const handleSend = async (content: string, files?: File[]) => {
    if (sending) return;
    setSending(true);

    try {
      // Create a new conversation first
      const conversation = await api.conversations.create({
        model: selectedModel,
      });

      // Navigate to the new conversation
      router.push(`/chat/${conversation.id}`);

      // Start streaming
      await sendMessage(conversation.id, content, selectedModel, files);

      // Refresh sidebar to show new conversation with auto-generated title
      await onRefreshConversations();
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  return (
    <ChatArea
      messages={[]}
      streamingContent={streamingContent}
      isStreaming={isStreaming}
      onSend={handleSend}
      onStop={stopStreaming}
    />
  );
}
