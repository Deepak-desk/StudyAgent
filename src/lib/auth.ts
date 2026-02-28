import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { prisma } from './db';

const JWT_SECRET = process.env.JWT_SECRET || 'study-agent-secret-key-change-in-production';

export interface JWTPayload {
    userId: string;
    email: string;
}

export async function hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
}

export function generateToken(payload: JWTPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): JWTPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as JWTPayload;
    } catch {
        return null;
    }
}

export async function getCurrentUser(request: Request) {
    const authHeader = request.headers.get('authorization');
    const cookieHeader = request.headers.get('cookie');

    let token: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
        token = authHeader.substring(7);
    } else if (cookieHeader) {
        const cookies = cookieHeader.split(';').map((c) => c.trim());
        const authCookie = cookies.find((c) => c.startsWith('auth-token='));
        if (authCookie) {
            token = authCookie.split('=')[1];
        }
    }

    if (!token) return null;

    const payload = verifyToken(token);
    if (!payload) return null;

    const user = await prisma.user.findUnique({
        where: { id: payload.userId },
        select: { id: true, email: true, name: true },
    });

    return user;
}

// Helper that returns a default user for demo/local usage
export async function getOrCreateDemoUser() {
    let user = await prisma.user.findUnique({ where: { email: 'demo@studyagent.local' } });
    if (!user) {
        user = await prisma.user.create({
            data: {
                email: 'demo@studyagent.local',
                name: 'Student',
                passwordHash: await hashPassword('demo'),
            },
        });
    }
    return user;
}

// Get user from request, fallback to demo user for local usage
export async function getUserFromRequest(request: Request) {
    const user = await getCurrentUser(request);
    if (user) return user;
    return getOrCreateDemoUser();
}
