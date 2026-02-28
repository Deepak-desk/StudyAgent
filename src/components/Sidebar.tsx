'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    LayoutDashboard,
    BookOpen,
    Brain,
    CreditCard,
    ClipboardCheck,
    Calendar,
    BarChart3,
    MessageSquare,
} from 'lucide-react';

const navItems = [
    {
        section: 'Overview', items: [
            { href: '/', label: 'Dashboard', icon: LayoutDashboard },
        ]
    },
    {
        section: 'Study', items: [
            { href: '/courses', label: 'Courses', icon: BookOpen },
            { href: '/flashcards', label: 'Flashcards', icon: CreditCard },
            { href: '/quizzes', label: 'Quizzes', icon: Brain },
        ]
    },
    {
        section: 'Productivity', items: [
            { href: '/tasks', label: 'Tasks', icon: ClipboardCheck },
            { href: '/study-plan', label: 'Study Plan', icon: Calendar },
            { href: '/reports', label: 'Reports', icon: BarChart3 },
        ]
    },
    {
        section: 'AI Assistant', items: [
            { href: '/chat', label: 'Chat', icon: MessageSquare },
        ]
    },
];


export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <Link href="/" className="sidebar-logo">
                    <div className="sidebar-logo-icon">📚</div>
                    <span className="sidebar-logo-text">StudyAgent</span>
                </Link>
            </div>
            <nav className="sidebar-nav">
                {navItems.map((section) => (
                    <div key={section.section} className="nav-section">
                        <div className="nav-section-title">{section.section}</div>
                        {section.items.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href ||
                                (item.href !== '/' && pathname.startsWith(item.href));
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`nav-link ${isActive ? 'active' : ''}`}
                                >
                                    <Icon className="nav-link-icon" size={20} />
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>
        </aside>
    );
}
