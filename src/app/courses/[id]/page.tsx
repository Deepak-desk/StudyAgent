'use client';

import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Plus, FileText, Upload, Trash2, Brain, CreditCard, HelpCircle, Sparkles } from 'lucide-react';
import { useDropzone } from 'react-dropzone';

interface Topic {
    id: string;
    title: string;
    content: string;
    createdAt: string;
}

interface CourseData {
    id: string;
    title: string;
    description: string;
    color: string;
    topics: Topic[];
}

export default function CourseDetailPage() {
    const params = useParams();
    const courseId = params.id as string;
    const [course, setCourse] = useState<CourseData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title: '', content: '' });
    const [uploading, setUploading] = useState(false);
    const [generating, setGenerating] = useState<{ [key: string]: string }>({});
    const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

    const fetchCourse = useCallback(() => {
        fetch(`/api/courses/${courseId}`).then((r) => r.json()).then(setCourse).finally(() => setLoading(false));
    }, [courseId]);

    useEffect(() => { fetchCourse(); }, [fetchCourse]);

    const showToast = (message: string, type: string = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const onDrop = useCallback(async (files: File[]) => {
        if (files.length === 0) return;
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('file', files[0]);
            const res = await fetch('/api/upload', { method: 'POST', body: formData });
            const data = await res.json();
            if (data.error) { showToast(data.error, 'error'); return; }
            const nameWithoutExt = files[0].name.replace(/\.[^.]+$/, '');
            setForm({ title: nameWithoutExt, content: data.text });
            setShowModal(true);
            showToast(`Extracted ${data.characters.toLocaleString()} characters from ${data.fileType} file`);
        } catch {
            showToast('Failed to parse file', 'error');
        } finally {
            setUploading(false);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
            'text/plain': ['.txt', '.log', '.md', '.csv'],
            'text/html': ['.html', '.htm'],
            'application/json': ['.json'],
            'application/xml': ['.xml'],
        },
        maxFiles: 1,
    });

    const handleCreateTopic = async () => {
        if (!form.title.trim()) return;
        await fetch('/api/topics', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...form, courseId }),
        });
        setShowModal(false);
        setForm({ title: '', content: '' });
        fetchCourse();
        showToast('Topic created!');
    };

    const handleDelete = async (topicId: string) => {
        if (!confirm('Delete this topic?')) return;
        await fetch(`/api/topics/${topicId}`, { method: 'DELETE' });
        fetchCourse();
    };

    const handleGenerate = async (topicId: string, type: 'notes' | 'flashcards' | 'quiz') => {
        setGenerating({ ...generating, [`${topicId}-${type}`]: 'loading' });
        try {
            const endpoint = `/api/agents/${type}`;
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ topicId }),
            });
            const data = await res.json();
            if (data.error) { showToast(data.error, 'error'); return; }
            showToast(`${type.charAt(0).toUpperCase() + type.slice(1)} generated!`);
            fetchCourse();
        } catch {
            showToast(`Failed to generate ${type}`, 'error');
        } finally {
            const newGen = { ...generating };
            delete newGen[`${topicId}-${type}`];
            setGenerating(newGen);
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading course...</p></div>;
    if (!course) return <div className="loading-container"><p>Course not found</p></div>;

    return (
        <>
            <div className="page-header" style={{ borderLeft: `4px solid ${course.color}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <Link href="/courses" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)', textDecoration: 'none', fontSize: 13, marginBottom: 8 }}>
                            <ArrowLeft size={14} /> Back to Courses
                        </Link>
                        <h1 className="page-title">{course.title}</h1>
                        {course.description && <p className="page-subtitle">{course.description}</p>}
                    </div>
                    <button className="btn btn-primary" onClick={() => { setForm({ title: '', content: '' }); setShowModal(true); }}>
                        <Plus size={18} /> Add Topic
                    </button>
                </div>
            </div>
            <div className="page-content">
                {/* File Upload Zone */}
                <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`} style={{ marginBottom: 32 }}>
                    <input {...getInputProps()} />
                    <div className="dropzone-icon">{uploading ? <div className="spinner spinner-lg" /> : <Upload size={40} style={{ color: 'var(--text-muted)' }} />}</div>
                    <p className="dropzone-text">
                        {uploading ? 'Extracting text...' : isDragActive ? 'Drop your file here...' : 'Drag & drop a file, or click to upload'}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Supports PDF, DOCX, PPTX, TXT, MD, CSV, HTML, JSON, XML</p>
                </div>

                {/* Topics List */}
                {course.topics.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📄</div>
                        <h3 className="empty-state-title">No topics yet</h3>
                        <p className="empty-state-text">Add a topic manually or upload a PDF to get started.</p>
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        {course.topics.map((topic) => (
                            <div key={topic.id} className="card-flat">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                                            <FileText size={18} style={{ color: course.color }} />
                                            <h3 style={{ fontSize: 16, fontWeight: 700 }}>{topic.title}</h3>
                                        </div>
                                        <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 16 }}>
                                            {topic.content ? `${topic.content.substring(0, 200)}...` : 'No content'}
                                        </p>
                                        {/* AI Actions */}
                                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                            <button className="btn btn-sm btn-secondary" onClick={() => handleGenerate(topic.id, 'notes')}
                                                disabled={!!generating[`${topic.id}-notes`] || !topic.content}>
                                                {generating[`${topic.id}-notes`] ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</> : <><Sparkles size={14} /> Generate Notes</>}
                                            </button>
                                            <button className="btn btn-sm btn-secondary" onClick={() => handleGenerate(topic.id, 'flashcards')}
                                                disabled={!!generating[`${topic.id}-flashcards`] || !topic.content}>
                                                {generating[`${topic.id}-flashcards`] ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</> : <><CreditCard size={14} /> Generate Flashcards</>}
                                            </button>
                                            <button className="btn btn-sm btn-secondary" onClick={() => handleGenerate(topic.id, 'quiz')}
                                                disabled={!!generating[`${topic.id}-quiz`] || !topic.content}>
                                                {generating[`${topic.id}-quiz`] ? <><div className="spinner" style={{ width: 14, height: 14 }} /> Generating...</> : <><HelpCircle size={14} /> Generate Quiz</>}
                                            </button>
                                            <Link href={`/topics/${topic.id}`} className="btn btn-sm btn-primary">
                                                <Brain size={14} /> View Details
                                            </Link>
                                        </div>
                                    </div>
                                    <button className="btn btn-icon btn-danger" onClick={() => handleDelete(topic.id)}>
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2 className="modal-title">Add Topic</h2>
                        <div className="form-group">
                            <label className="form-label">Topic Title</label>
                            <input className="form-input" placeholder="e.g., Introduction to Neural Networks..." value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Content</label>
                            <textarea className="form-textarea" placeholder="Paste or type your study material here..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} style={{ minHeight: 200 }} />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreateTopic} disabled={!form.title.trim()}>Create Topic</button>
                        </div>
                    </div>
                </div>
            )}

            {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
        </>
    );
}
