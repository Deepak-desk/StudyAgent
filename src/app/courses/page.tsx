'use client';

import { useEffect, useState } from 'react';
import { Plus, BookOpen, Trash2, Edit3, ChevronRight } from 'lucide-react';
import Link from 'next/link';

interface Course {
    id: string;
    title: string;
    description: string;
    color: string;
    _count: { topics: number };
    createdAt: string;
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6'];

export default function CoursesPage() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [form, setForm] = useState({ title: '', description: '', color: '#6366f1' });

    const fetchCourses = () => {
        fetch('/api/courses').then((r) => r.json()).then(setCourses).finally(() => setLoading(false));
    };

    useEffect(() => { fetchCourses(); }, []);

    const handleSubmit = async () => {
        if (!form.title.trim()) return;
        const method = editingCourse ? 'PUT' : 'POST';
        const url = editingCourse ? `/api/courses/${editingCourse.id}` : '/api/courses';
        await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
        setShowModal(false);
        setEditingCourse(null);
        setForm({ title: '', description: '', color: '#6366f1' });
        fetchCourses();
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this course and all its topics?')) return;
        await fetch(`/api/courses/${id}`, { method: 'DELETE' });
        fetchCourses();
    };

    const openEdit = (course: Course) => {
        setEditingCourse(course);
        setForm({ title: course.title, description: course.description, color: course.color });
        setShowModal(true);
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading courses...</p></div>;

    return (
        <>
            <div className="page-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title">Courses</h1>
                        <p className="page-subtitle">Organize your study materials into courses and topics</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => { setEditingCourse(null); setForm({ title: '', description: '', color: '#6366f1' }); setShowModal(true); }}>
                        <Plus size={18} /> New Course
                    </button>
                </div>
            </div>
            <div className="page-content">
                {courses.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📚</div>
                        <h3 className="empty-state-title">No courses yet</h3>
                        <p className="empty-state-text">Create your first course to start organizing your study materials.</p>
                        <button className="btn btn-primary btn-lg" onClick={() => setShowModal(true)}>
                            <Plus size={18} /> Create Course
                        </button>
                    </div>
                ) : (
                    <div className="grid-3">
                        {courses.map((course) => (
                            <div key={course.id} className="card" style={{ position: 'relative', overflow: 'hidden' }}>
                                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: course.color }} />
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                        <div style={{ width: 40, height: 40, borderRadius: 10, background: `${course.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <BookOpen size={20} style={{ color: course.color }} />
                                        </div>
                                        <div>
                                            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{course.title}</h3>
                                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{course._count.topics} topics</span>
                                        </div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 4 }}>
                                        <button className="btn btn-icon btn-secondary" onClick={() => openEdit(course)}><Edit3 size={14} /></button>
                                        <button className="btn btn-icon btn-danger" onClick={() => handleDelete(course.id)}><Trash2 size={14} /></button>
                                    </div>
                                </div>
                                {course.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>{course.description}</p>}
                                <Link href={`/courses/${course.id}`} className="btn btn-secondary btn-sm" style={{ width: '100%', justifyContent: 'center' }}>
                                    Open Course <ChevronRight size={14} />
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2 className="modal-title">{editingCourse ? 'Edit Course' : 'New Course'}</h2>
                        <div className="form-group">
                            <label className="form-label">Course Title</label>
                            <input className="form-input" placeholder="e.g., Machine Learning, Biology 101..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Description (optional)</label>
                            <textarea className="form-textarea" placeholder="Brief description of this course..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ minHeight: 80 }} />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Color</label>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                {COLORS.map((c) => (
                                    <button key={c} onClick={() => setForm({ ...form, color: c })}
                                        style={{ width: 32, height: 32, borderRadius: 8, background: c, border: form.color === c ? '3px solid white' : '3px solid transparent', cursor: 'pointer', transition: 'all 0.2s' }} />
                                ))}
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.title.trim()}>
                                {editingCourse ? 'Save Changes' : 'Create Course'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
