import * as path from 'path';
import { Logger } from '@nestjs/common';

const logger = new Logger('FileExtractor');

const TEXT_EXTENSIONS = new Set([
  '.txt', '.md', '.csv', '.json', '.xml', '.yaml', '.yml', '.toml',
  '.html', '.htm', '.css', '.scss', '.less',
  '.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs',
  '.py', '.rb', '.java', '.go', '.rs', '.c', '.cpp', '.h', '.hpp',
  '.sh', '.bash', '.zsh', '.fish',
  '.sql', '.graphql', '.gql',
  '.env', '.ini', '.cfg', '.conf',
  '.log', '.svelte', '.vue', '.php', '.swift', '.kt',
]);

/** Strip null bytes and other characters that PostgreSQL text columns reject */
function sanitizeText(text: string): string {
  // Remove null bytes (\x00) — PostgreSQL cannot store these in text/varchar
  return text.replace(/\0/g, '');
}

export async function extractFileText(
  file: Express.Multer.File,
): Promise<string> {
  const ext = path.extname(file.originalname).toLowerCase();

  if (ext === '.pdf') {
    return sanitizeText(await extractPdfText(file.buffer));
  }

  if (TEXT_EXTENSIONS.has(ext) || file.mimetype.startsWith('text/')) {
    return sanitizeText(file.buffer.toString('utf-8'));
  }

  // For unknown types, try to read as text
  try {
    const text = file.buffer.toString('utf-8');
    // If it contains too many non-printable chars, it's likely binary
    const nonPrintable = text
      .split('')
      .filter((c) => {
        const code = c.charCodeAt(0);
        return code < 32 && code !== 9 && code !== 10 && code !== 13;
      }).length;
    if (nonPrintable / text.length > 0.1) {
      return `[Binary file: ${file.originalname} (${file.mimetype}, ${formatSize(file.size)})]`;
    }
    return sanitizeText(text);
  } catch {
    return `[Unsupported file: ${file.originalname} (${file.mimetype})]`;
  }
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  // Step 1: Try pdf-parse for text-based PDFs
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse');
  const data = await pdfParse(buffer);

  if (data.text && data.text.trim().length > 50) {
    logger.log(`PDF text extracted: ${data.numpages} pages, ${data.text.length} chars`);
    return data.text;
  }

  // Step 2: Scanned/image PDF — use OCR via pdf-to-img + tesseract.js
  logger.log(
    `PDF has little/no text (${data.text?.trim().length || 0} chars, ${data.numpages} pages). Attempting OCR...`,
  );

  try {
    return await ocrPdfPages(buffer);
  } catch (err) {
    logger.warn(`OCR failed: ${err}`);
    return data.text?.trim() ||
      `[PDF contains no extractable text (${data.numpages} pages). OCR also failed.]`;
  }
}

async function ocrPdfPages(buffer: Buffer): Promise<string> {
  // Dynamic imports for ESM-only modules
  const { pdf } = await import('pdf-to-img');
  const tesseractModule = await import('tesseract.js');
  const Tesseract = tesseractModule.default || tesseractModule;

  const pages: string[] = [];
  let pageNum = 0;

  // pdf-to-img converts each page to a PNG buffer
  const document = await pdf(buffer, { scale: 2 });
  for await (const pageImage of document) {
    pageNum++;
    logger.log(`OCR processing page ${pageNum}...`);

    const { data } = await Tesseract.recognize(pageImage, 'eng');
    if (data.text?.trim()) {
      pages.push(`[Page ${pageNum}]\n${data.text.trim()}`);
    }
  }

  if (pages.length === 0) {
    return `[PDF has ${pageNum} pages but OCR could not extract any text.]`;
  }

  logger.log(`OCR complete: extracted text from ${pages.length}/${pageNum} pages`);
  return pages.join('\n\n');
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}
