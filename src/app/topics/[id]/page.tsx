'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText, Sparkles, CreditCard, HelpCircle } from 'lucide-react';

interface TopicData {
    id: string;
    title: string;
    content: string;
    course: { id: string; title: string; color: string };
    notes: Array<{ id: string; title: string; content: string; createdAt: string }>;
    flashcards: Array<{ id: string; question: string; answer: string }>;
    quizzes: Array<{ id: string; title: string; _count: { questions: number; attempts: number }; createdAt: string }>;
}

export default function TopicDetailPage() {
    const params = useParams();
    const topicId = params.id as string;
    const [topic, setTopic] = useState<TopicData | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState('');
    const [toast, setToast] = useState<{ message: string; type: string } | null>(null);
    const [activeTab, setActiveTab] = useState('notes');

    const fetchTopic = useCallback(() => {
        fetch(`/api/topics/${topicId}`).then((r) => r.json()).then(setTopic).finally(() => setLoading(false));
    }, [topicId]);

    useEffect(() => { fetchTopic(); }, [fetchTopic]);

    const showToast = (message: string, type: string = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const handleGenerate = async (type: string) => {
        setGenerating(type);
        try {
            const res = await fetch(`/api/agents/${type}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topicId }),
            });
            const data = await res.json();
            if (data.error) { showToast(data.error, 'error'); return; }
            showToast(`${type} generated successfully!`);
            fetchTopic();
            setActiveTab(type);
        } catch {
            showToast(`Failed to generate ${type}`, 'error');
        } finally {
            setGenerating('');
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading...</p></div>;
    if (!topic) return <div className="loading-container"><p>Topic not found</p></div>;

    return (
        <>
            <div className="page-header" style={{ borderLeft: `4px solid ${topic.course.color}` }}>
                <Link href={`/courses/${topic.course.id}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 13, marginBottom: 8 }}>
                    <ArrowLeft size={14} /> {topic.course.title}
                </Link>
                <h1 className="page-title"><FileText size={24} style={{ display: 'inline', marginRight: 8 }} />{topic.title}</h1>
                <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    <button className="btn btn-sm btn-primary" onClick={() => handleGenerate('notes')} disabled={!!generating || !topic.content}>
                        {generating === 'notes' ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</> : <><Sparkles size={14} /> Generate Notes</>}
                    </button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleGenerate('flashcards')} disabled={!!generating || !topic.content}>
                        {generating === 'flashcards' ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</> : <><CreditCard size={14} /> Generate Flashcards</>}
                    </button>
                    <button className="btn btn-sm btn-secondary" onClick={() => handleGenerate('quiz')} disabled={!!generating || !topic.content}>
                        {generating === 'quiz' ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</> : <><HelpCircle size={14} /> Generate Quiz</>}
                    </button>
                </div>
            </div>
            <div className="page-content">
                {/* Tabs */}
                <div style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid var(--border)', paddingBottom: 4 }}>
                    {['notes', 'flashcards', 'quizzes', 'content'].map((tab) => (
                        <button key={tab} onClick={() => setActiveTab(tab)}
                            style={{ padding: '8px 16px', borderRadius: '8px 8px 0 0', border: 'none', background: activeTab === tab ? 'var(--accent)' : 'transparent', color: activeTab === tab ? '#fff' : 'var(--text-secondary)', fontWeight: 600, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', textTransform: 'capitalize' }}>
                            {tab} {tab === 'notes' ? `(${topic.notes.length})` : tab === 'flashcards' ? `(${topic.flashcards.length})` : tab === 'quizzes' ? `(${topic.quizzes.length})` : ''}
                        </button>
                    ))}
                </div>

                {activeTab === 'notes' && (
                    topic.notes.length === 0 ? (
                        <div className="empty-state"><p>No notes yet. Click "Generate Notes" above!</p></div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                            {topic.notes.map((note) => (
                                <div key={note.id} className="card-flat markdown-content">
                                    <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>{note.title}</h3>
                                    <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7 }}>{note.content}</div>
                                    <div style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>Generated {new Date(note.createdAt).toLocaleString()}</div>
                                </div>
                            ))}
                        </div>
                    )
                )}

                {activeTab === 'flashcards' && (
                    topic.flashcards.length === 0 ? (
                        <div className="empty-state"><p>No flashcards yet. Click "Generate Flashcards" above!</p></div>
                    ) : (
                        <div className="grid-2">
                            {topic.flashcards.map((fc) => (
                                <div key={fc.id} className="card-flat">
                                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Question</div>
                                    <div style={{ fontWeight: 600, marginBottom: 12 }}>{fc.question}</div>
                                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--success)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Answer</div>
                                    <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{fc.answer}</div>
                                </div>
                            ))}
                        </div>
                    )
                )}

                {activeTab === 'quizzes' && (
                    topic.quizzes.length === 0 ? (
                        <div className="empty-state"><p>No quizzes yet. Click "Generate Quiz" above!</p></div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                            {topic.quizzes.map((quiz) => (
                                <div key={quiz.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <div>
                                        <h4 style={{ fontWeight: 700 }}>{quiz.title}</h4>
                                        <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{quiz._count.questions} questions · {quiz._count.attempts} attempts</p>
                                    </div>
                                    <Link href={`/quizzes/${quiz.id}`} className="btn btn-sm btn-primary">Take Quiz</Link>
                                </div>
                            ))}
                        </div>
                    )
                )}

                {activeTab === 'content' && (
                    <div className="card-flat">
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Source Content</h3>
                        <div style={{ whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                            {topic.content || 'No content available'}
                        </div>
                    </div>
                )}
            </div>
            {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
        </>
    );
}
