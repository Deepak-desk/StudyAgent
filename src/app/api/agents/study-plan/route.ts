import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { generateStudyPlan } from '@/lib/agents/study-plan-agent';

export async function POST(request: Request) {
    try {
        const user = await getUserFromRequest(request);
        const { title, courseId, startDate, endDate, hoursPerDay } = await request.json();

        if (!startDate || !endDate) {
            return NextResponse.json({ error: 'startDate and endDate are required' }, { status: 400 });
        }

        const where = courseId ? { courseId } : {};
        const topics = await prisma.topic.findMany({
            where,
            select: { id: true, title: true },
        });

        if (topics.length === 0) {
            return NextResponse.json({ error: 'No topics found to create a study plan' }, { status: 400 });
        }

        const items = await generateStudyPlan(topics, startDate, endDate, hoursPerDay || 2);

        const studyPlan = await prisma.studyPlan.create({
            data: {
                title: title || 'Study Plan',
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                hoursPerDay: hoursPerDay || 2,
                userId: user.id,
                items: {
                    create: items.map((item) => ({
                        title: item.title,
                        description: item.description || '',
                        date: new Date(item.date),
                        duration: item.duration,
                    })),
                },
            },
            include: { items: { orderBy: { date: 'asc' } } },
        });

        return NextResponse.json(studyPlan, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to generate study plan';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function GET() {
    const plans = await prisma.studyPlan.findMany({
        include: { items: { orderBy: { date: 'asc' } } },
        orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(plans);
}
