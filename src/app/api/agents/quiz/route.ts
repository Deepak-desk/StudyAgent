import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { generateQuiz } from '@/lib/agents/quiz-agent';

export async function POST(request: Request) {
    try {
        const user = await getUserFromRequest(request);
        const { topicId } = await request.json();

        if (!topicId) return NextResponse.json({ error: 'topicId required' }, { status: 400 });

        const topic = await prisma.topic.findUnique({ where: { id: topicId } });
        if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        if (!topic.content) return NextResponse.json({ error: 'Topic has no content' }, { status: 400 });

        const questionsData = await generateQuiz(topic.title, topic.content);

        const quiz = await prisma.quiz.create({
            data: {
                title: `Quiz: ${topic.title}`,
                topicId: topic.id,
                userId: user.id,
                questions: {
                    create: questionsData.map((q) => ({
                        questionText: q.questionText,
                        questionType: q.questionType,
                        options: JSON.stringify(q.options),
                        correctAnswer: q.correctAnswer,
                    })),
                },
            },
            include: { questions: true },
        });

        return NextResponse.json(quiz, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to generate quiz';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
