import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

// List all chats
export async function GET() {
    try {
        const chats = await prisma.chat.findMany({
            include: {
                messages: { take: 1, orderBy: { createdAt: 'desc' } },
                _count: { select: { messages: true } },
            },
            orderBy: { updatedAt: 'desc' },
        });
        return NextResponse.json(chats);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch chats';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

// Create a new chat
export async function POST(request: Request) {
    try {
        const user = await getUserFromRequest(request);
        const body = await request.json().catch(() => ({}));
        const title = body.title || 'New Chat';

        const chat = await prisma.chat.create({
            data: { title, userId: user.id },
            include: { messages: true },
        });

        return NextResponse.json(chat, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to create chat';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
