import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { generateFlashcards } from '@/lib/agents/flashcard-agent';

export async function POST(request: Request) {
    try {
        const user = await getUserFromRequest(request);
        const { topicId } = await request.json();

        if (!topicId) return NextResponse.json({ error: 'topicId required' }, { status: 400 });

        const topic = await prisma.topic.findUnique({ where: { id: topicId } });
        if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        if (!topic.content) return NextResponse.json({ error: 'Topic has no content' }, { status: 400 });

        const flashcardsData = await generateFlashcards(topic.title, topic.content);

        const flashcards = await Promise.all(
            flashcardsData.map((fc) =>
                prisma.flashcard.create({
                    data: {
                        question: fc.question,
                        answer: fc.answer,
                        topicId: topic.id,
                        userId: user.id,
                    },
                })
            )
        );

        return NextResponse.json(flashcards, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to generate flashcards';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
