'use client';

import { useEffect, useState, useCallback } from 'react';
import { Plus, ClipboardCheck, Trash2, Check, Circle, Clock } from 'lucide-react';

interface Task {
    id: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    dueDate: string | null;
    createdAt: string;
}

const STATUS_COLS = [
    { key: 'todo', label: 'To Do', icon: Circle, color: 'var(--text-muted)' },
    { key: 'in-progress', label: 'In Progress', icon: Clock, color: 'var(--warning)' },
    { key: 'done', label: 'Done', icon: Check, color: 'var(--success)' },
];

export default function TasksPage() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ title: '', description: '', priority: 'medium', dueDate: '' });

    const fetchTasks = useCallback(() => {
        fetch('/api/tasks').then((r) => r.json()).then(setTasks).finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchTasks(); }, [fetchTasks]);

    const handleCreate = async () => {
        if (!form.title.trim()) return;
        await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(form),
        });
        setShowModal(false);
        setForm({ title: '', description: '', priority: 'medium', dueDate: '' });
        fetchTasks();
    };

    const handleStatusChange = async (taskId: string, status: string) => {
        await fetch(`/api/tasks/${taskId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
        });
        fetchTasks();
    };

    const handleDelete = async (id: string) => {
        await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        fetchTasks();
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading tasks...</p></div>;

    return (
        <>
            <div className="page-header">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h1 className="page-title"><ClipboardCheck size={28} style={{ display: 'inline', marginRight: 10 }} />Tasks</h1>
                        <p className="page-subtitle">Manage your study tasks and to-dos</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        <Plus size={18} /> Add Task
                    </button>
                </div>
            </div>
            <div className="page-content">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
                    {STATUS_COLS.map((col) => {
                        const Icon = col.icon;
                        const colTasks = tasks.filter((t) => t.status === col.key);
                        return (
                            <div key={col.key}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, padding: '10px 14px', background: 'var(--bg-card)', borderRadius: 12, border: '1px solid var(--border)' }}>
                                    <Icon size={16} style={{ color: col.color }} />
                                    <span style={{ fontWeight: 700, fontSize: 14 }}>{col.label}</span>
                                    <span className="nav-badge" style={{ background: 'var(--bg-elevated)' }}>{colTasks.length}</span>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {colTasks.map((task) => (
                                        <div key={task.id} className="card" style={{ padding: 16 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                                                <h4 style={{ fontSize: 14, fontWeight: 700 }}>{task.title}</h4>
                                                <button className="btn btn-icon btn-danger" style={{ width: 28, height: 28 }} onClick={() => handleDelete(task.id)}>
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                            {task.description && <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 10 }}>{task.description}</p>}
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span className={`badge badge-${task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'accent'}`}>
                                                    {task.priority}
                                                </span>
                                                <select value={task.status} onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                    style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 6, color: 'var(--text-secondary)', padding: '4px 8px', fontSize: 12, cursor: 'pointer' }}>
                                                    <option value="todo">To Do</option>
                                                    <option value="in-progress">In Progress</option>
                                                    <option value="done">Done</option>
                                                </select>
                                            </div>
                                            {task.dueDate && (
                                                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                                                    Due: {new Date(task.dueDate).toLocaleDateString()}
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2 className="modal-title">New Task</h2>
                        <div className="form-group">
                            <label className="form-label">Title</label>
                            <input className="form-input" placeholder="What needs to be done?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoFocus />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Description (optional)</label>
                            <textarea className="form-textarea" placeholder="Add details..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={{ minHeight: 80 }} />
                        </div>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Priority</label>
                                <select className="form-select" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Due Date</label>
                                <input className="form-input" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                            </div>
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreate} disabled={!form.title.trim()}>Add Task</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
