import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getUserFromRequest } from '@/lib/auth';
import { generateNotes } from '@/lib/agents/notes-agent';

export async function POST(request: Request) {
    try {
        const user = await getUserFromRequest(request);
        const { topicId } = await request.json();

        if (!topicId) return NextResponse.json({ error: 'topicId required' }, { status: 400 });

        const topic = await prisma.topic.findUnique({ where: { id: topicId } });
        if (!topic) return NextResponse.json({ error: 'Topic not found' }, { status: 404 });
        if (!topic.content) return NextResponse.json({ error: 'Topic has no content to summarize' }, { status: 400 });

        const notesContent = await generateNotes(topic.title, topic.content);

        const note = await prisma.note.create({
            data: {
                title: `Notes: ${topic.title}`,
                content: notesContent,
                topicId: topic.id,
                userId: user.id,
            },
        });

        return NextResponse.json(note, { status: 201 });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to generate notes';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
