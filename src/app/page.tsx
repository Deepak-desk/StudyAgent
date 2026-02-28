'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, CreditCard, Brain, ClipboardCheck, ArrowRight, Trophy, Clock } from 'lucide-react';

interface DashboardData {
  stats: { courses: number; topics: number; flashcardsDue: number; pendingTasks: number };
  recentQuizzes: Array<{ id: string; score: number; totalMarks: number; completedAt: string; quiz: { title: string } }>;
  upcomingTasks: Array<{ id: string; title: string; status: string; priority: string; dueDate: string | null }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading dashboard...</p></div>;

  const stats = data?.stats || { courses: 0, topics: 0, flashcardsDue: 0, pendingTasks: 0 };

  return (
    <>
      <div className="page-header">
        <h1 className="page-title">Welcome back, Student! 👋</h1>
        <p className="page-subtitle">Here&apos;s your study overview for today</p>
      </div>
      <div className="page-content">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon" style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--accent)' }}>
              <BookOpen size={22} />
            </div>
            <div className="stat-value">{stats.courses}</div>
            <div className="stat-label">Courses</div>
          </div>
          <div className="stat-card gradient-2">
            <div className="stat-icon" style={{ background: 'rgba(6,182,212,0.15)', color: '#06b6d4' }}>
              <Brain size={22} />
            </div>
            <div className="stat-value">{stats.topics}</div>
            <div className="stat-label">Topics</div>
          </div>
          <div className="stat-card gradient-3">
            <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)', color: 'var(--warning)' }}>
              <CreditCard size={22} />
            </div>
            <div className="stat-value">{stats.flashcardsDue}</div>
            <div className="stat-label">Flashcards Due</div>
          </div>
          <div className="stat-card gradient-4">
            <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)' }}>
              <ClipboardCheck size={22} />
            </div>
            <div className="stat-value">{stats.pendingTasks}</div>
            <div className="stat-label">Pending Tasks</div>
          </div>
        </div>

        <div className="grid-2">
          {/* Recent Quizzes */}
          <div className="card-flat">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>
                <Trophy size={18} style={{ display: 'inline', marginRight: 8, color: 'var(--warning)' }} />
                Recent Quizzes
              </h2>
              <Link href="/quizzes" className="btn btn-sm btn-secondary">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            {data?.recentQuizzes && data.recentQuizzes.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.recentQuizzes.map((attempt) => (
                  <div key={attempt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{attempt.quiz.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{new Date(attempt.completedAt).toLocaleDateString()}</div>
                    </div>
                    <div className={`badge ${attempt.score / attempt.totalMarks >= 0.7 ? 'badge-success' : 'badge-warning'}`}>
                      {attempt.score}/{attempt.totalMarks}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: 30 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No quizzes taken yet. Generate one from a topic!</p>
              </div>
            )}
          </div>

          {/* Upcoming Tasks */}
          <div className="card-flat">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700 }}>
                <Clock size={18} style={{ display: 'inline', marginRight: 8, color: 'var(--info)' }} />
                Upcoming Tasks
              </h2>
              <Link href="/tasks" className="btn btn-sm btn-secondary">
                View All <ArrowRight size={14} />
              </Link>
            </div>
            {data?.upcomingTasks && data.upcomingTasks.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {data.upcomingTasks.map((task) => (
                  <div key={task.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-elevated)', borderRadius: 12 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{task.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {task.dueDate ? `Due: ${new Date(task.dueDate).toLocaleDateString()}` : 'No deadline'}
                      </div>
                    </div>
                    <span className={`badge badge-${task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'accent'}`}>
                      {task.priority}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state" style={{ padding: 30 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>No pending tasks. Add some from the Tasks page!</p>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={{ marginTop: 32 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>⚡ Quick Actions</h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/courses" className="btn btn-primary btn-lg">
              <BookOpen size={18} /> Add Course
            </Link>
            <Link href="/flashcards" className="btn btn-secondary btn-lg">
              <CreditCard size={18} /> Review Flashcards
            </Link>
            <Link href="/study-plan" className="btn btn-secondary btn-lg">
              <Brain size={18} /> Create Study Plan
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
