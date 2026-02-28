import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function POST(request: Request) {
    try {
        const { quizId, answers } = await request.json();

        if (!quizId || !answers) {
            return NextResponse.json({ error: 'quizId and answers required' }, { status: 400 });
        }

        const quiz = await prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: true },
        });

        if (!quiz) return NextResponse.json({ error: 'Quiz not found' }, { status: 404 });

        let score = 0;
        const totalMarks = quiz.questions.length;

        const answerResults = quiz.questions.map((q) => {
            const userAnswer = answers[q.id] || '';
            const isCorrect = userAnswer.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim();
            if (isCorrect) score++;
            return { questionId: q.id, answer: userAnswer, isCorrect };
        });

        const attempt = await prisma.quizAttempt.create({
            data: {
                quizId,
                score,
                totalMarks,
                answers: {
                    create: answerResults,
                },
            },
            include: { answers: { include: { question: true } } },
        });

        return NextResponse.json(attempt, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to submit quiz';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
