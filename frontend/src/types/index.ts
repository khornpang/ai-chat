export interface Conversation {
  id: string;
  title: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  messages?: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  model?: string;
  createdAt: string;
}

export interface OllamaModel {
  name: string;
  model: string;
  modified_at: string;
  size: number;
}

export interface StreamEvent {
  type: "token" | "done" | "error";
  content?: string;
  messageId?: string;
  message?: string;
}
