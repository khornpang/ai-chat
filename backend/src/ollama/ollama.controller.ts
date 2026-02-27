import { Controller, Get } from '@nestjs/common';
import { OllamaService } from './ollama.service';

@Controller('api/models')
export class OllamaController {
  constructor(private readonly ollamaService: OllamaService) {}

  @Get()
  async listModels() {
    return this.ollamaService.listModels();
  }
}
