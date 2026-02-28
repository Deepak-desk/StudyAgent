'use client';

import { useEffect, useState, useCallback } from 'react';
import { Calendar, Plus, Sparkles, Check } from 'lucide-react';

interface StudyPlanItem {
    id: string;
    title: string;
    description: string;
    date: string;
    duration: number;
    completed: boolean;
}

interface StudyPlan {
    id: string;
    title: string;
    startDate: string;
    endDate: string;
    hoursPerDay: number;
    items: StudyPlanItem[];
}

interface Course {
    id: string;
    title: string;
}

export default function StudyPlanPage() {
    const [plans, setPlans] = useState<StudyPlan[]>([]);
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [form, setForm] = useState({ title: 'My Study Plan', courseId: '', startDate: '', endDate: '', hoursPerDay: 2 });
    const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

    const fetchData = useCallback(() => {
        Promise.all([
            fetch('/api/agents/study-plan').then((r) => r.json()),
            fetch('/api/courses').then((r) => r.json()),
        ]).then(([p, c]) => { setPlans(p); setCourses(c); }).finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchData(); }, [fetchData]);

    const showToast = (msg: string, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000); };

    const handleGenerate = async () => {
        if (!form.startDate || !form.endDate) return;
        setGenerating(true);
        try {
            const res = await fetch('/api/agents/study-plan', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (data.error) { showToast(data.error, 'error'); return; }
            showToast('Study plan generated!');
            setShowModal(false);
            fetchData();
        } catch {
            showToast('Failed to generate plan', 'error');
        } finally {
            setGenerating(false);
        }
    };

    // set default dates
    useEffect(() => {
        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(today.getDate() + 7);
        setForm((f) => ({
            ...f,
            startDate: today.toISOString().split('T')[0],
            endDate: nextWeek.toISOString().split('T')[0],
        }));
    }, []);

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading...</p></div>;

    return (
        <>
            <div className="page-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title"><Calendar size={28} style={{ display: 'inline', marginRight: 10 }} />Study Plans</h1>
                        <p className="page-subtitle">AI-generated study schedules tailored to your topics and deadlines</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Sparkles size={18} /> Generate Plan
                    </button>
                </div>
            </div>
            <div className="page-content">
                {plans.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📅</div>
                        <h3 className="empty-state-title">No study plans yet</h3>
                        <p className="empty-state-text">Generate an AI-powered study plan based on your topics and deadlines.</p>
                        <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)}>
                            <Sparkles size={18} /> Create Study Plan
                        </button>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                        {plans.map((plan) => {
                            const completed = plan.items.filter((i) => i.completed).length;
                            const progress = plan.items.length > 0 ? (completed / plan.items.length) * 100 : 0;
                            const groupedByDate: Record<string, StudyPlanItem[]> = {};
                            plan.items.forEach((item) => {
                                const dateKey = new Date(item.date).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
                                if (!groupedByDate[dateKey]) groupedByDate[dateKey] = [];
                                groupedByDate[dateKey].push(item);
                            });

                            return (
                                <div key={plan.id} className="card-flat">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                                        <div>
                                            <h3 style={{ fontSize: 18, fontWeight: 700 }}>{plan.title}</h3>
                                            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                                {new Date(plan.startDate).toLocaleDateString()} – {new Date(plan.endDate).toLocaleDateString()} · {plan.hoursPerDay}h/day
                                            </p>
                                        </div>
                                        <span className="badge badge-accent">{completed}/{plan.items.length} done</span>
                                    </div>
                                    <div className="progress-bar" style={{ marginBottom: 20 }}>
                                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                                    </div>
                                    {Object.entries(groupedByDate).map(([date, items]) => (
                                        <div key={date} style={{ marginBottom: 16 }}>
                                            <h4 style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{date}</h4>
                                            {items.map((item) => (
                                                <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', background: 'var(--bg-elevated)', borderRadius: 10, marginBottom: 6 }}>
                                                    <div style={{ width: 24, height: 24, borderRadius: 6, border: `2px solid ${item.completed ? 'var(--success)' : 'var(--border)'}`, background: item.completed ? 'var(--success)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        {item.completed && <Check size={14} color="#fff" />}
                                                    </div>
                                                    <div style={{ flex: 1 }}>
                                                        <div style={{ fontWeight: 600, fontSize: 14, textDecoration: item.completed ? 'line-through' : 'none', opacity: item.completed ? 0.6 : 1 }}>{item.title}</div>
                                                        {item.description && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{item.description}</div>}
                                                    </div>
                                                    <span style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{item.duration}h</span>
                                                </div>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2 className="modal-title">Generate Study Plan</h2>
                        <div className="form-group">
                            <label className="form-label">Plan Title</label>
                            <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Course (optional - leave empty for all topics)</label>
                            <select className="form-select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })}>
                                <option value="">All Courses</option>
                                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                            </select>
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Start Date</label>
                                <input className="form-input" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">End Date</label>
                                <input className="form-input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Hours Per Day</label>
                            <input className="form-input" type="number" min={0.5} max={12} step={0.5} value={form.hoursPerDay} onChange={(e) => setForm({ ...form, hoursPerDay: parseFloat(e.target.value) })} />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleGenerate} disabled={generating || !form.startDate || !form.endDate}>
                                {generating ? <><div className="spinner" style={{ width: 16, height: 16 }} /> Generating...</> : <><Sparkles size={16} /> Generate</>}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
        </>
    );
}
