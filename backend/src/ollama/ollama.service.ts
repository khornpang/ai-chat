import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  OllamaChatChunk,
  OllamaChatMessage,
  OllamaTagsResponse,
} from './ollama.types';

@Injectable()
export class OllamaService {
  private readonly baseUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.baseUrl =
      this.configService.get<string>('OLLAMA_BASE_URL') ||
      'http://localhost:11434';
  }

  async *chatStream(
    model: string,
    messages: OllamaChatMessage[],
  ): AsyncGenerator<OllamaChatChunk> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Ollama error: ${response.status} - ${error}`);
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.trim()) {
          const chunk: OllamaChatChunk = JSON.parse(line);
          yield chunk;
          if (chunk.done) return;
        }
      }
    }
  }

  async generateTitle(userMessage: string, model: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: 'user',
            content: `Generate a very short title (4-6 words max) for a conversation that starts with this message. Reply with ONLY the title, no quotes, no explanation:\n\n"${userMessage}"`,
          },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      return 'New Conversation';
    }

    const data = await response.json();
    return data.message?.content?.trim() || 'New Conversation';
  }

  async listModels(): Promise<OllamaTagsResponse> {
    const response = await fetch(`${this.baseUrl}/api/tags`);
    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.status}`);
    }
    return response.json();
  }
}
