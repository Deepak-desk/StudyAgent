import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { hashPassword, generateToken } from '@/lib/auth';

export async function POST(request: Request) {
    try {
        const { email, name, password } = await request.json();

        if (!email || !name || !password) {
            return NextResponse.json({ error: 'Email, name, and password are required' }, { status: 400 });
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return NextResponse.json({ error: 'Email already registered' }, { status: 409 });
        }

        const passwordHash = await hashPassword(password);
        const user = await prisma.user.create({
            data: { email, name, passwordHash },
        });

        const token = generateToken({ userId: user.id, email: user.email });

        const response = NextResponse.json({ user: { id: user.id, email: user.email, name: user.name }, token }, { status: 201 });
        response.cookies.set('auth-token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 7,
        });

        return response;
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Signup failed';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
