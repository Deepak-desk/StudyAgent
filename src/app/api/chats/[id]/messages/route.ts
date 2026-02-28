import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { generateWithOllama, checkOllamaHealth } from '@/lib/ollama';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id: chatId } = await params;
        const { content } = await request.json();

        if (!content || !content.trim()) {
            return NextResponse.json({ error: 'Message content is required' }, { status: 400 });
        }

        // Find the chat
        const chat = await prisma.chat.findUnique({
            where: { id: chatId },
            include: { messages: { orderBy: { createdAt: 'asc' }, take: 20 } },
        });

        if (!chat) return NextResponse.json({ error: 'Chat not found' }, { status: 404 });

        // Save user message
        const userMessage = await prisma.chatMessage.create({
            data: { chatId, role: 'user', content: content.trim() },
        });

        // Auto-update chat title from first message
        if (chat.messages.length === 0) {
            const titleText = content.trim().substring(0, 50) + (content.trim().length > 50 ? '...' : '');
            await prisma.chat.update({ where: { id: chatId }, data: { title: titleText } });
        }

        // Check Ollama health
        const isOllamaUp = await checkOllamaHealth();

        let assistantContent: string;

        if (isOllamaUp) {
            // Build conversation context
            const history = chat.messages
                .map((m) => `${m.role === 'user' ? 'Human' : 'Assistant'}: ${m.content}`)
                .join('\n\n');

            const prompt = history
                ? `${history}\n\nHuman: ${content.trim()}\n\nAssistant:`
                : `Human: ${content.trim()}\n\nAssistant:`;

            assistantContent = await generateWithOllama(prompt, {
                system: `You are StudyAgent AI, a helpful study companion chatbot. You assist students with:
- Explaining concepts and answering questions
- Providing study tips and strategies
- Helping with problem-solving
- Summarizing information
- Creating mnemonics and memory aids
- Motivating and encouraging students

Be concise, friendly, and educational. Use markdown formatting when helpful.`,
                temperature: 0.7,
            });
        } else {
            assistantContent = `I'm currently unable to connect to the AI backend (Ollama). Please make sure Ollama is running:

\`\`\`bash
ollama serve
\`\`\`

Then pull a model if you haven't:
\`\`\`bash
ollama pull mistral
\`\`\`

Once Ollama is running, I'll be able to help you with your studies! 🎓`;
        }

        // Save assistant message
        const assistantMessage = await prisma.chatMessage.create({
            data: { chatId, role: 'assistant', content: assistantContent },
        });

        // Update chat timestamp
        await prisma.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } });

        return NextResponse.json({
            userMessage,
            assistantMessage,
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to send message';
        console.error('Chat message error:', error);
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
