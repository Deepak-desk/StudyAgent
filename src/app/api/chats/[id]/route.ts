import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Get chat with messages
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const chat = await prisma.chat.findUnique({
            where: { id },
            include: { messages: { orderBy: { createdAt: 'asc' } } },
        });
        if (!chat) return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
        return NextResponse.json(chat);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch chat';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

// Delete a chat
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await prisma.chat.delete({ where: { id } });
        return NextResponse.json({ success: true });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to delete chat';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
