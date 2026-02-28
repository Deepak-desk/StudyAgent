import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const quiz = await prisma.quiz.findUnique({
        where: { id },
        include: {
            questions: true,
            attempts: { include: { answers: true }, orderBy: { completedAt: 'desc' } },
            topic: { select: { title: true } },
        },
    });
    if (!quiz) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(quiz);
}
