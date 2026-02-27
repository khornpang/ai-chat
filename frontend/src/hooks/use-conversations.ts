"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api-client";
import type { Conversation } from "@/types";

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const data = await api.conversations.list();
      setConversations(data);
    } catch (error) {
      console.error("Failed to fetch conversations:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createConversation = async (model?: string) => {
    const conversation = await api.conversations.create({ model });
    setConversations((prev) => [conversation, ...prev]);
    return conversation;
  };

  const updateConversation = async (
    id: string,
    data: { title?: string; model?: string }
  ) => {
    const updated = await api.conversations.update(id, data);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
    return updated;
  };

  const deleteConversation = async (id: string) => {
    await api.conversations.delete(id);
    setConversations((prev) => prev.filter((c) => c.id !== id));
  };

  return {
    conversations,
    loading,
    refresh,
    createConversation,
    updateConversation,
    deleteConversation,
  };
}
