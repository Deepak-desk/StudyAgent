import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    const where = courseId ? { courseId } : {};
    const topics = await prisma.topic.findMany({
        where,
        include: {
            _count: { select: { notes: true, flashcards: true, quizzes: true } },
            course: { select: { title: true, color: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(topics);
}

export async function POST(request: Request) {
    const user = await getUserFromRequest(request);
    const body = await request.json();
    const { title, content, courseId } = body;

    if (!title || !courseId) {
        return NextResponse.json({ error: 'Title and courseId are required' }, { status: 400 });
    }

    const topic = await prisma.topic.create({
        data: { title, content: content || '', courseId },
    });

    return NextResponse.json(topic, { status: 201 });
}
