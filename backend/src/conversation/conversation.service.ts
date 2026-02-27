import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UpdateConversationDto } from './dto/update-conversation.dto';

@Injectable()
export class ConversationService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateConversationDto) {
    return this.prisma.conversation.create({
      data: {
        title: dto.title,
        model: dto.model,
      },
    });
  }

  async findAll() {
    return this.prisma.conversation.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { content: true, createdAt: true },
        },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.conversation.findUnique({
      where: { id },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });
  }

  async update(id: string, dto: UpdateConversationDto) {
    return this.prisma.conversation.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.conversation.delete({
      where: { id },
    });
  }
}
