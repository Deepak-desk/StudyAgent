import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET() {
    const courses = await prisma.course.findMany({
        include: { _count: { select: { topics: true } } },
        orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(courses);
}

export async function POST(request: Request) {
    const user = await getUserFromRequest(request);
    const body = await request.json();
    const { title, description, color } = body;

    if (!title) {
        return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const course = await prisma.course.create({
        data: { title, description: description || '', color: color || '#6366f1', userId: user.id },
    });

    return NextResponse.json(course, { status: 201 });
}
