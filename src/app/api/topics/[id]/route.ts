import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const topic = await prisma.topic.findUnique({
        where: { id },
        include: {
            course: { select: { title: true, color: true, id: true } },
            notes: { orderBy: { createdAt: 'desc' } },
            flashcards: { orderBy: { createdAt: 'desc' } },
            quizzes: { include: { _count: { select: { questions: true, attempts: true } } }, orderBy: { createdAt: 'desc' } },
        },
    });
    if (!topic) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(topic);
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const body = await request.json();
    const topic = await prisma.topic.update({
        where: { id },
        data: { title: body.title, content: body.content },
    });
    return NextResponse.json(topic);
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    await prisma.topic.delete({ where: { id } });
    return NextResponse.json({ success: true });
}
