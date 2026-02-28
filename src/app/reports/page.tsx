'use client';

import { useEffect, useState, useCallback } from 'react';
import { BarChart3, Plus, CreditCard, Brain, ClipboardCheck, Clock } from 'lucide-react';

interface Report {
    id: string;
    weekStart: string;
    weekEnd: string;
    summary: string;
    quizzesTaken: number;
    avgQuizScore: number;
    flashcardsReviewed: number;
    tasksCompleted: number;
    totalStudyHours: number;
    createdAt: string;
}

export default function ReportsPage() {
    const [reports, setReports] = useState<Report[]>([]);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

    const fetchReports = useCallback(() => {
        fetch('/api/reports').then((r) => r.json()).then(setReports).finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchReports(); }, [fetchReports]);

    const showToast = (msg: string, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const res = await fetch('/api/reports', { method: 'POST' });
            const data = await res.json();
            if (data.error) { showToast(data.error, 'error'); return; }
            showToast('Report generated!');
            fetchReports();
        } catch {
            showToast('Failed to generate report', 'error');
        } finally {
            setGenerating(false);
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading reports...</p></div>;

    return (
        <>
            <div className="page-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title"><BarChart3 size={28} style={{ display: 'inline', marginRight: 10 }} />Weekly Reports</h1>
                        <p className="page-subtitle">Track your study progress week by week</p>
                    </div>
                    <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
                        {generating ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Generating...</> : <><Plus size={18} /> Generate Report</>}
                    </button>
                </div>
            </div>
            <div className="page-content">
                {reports.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📊</div>
                        <h3 className="empty-state-title">No reports yet</h3>
                        <p className="empty-state-text">Generate your first weekly report to see your study progress.</p>
                        <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={generating}>Generate Report</button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                        {reports.map((report) => (
                            <div key={report.id} className="card-flat">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                    <h3 style={{ fontSize: 18, fontWeight: 700 }}>
                                        Week of {new Date(report.weekStart).toLocaleDateString()} – {new Date(report.weekEnd).toLocaleDateString()}
                                    </h3>
                                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                        Generated {new Date(report.createdAt).toLocaleString()}
                                    </span>
                                </div>
                                <div className="stats-grid" style={{ marginBottom: 16 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                                        <Brain size={20} style={{ color: 'var(--accent)' }} />
                                        <div>
                                            <div style={{ fontSize: 20, fontWeight: 800 }}>{report.quizzesTaken}</div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Quizzes Taken</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                                        <BarChart3 size={20} style={{ color: 'var(--success)' }} />
                                        <div>
                                            <div style={{ fontSize: 20, fontWeight: 800 }}>{report.avgQuizScore}%</div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Avg Quiz Score</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                                        <CreditCard size={20} style={{ color: 'var(--warning)' }} />
                                        <div>
                                            <div style={{ fontSize: 20, fontWeight: 800 }}>{report.flashcardsReviewed}</div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cards Reviewed</div>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                                        <ClipboardCheck size={20} style={{ color: 'var(--info)' }} />
                                        <div>
                                            <div style={{ fontSize: 20, fontWeight: 800 }}>{report.tasksCompleted}</div>
                                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Tasks Done</div>
                                        </div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                                    <Clock size={16} style={{ color: 'var(--text-muted)' }} />
                                    <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
                                        Total study hours this week: <strong>{report.totalStudyHours}h</strong>
                                    </span>
                                </div>
                                <p style={{ marginTop: 12, fontSize: 14, color: 'var(--text-secondary)' }}>{report.summary}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
        </>
    );
}
