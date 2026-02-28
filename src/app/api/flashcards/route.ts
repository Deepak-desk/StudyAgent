import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    const now = new Date();
    const flashcards = await prisma.flashcard.findMany({
        where: { nextReview: { lte: now } },
        include: { topic: { select: { title: true } } },
        orderBy: { nextReview: 'asc' },
        take: 20,
    });
    return NextResponse.json(flashcards);
}
