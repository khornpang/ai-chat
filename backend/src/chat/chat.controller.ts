import {
  Controller,
  Post,
  Param,
  Body,
  Res,
  Header,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { ChatService } from './chat.service';
import { IsString, IsOptional } from 'class-validator';

class SendMessageDto {
  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  model?: string;
}

@Controller('api/chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post(':conversationId/stream')
  @Header('Content-Type', 'text/event-stream')
  @Header('Cache-Control', 'no-cache')
  @Header('Connection', 'keep-alive')
  @UseInterceptors(
    FilesInterceptor('files', 10, {
      limits: { fileSize: 20 * 1024 * 1024 }, // 20MB per file
    }),
  )
  async streamChat(
    @Param('conversationId') conversationId: string,
    @Body() body: SendMessageDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Res() res: Response,
  ) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    await this.chatService.streamChat(
      conversationId,
      body.content,
      body.model || 'llama3.1',
      res,
      files || [],
    );
  }
}
