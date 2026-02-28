'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Brain, ArrowRight } from 'lucide-react';

export default function QuizzesPage() {
    const [quizzes, setQuizzes] = useState<Array<{
        id: string; title: string; createdAt: string;
        topic: { title: string };
        _count: { questions: number; attempts: number };
    }>>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/quizzes/list').then((r) => r.json()).then(setQuizzes).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading quizzes...</p></div>;

    return (
        <>
            <div className="page-header">
                <h1 className="page-title"><Brain size={28} style={{ display: 'inline', marginRight: 10 }} />Quizzes</h1>
                <p className="page-subtitle">Test your knowledge with AI-generated quizzes</p>
            </div>
            <div className="page-content">
                {quizzes.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🧠</div>
                        <h3 className="empty-state-title">No quizzes yet</h3>
                        <p className="empty-state-text">Generate quizzes from your topics to test your understanding.</p>
                        <Link href="/courses" className="btn btn-primary btn-lg">Go to Courses</Link>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {quizzes.map((quiz) => (
                            <div key={quiz.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>{quiz.title}</h3>
                                    <div style={{ display: 'flex', gap: 12, fontSize: 13, color: 'var(--text-muted)' }}>
                                        <span>{quiz._count.questions} questions</span>
                                        <span>•</span>
                                        <span>{quiz._count.attempts} attempts</span>
                                        <span>•</span>
                                        <span>{new Date(quiz.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <Link href={`/quizzes/${quiz.id}`} className="btn btn-primary btn-sm">
                                    Take Quiz <ArrowRight size={14} />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
