'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle, XCircle, Trophy } from 'lucide-react';
import Link from 'next/link';

interface QuizQuestion {
    id: string;
    questionText: string;
    questionType: string;
    options: string;
    correctAnswer: string;
}

interface QuizData {
    id: string;
    title: string;
    topic: { title: string };
    questions: QuizQuestion[];
    attempts: Array<{ id: string; score: number; totalMarks: number; completedAt: string }>;
}

export default function QuizTakePage() {
    const params = useParams();
    const quizId = params.id as string;
    const [quiz, setQuiz] = useState<QuizData | null>(null);
    const [loading, setLoading] = useState(true);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [result, setResult] = useState<{
        score: number; totalMarks: number;
        answers: Array<{ questionId: string; answer: string; isCorrect: boolean; question: QuizQuestion }>;
    } | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const fetchQuiz = useCallback(() => {
        fetch(`/api/quizzes/${quizId}`).then((r) => r.json()).then(setQuiz).finally(() => setLoading(false));
    }, [quizId]);

    useEffect(() => { fetchQuiz(); }, [fetchQuiz]);

    const handleSubmit = async () => {
        setSubmitting(true);
        const res = await fetch('/api/quizzes/attempt', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ quizId, answers }),
        });
        const data = await res.json();
        setResult(data);
        setSubmitting(false);
    };

    const handleRetry = () => {
        setAnswers({});
        setResult(null);
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading quiz...</p></div>;
    if (!quiz) return <div className="loading-container"><p>Quiz not found</p></div>;

    const allAnswered = quiz.questions.every((q) => answers[q.id]);

    return (
        <>
            <div className="page-header">
                <Link href="/quizzes" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 13, marginBottom: 8 }}>
                    <ArrowLeft size={14} /> Back to Quizzes
                </Link>
                <h1 className="page-title">{quiz.title}</h1>
                <p className="page-subtitle">{quiz.questions.length} questions · Topic: {quiz.topic.title}</p>
            </div>
            <div className="page-content" style={{ maxWidth: 800 }}>
                {result ? (
                    /* Results */
                    <>
                        <div className="card-flat" style={{ textAlign: 'center', marginBottom: 32, padding: 40 }}>
                            <Trophy size={48} style={{ color: result.score / result.totalMarks >= 0.7 ? 'var(--success)' : 'var(--warning)', marginBottom: 16 }} />
                            <h2 style={{ fontSize: 32, fontWeight: 800 }}>{result.score}/{result.totalMarks}</h2>
                            <p style={{ color: 'var(--text-secondary)', marginTop: 8 }}>
                                Score: {Math.round((result.score / result.totalMarks) * 100)}%
                            </p>
                            <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
                                <button className="btn btn-primary" onClick={handleRetry}>Try Again</button>
                                <Link href="/quizzes" className="btn btn-secondary">Back to Quizzes</Link>
                            </div>
                        </div>
                        {/* Question Review */}
                        {result.answers.map((a, i) => {
                            const q = quiz.questions.find((q) => q.id === a.questionId)!;
                            return (
                                <div key={a.questionId} className="card-flat" style={{ marginBottom: 16, borderLeft: `4px solid ${a.isCorrect ? 'var(--success)' : 'var(--danger)'}` }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                        {a.isCorrect ? <CheckCircle size={18} style={{ color: 'var(--success)' }} /> : <XCircle size={18} style={{ color: 'var(--danger)' }} />}
                                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)' }}>Q{i + 1}</span>
                                    </div>
                                    <p style={{ fontWeight: 600, marginBottom: 8 }}>{q.questionText}</p>
                                    {a.answer && <p style={{ fontSize: 14 }}>Your answer: <span style={{ color: a.isCorrect ? 'var(--success)' : 'var(--danger)' }}>{a.answer}</span></p>}
                                    {!a.isCorrect && <p style={{ fontSize: 14, color: 'var(--success)', marginTop: 4 }}>Correct: {q.correctAnswer}</p>}
                                </div>
                            );
                        })}
                    </>
                ) : (
                    /* Quiz Taking */
                    <>
                        {quiz.questions.map((q, i) => {
                            const options = JSON.parse(q.options || '[]');
                            return (
                                <div key={q.id} className="card-flat" style={{ marginBottom: 20 }}>
                                    <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                                        <span className="badge badge-accent">Q{i + 1}</span>
                                        <span className="badge" style={{ background: q.questionType === 'mcq' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)', color: q.questionType === 'mcq' ? 'var(--info)' : 'var(--warning)' }}>
                                            {q.questionType === 'mcq' ? 'Multiple Choice' : 'Short Answer'}
                                        </span>
                                    </div>
                                    <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 16 }}>{q.questionText}</p>
                                    {q.questionType === 'mcq' && options.length > 0 ? (
                                        options.map((opt: string, idx: number) => (
                                            <button key={idx} className={`quiz-option ${answers[q.id] === opt ? 'selected' : ''}`}
                                                onClick={() => setAnswers({ ...answers, [q.id]: opt })}>
                                                <span style={{ fontWeight: 600, marginRight: 10, color: 'var(--text-muted)' }}>{String.fromCharCode(65 + idx)}.</span>
                                                {opt}
                                            </button>
                                        ))
                                    ) : (
                                        <input className="form-input" placeholder="Type your answer..."
                                            value={answers[q.id] || ''} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                                    )}
                                </div>
                            );
                        })}
                        <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }}
                            onClick={handleSubmit} disabled={!allAnswered || submitting}>
                            {submitting ? <><div className="spinner" /> Grading...</> : `Submit Quiz (${Object.keys(answers).length}/${quiz.questions.length} answered)`}
                        </button>
                    </>
                )}

                {/* Past Attempts */}
                {quiz.attempts.length > 0 && !result && (
                    <div style={{ marginTop: 32 }}>
                        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>Past Attempts</h3>
                        {quiz.attempts.map((a) => (
                            <div key={a.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 16px', background: 'var(--bg-elevated)', borderRadius: 10, marginBottom: 8 }}>
                                <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{new Date(a.completedAt).toLocaleString()}</span>
                                <span className={`badge ${a.score / a.totalMarks >= 0.7 ? 'badge-success' : 'badge-warning'}`}>
                                    {a.score}/{a.totalMarks} ({Math.round((a.score / a.totalMarks) * 100)}%)
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
