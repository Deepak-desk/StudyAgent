import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { flashcardId, rating } = await request.json();

        if (!flashcardId || rating === undefined) {
            return NextResponse.json({ error: 'flashcardId and rating required' }, { status: 400 });
        }

        // Record the review
        await prisma.flashcardReview.create({
            data: { flashcardId, rating },
        });

        // Update spaced repetition schedule
        const flashcard = await prisma.flashcard.findUnique({ where: { id: flashcardId } });
        if (!flashcard) return NextResponse.json({ error: 'Flashcard not found' }, { status: 404 });

        let newInterval = flashcard.interval;
        let newDifficulty = flashcard.difficulty;

        if (rating >= 4) {
            // Easy: increase interval significantly
            newInterval = Math.min(flashcard.interval * 2.5, 30);
            newDifficulty = Math.max(flashcard.difficulty - 1, 0);
        } else if (rating >= 3) {
            // Good: increase interval
            newInterval = Math.min(flashcard.interval * 1.5, 20);
        } else if (rating >= 2) {
            // Hard: small increase
            newInterval = Math.max(flashcard.interval, 1);
            newDifficulty = Math.min(flashcard.difficulty + 1, 5);
        } else {
            // Again: reset interval
            newInterval = 1;
            newDifficulty = Math.min(flashcard.difficulty + 2, 5);
        }

        const nextReview = new Date();
        nextReview.setDate(nextReview.getDate() + Math.ceil(newInterval));

        const updated = await prisma.flashcard.update({
            where: { id: flashcardId },
            data: {
                interval: Math.round(newInterval),
                difficulty: newDifficulty,
                nextReview,
            },
        });

        return NextResponse.json(updated);
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to review flashcard';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
