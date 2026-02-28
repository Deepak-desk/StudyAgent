import { NextResponse } from 'next/server';
import { extractText } from 'unpdf';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const mammoth = require('mammoth');

async function extractPdfText(buffer: Buffer): Promise<string> {
    const result = await extractText(new Uint8Array(buffer));
    // unpdf may return text as string or array of strings (per page)
    const text = Array.isArray(result.text) ? result.text.join('\n') : String(result.text);
    return text || '';
}

async function extractDocxText(buffer: Buffer): Promise<string> {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
}

async function extractPptxText(buffer: Buffer): Promise<string> {
    try {
        const PptxParser = require('pptx-parser');
        const parser = new PptxParser();
        const slides = await parser.execute(buffer);
        return slides.map((slide: { content: string[] }, i: number) =>
            `--- Slide ${i + 1} ---\n${slide.content.join('\n')}`
        ).join('\n\n');
    } catch {
        throw new Error('Failed to parse PPTX file.');
    }
}

function extractPlainText(buffer: Buffer): string {
    return buffer.toString('utf-8');
}

const SUPPORTED_TYPES: Record<string, { extract: (buf: Buffer) => Promise<string> | string; label: string }> = {
    'application/pdf': { extract: extractPdfText, label: 'PDF' },
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': { extract: extractDocxText, label: 'DOCX' },
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': { extract: extractPptxText, label: 'PPTX' },
    'text/plain': { extract: extractPlainText, label: 'TXT' },
    'text/markdown': { extract: extractPlainText, label: 'Markdown' },
    'text/csv': { extract: extractPlainText, label: 'CSV' },
    'text/html': { extract: extractPlainText, label: 'HTML' },
    'application/json': { extract: extractPlainText, label: 'JSON' },
    'application/xml': { extract: extractPlainText, label: 'XML' },
    'text/xml': { extract: extractPlainText, label: 'XML' },
};

function getExtractor(file: File) {
    if (SUPPORTED_TYPES[file.type]) return SUPPORTED_TYPES[file.type];

    const ext = file.name.split('.').pop()?.toLowerCase();
    const extMap: Record<string, string> = {
        'pdf': 'application/pdf',
        'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'txt': 'text/plain', 'md': 'text/markdown', 'csv': 'text/csv',
        'html': 'text/html', 'htm': 'text/html',
        'json': 'application/json', 'xml': 'application/xml',
        'log': 'text/plain', 'py': 'text/plain', 'js': 'text/plain',
        'ts': 'text/plain', 'java': 'text/plain', 'c': 'text/plain',
        'cpp': 'text/plain', 'rs': 'text/plain', 'go': 'text/plain', 'rb': 'text/plain',
    };

    if (ext && extMap[ext]) return SUPPORTED_TYPES[extMap[ext]];
    return null;
}

export async function POST(request: Request) {
    try {
        const formData = await request.formData();
        const file = formData.get('file') as File;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const extractor = getExtractor(file);
        if (!extractor) {
            return NextResponse.json(
                { error: 'Unsupported file type. Supported: PDF, DOCX, PPTX, TXT, MD, CSV, HTML, JSON, XML' },
                { status: 400 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const text = await extractor.extract(buffer);

        if (!text || !text.trim()) {
            return NextResponse.json({ error: 'No text content could be extracted from the file' }, { status: 400 });
        }

        return NextResponse.json({
            text: text.trim(),
            fileName: file.name,
            fileType: extractor.label,
            characters: text.trim().length,
        });
    } catch (error) {
        const message = error instanceof Error ? error.message : 'Failed to parse file';
        console.error('File parse error:', error);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
