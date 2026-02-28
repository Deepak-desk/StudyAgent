import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    const quizzes = await prisma.quiz.findMany({
        include: {
            topic: { select: { title: true } },
            _count: { select: { questions: true, attempts: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(quizzes);
}
