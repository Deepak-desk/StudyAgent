'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { MessageSquare, Plus, Trash2, Send, Bot, User, Sparkles } from 'lucide-react';

interface ChatMessage {
    id: string;
    role: string;
    content: string;
    createdAt: string;
}

interface Chat {
    id: string;
    title: string;
    createdAt: string;
    updatedAt: string;
    messages: ChatMessage[];
    _count?: { messages: number };
}

export default function ChatPage() {
    const [chats, setChats] = useState<Chat[]>([]);
    const [activeChat, setActiveChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const fetchChats = useCallback(async () => {
        try {
            const res = await fetch('/api/chats');
            const data = await res.json();
            if (Array.isArray(data)) setChats(data);
        } catch (err) {
            console.error('Failed to fetch chats', err);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchMessages = useCallback(async (chatId: string) => {
        try {
            const res = await fetch(`/api/chats/${chatId}`);
            const data = await res.json();
            if (data.messages) {
                setMessages(data.messages);
                setTimeout(scrollToBottom, 100);
            }
        } catch (err) {
            console.error('Failed to fetch messages', err);
        }
    }, []);

    useEffect(() => { fetchChats(); }, [fetchChats]);
    useEffect(() => { scrollToBottom(); }, [messages]);

    const handleNewChat = async () => {
        try {
            const res = await fetch('/api/chats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
            const chat = await res.json();
            setChats([chat, ...chats]);
            setActiveChat(chat);
            setMessages([]);
        } catch (err) {
            console.error('Failed to create chat', err);
        }
    };

    const handleSelectChat = async (chat: Chat) => {
        setActiveChat(chat);
        await fetchMessages(chat.id);
    };

    const handleDeleteChat = async (chatId: string, e: React.MouseEvent) => {
        e.stopPropagation();
        await fetch(`/api/chats/${chatId}`, { method: 'DELETE' });
        if (activeChat?.id === chatId) {
            setActiveChat(null);
            setMessages([]);
        }
        setChats(chats.filter((c) => c.id !== chatId));
    };

    const handleSend = async () => {
        if (!input.trim() || sending) return;
        if (!activeChat) {
            // Auto-create a new chat
            const res = await fetch('/api/chats', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
            const chat = await res.json();
            setActiveChat(chat);
            setChats([chat, ...chats]);
            await sendMessage(chat.id, input.trim());
        } else {
            await sendMessage(activeChat.id, input.trim());
        }
    };

    const sendMessage = async (chatId: string, content: string) => {
        setSending(true);
        const userMsg: ChatMessage = { id: 'temp-' + Date.now(), role: 'user', content, createdAt: new Date().toISOString() };
        setMessages((prev) => [...prev, userMsg]);
        setInput('');

        try {
            const res = await fetch(`/api/chats/${chatId}/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content }),
            });
            const data = await res.json();

            if (data.error) {
                setMessages((prev) => [
                    ...prev.filter((m) => m.id !== userMsg.id),
                    { ...userMsg, id: 'err-user-' + Date.now() },
                    { id: 'err-' + Date.now(), role: 'assistant', content: `Error: ${data.error}`, createdAt: new Date().toISOString() },
                ]);
            } else {
                setMessages((prev) => [
                    ...prev.filter((m) => m.id !== userMsg.id),
                    data.userMessage,
                    data.assistantMessage,
                ]);
                // Refresh chat list to update title
                fetchChats();
            }
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                { id: 'err-' + Date.now(), role: 'assistant', content: 'Failed to get a response. Please try again.', createdAt: new Date().toISOString() },
            ]);
        } finally {
            setSending(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const formatTime = (dateStr: string) => {
        return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading chats...</p></div>;

    return (
        <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
            {/* Chat Sidebar */}
            <div style={{
                width: 300, background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)',
                display: 'flex', flexDirection: 'column', flexShrink: 0,
            }}>
                <div style={{ padding: '20px 16px', borderBottom: '1px solid var(--border)' }}>
                    <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleNewChat}>
                        <Plus size={18} /> New Chat
                    </button>
                </div>
                <div style={{ flex: 1, overflowY: 'auto', padding: '8px' }}>
                    {chats.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)', fontSize: 13 }}>
                            No chats yet. Start a new conversation!
                        </div>
                    ) : (
                        chats.map((chat) => (
                            <div key={chat.id} onClick={() => handleSelectChat(chat)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', borderRadius: 10,
                                    cursor: 'pointer', marginBottom: 4, transition: 'all 0.2s',
                                    background: activeChat?.id === chat.id ? 'var(--accent)' : 'transparent',
                                    color: activeChat?.id === chat.id ? '#fff' : 'var(--text-secondary)',
                                }}>
                                <MessageSquare size={16} style={{ flexShrink: 0 }} />
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {chat.title}
                                    </div>
                                    <div style={{ fontSize: 11, opacity: 0.6 }}>
                                        {chat._count?.messages || chat.messages?.length || 0} messages
                                    </div>
                                </div>
                                <button onClick={(e) => handleDeleteChat(chat.id, e)}
                                    style={{
                                        background: 'none', border: 'none', cursor: 'pointer', padding: 4, borderRadius: 6,
                                        color: activeChat?.id === chat.id ? 'rgba(255,255,255,0.6)' : 'var(--text-muted)',
                                        display: 'flex', alignItems: 'center',
                                    }}>
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Chat Main Area */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
                {/* Chat Header */}
                <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--gradient-1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Bot size={20} color="#fff" />
                    </div>
                    <div>
                        <h2 style={{ fontSize: 16, fontWeight: 700 }}>{activeChat?.title || 'StudyAgent AI'}</h2>
                        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Your AI study companion</p>
                    </div>
                </div>

                {/* Messages Area */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
                    {messages.length === 0 ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                            <div style={{ width: 80, height: 80, borderRadius: 20, background: 'var(--gradient-1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 30px var(--accent-glow)' }}>
                                <Sparkles size={36} color="#fff" />
                            </div>
                            <h3 style={{ fontSize: 22, fontWeight: 700 }}>How can I help you study?</h3>
                            <p style={{ color: 'var(--text-secondary)', fontSize: 14, textAlign: 'center', maxWidth: 400 }}>
                                Ask me anything about your study topics, get explanations, study tips, or help with problem-solving.
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 }}>
                                {[
                                    'Explain quantum computing',
                                    'Tips for memorizing formulas',
                                    'Help me understand recursion',
                                    'Create a study schedule',
                                ].map((q) => (
                                    <button key={q} className="btn btn-secondary btn-sm" onClick={() => { setInput(q); }}
                                        style={{ fontSize: 12 }}>
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        messages.map((msg, idx) => (
                            <div key={msg.id || idx} style={{
                                display: 'flex', gap: 12,
                                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row',
                            }}>
                                <div style={{
                                    width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                                    background: msg.role === 'user' ? 'var(--gradient-2)' : 'var(--gradient-1)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                }}>
                                    {msg.role === 'user' ? <User size={16} color="#fff" /> : <Bot size={16} color="#fff" />}
                                </div>
                                <div style={{
                                    maxWidth: '70%', padding: '12px 16px', borderRadius: 16,
                                    background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-card)',
                                    border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                                    color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
                                    borderTopRightRadius: msg.role === 'user' ? 4 : 16,
                                    borderTopLeftRadius: msg.role === 'user' ? 16 : 4,
                                }}>
                                    <div style={{ fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                                    <div style={{
                                        fontSize: 11, marginTop: 6,
                                        color: msg.role === 'user' ? 'rgba(255,255,255,0.5)' : 'var(--text-muted)',
                                        textAlign: msg.role === 'user' ? 'right' : 'left',
                                    }}>
                                        {formatTime(msg.createdAt)}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                    {sending && (
                        <div style={{ display: 'flex', gap: 12 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--gradient-1)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <Bot size={16} color="#fff" />
                            </div>
                            <div style={{ padding: '14px 18px', borderRadius: '4px 16px 16px 16px', background: 'var(--bg-card)', border: '1px solid var(--border)' }}>
                                <div style={{ display: 'flex', gap: 4 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1.4s ease-in-out infinite' }} />
                                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1.4s ease-in-out 0.2s infinite' }} />
                                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 1.4s ease-in-out 0.4s infinite' }} />
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div style={{ padding: '16px 24px', borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', maxWidth: 800, margin: '0 auto' }}>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask me anything about your studies..."
                            rows={1}
                            style={{
                                flex: 1, padding: '12px 16px', background: 'var(--bg-elevated)', border: '1px solid var(--border)',
                                borderRadius: 14, color: 'var(--text-primary)', fontSize: 14, fontFamily: 'inherit', resize: 'none',
                                outline: 'none', lineHeight: 1.5, minHeight: 46, maxHeight: 120,
                            }}
                            onInput={(e) => {
                                const target = e.target as HTMLTextAreaElement;
                                target.style.height = 'auto';
                                target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                            }}
                        />
                        <button className="btn btn-primary" onClick={handleSend} disabled={!input.trim() || sending}
                            style={{ height: 46, width: 46, padding: 0, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Send size={18} />
                        </button>
                    </div>
                    <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--text-muted)', marginTop: 8 }}>
                        StudyAgent AI · Press Enter to send, Shift+Enter for new line
                    </p>
                </div>
            </div>
        </div>
    );
}
