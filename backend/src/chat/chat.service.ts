import { Injectable, Logger } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { OllamaService } from '../ollama/ollama.service';
import { extractFileText } from './file-extractor';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly ollamaService: OllamaService,
  ) {}

  async streamChat(
    conversationId: string,
    content: string,
    model: string,
    res: Response,
    files: Express.Multer.File[] = [],
  ) {
    // Extract text from attached files
    let fileContext = '';
    if (files.length > 0) {
      const fileTexts = await Promise.all(
        files.map(async (file) => {
          try {
            const text = await extractFileText(file);
            return `--- File: ${file.originalname} ---\n${text}\n--- End of ${file.originalname} ---`;
          } catch (err) {
            this.logger.warn(
              `Failed to extract text from ${file.originalname}: ${err}`,
            );
            return `[Failed to read file: ${file.originalname}]`;
          }
        }),
      );
      fileContext = fileTexts.join('\n\n');
    }

    // Save user message (store file context together so history is preserved)
    const storedContent = fileContext
      ? `${fileContext}\n\n${content}`
      : content;

    await this.prisma.message.create({
      data: {
        conversationId,
        role: 'user',
        content: storedContent,
      },
    });

    // Update conversation model if changed
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { model, updatedAt: new Date() },
    });

    // Load conversation history
    const history = await this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      select: { role: true, content: true },
    });

    // Prepend a system message to guide the model when files are attached
    const messages = fileContext
      ? [
          {
            role: 'system' as const,
            content:
              'The user has attached file(s) to this conversation. The file contents are included in the user message wrapped between "--- File: ... ---" and "--- End of ... ---" markers. Read and understand the file contents carefully, then answer the user\'s question about them. If the user asks for a summary, provide a clear and comprehensive summary.',
          },
          ...history,
        ]
      : [...history];

    let fullResponse = '';

    try {
      const stream = this.ollamaService.chatStream(model, messages);

      for await (const chunk of stream) {
        const token = chunk.message?.content || '';
        fullResponse += token;
        res.write(
          `data: ${JSON.stringify({ type: 'token', content: token })}\n\n`,
        );
      }

      // Save assistant message
      const saved = await this.prisma.message.create({
        data: {
          conversationId,
          role: 'assistant',
          content: fullResponse,
          model,
        },
      });

      // Auto-generate title after first exchange (2 messages = first user + first assistant)
      const messageCount = await this.prisma.message.count({
        where: { conversationId },
      });

      if (messageCount === 2) {
        this.generateTitle(conversationId, content, model).catch(() => {});
      }

      res.write(
        `data: ${JSON.stringify({ type: 'done', messageId: saved.id })}\n\n`,
      );
    } catch (error) {
      res.write(
        `data: ${JSON.stringify({ type: 'error', message: error instanceof Error ? error.message : 'Unknown error' })}\n\n`,
      );
    } finally {
      res.end();
    }
  }

  private async generateTitle(
    conversationId: string,
    userMessage: string,
    model: string,
  ) {
    const title = await this.ollamaService.generateTitle(userMessage, model);
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { title },
    });
  }
}
