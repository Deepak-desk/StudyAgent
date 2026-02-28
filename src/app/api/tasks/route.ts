import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';

export async function GET() {
    const tasks = await prisma.task.findMany({ orderBy: { createdAt: 'desc' } });
    return NextResponse.json(tasks);
}

export async function POST(request: Request) {
    const user = await getUserFromRequest(request);
    const body = await request.json();
    const { title, description, priority, dueDate, status } = body;

    if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 });

    const task = await prisma.task.create({
        data: {
            title,
            description: description || '',
            priority: priority || 'medium',
            status: status || 'todo',
            dueDate: dueDate ? new Date(dueDate) : null,
            userId: user.id,
        },
    });

    return NextResponse.json(task, { status: 201 });
}
