import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET() {
    const reports = await prisma.weeklyReport.findMany({ orderBy: { weekStart: 'desc' } });
    return NextResponse.json(reports);
}

export async function POST(request: Request) {
    try {
        const user = await getUserFromRequest(request);
        const now = new Date();
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay());
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        weekEnd.setHours(23, 59, 59, 999);

        // Aggregate data
        const quizAttempts = await prisma.quizAttempt.findMany({
            where: { completedAt: { gte: weekStart, lte: weekEnd } },
        });
        const quizzesTaken = quizAttempts.length;
        const avgQuizScore = quizzesTaken > 0
            ? quizAttempts.reduce((sum, a) => sum + (a.totalMarks > 0 ? (a.score / a.totalMarks) * 100 : 0), 0) / quizzesTaken
            : 0;

        const flashcardsReviewed = await prisma.flashcardReview.count({
            where: { reviewedAt: { gte: weekStart, lte: weekEnd } },
        });

        const tasksCompleted = await prisma.task.count({
            where: { status: 'done', updatedAt: { gte: weekStart, lte: weekEnd } },
        });

        const studyItems = await prisma.studyPlanItem.findMany({
            where: { date: { gte: weekStart, lte: weekEnd }, completed: true },
        });
        const totalStudyHours = studyItems.reduce((sum, item) => sum + item.duration, 0);

        const summary = `Week of ${weekStart.toLocaleDateString()}: ${quizzesTaken} quizzes taken (avg ${avgQuizScore.toFixed(1)}%), ${flashcardsReviewed} flashcards reviewed, ${tasksCompleted} tasks completed, ${totalStudyHours.toFixed(1)} study hours logged.`;

        const report = await prisma.weeklyReport.create({
            data: {
                userId: user.id,
                weekStart,
                weekEnd,
                summary,
                quizzesTaken,
                avgQuizScore: Math.round(avgQuizScore * 10) / 10,
                flashcardsReviewed,
                tasksCompleted,
                totalStudyHours: Math.round(totalStudyHours * 10) / 10,
            },
        });

        return NextResponse.json(report, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to generate report';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
