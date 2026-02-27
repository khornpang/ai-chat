import { API_URL } from "./constants";
import type { Conversation, OllamaModel } from "@/types";

async function fetchApi<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  return res.json();
}

export const api = {
  conversations: {
    list: () => fetchApi<Conversation[]>("/api/conversations"),
    get: (id: string) => fetchApi<Conversation>(`/api/conversations/${id}`),
    create: (data?: { title?: string; model?: string }) =>
      fetchApi<Conversation>("/api/conversations", {
        method: "POST",
        body: JSON.stringify(data || {}),
      }),
    update: (id: string, data: { title?: string; model?: string }) =>
      fetchApi<Conversation>(`/api/conversations/${id}`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      fetchApi<Conversation>(`/api/conversations/${id}`, {
        method: "DELETE",
      }),
  },
  models: {
    list: () =>
      fetchApi<{ models: OllamaModel[] }>("/api/models").then(
        (res) => res.models
      ),
  },
};
