import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
    // Dashboard stats endpoint
    const now = new Date();

    const [coursesCount, topicsCount, flashcardsDue, tasksCount, recentQuizzes, upcomingTasks] = await Promise.all([
        prisma.course.count(),
        prisma.topic.count(),
        prisma.flashcard.count({ where: { nextReview: { lte: now } } }),
        prisma.task.count({ where: { status: { not: 'done' } } }),
        prisma.quizAttempt.findMany({
            take: 5,
            orderBy: { completedAt: 'desc' },
            include: { quiz: { select: { title: true } } },
        }),
        prisma.task.findMany({
            where: { status: { not: 'done' } },
            take: 5,
            orderBy: { dueDate: 'asc' },
        }),
    ]);

    return NextResponse.json({
        stats: {
            courses: coursesCount,
            topics: topicsCount,
            flashcardsDue,
            pendingTasks: tasksCount,
        },
        recentQuizzes,
        upcomingTasks,
    });
}
