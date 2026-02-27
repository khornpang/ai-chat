"use client";

import { createContext, useContext } from "react";
import { DEFAULT_MODEL } from "@/lib/constants";

export interface ChatContextValue {
  selectedModel: string;
  onRefreshConversations: () => Promise<void>;
}

export const ChatContext = createContext<ChatContextValue>({
  selectedModel: DEFAULT_MODEL,
  onRefreshConversations: async () => {},
});

export function useChatContext() {
  return useContext(ChatContext);
}
