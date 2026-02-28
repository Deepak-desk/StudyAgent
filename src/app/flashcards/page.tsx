'use client';

import { useEffect, useState, useCallback } from 'react';
import { CreditCard } from 'lucide-react';

interface Flashcard {
    id: string;
    question: string;
    answer: string;
    difficulty: number;
    interval: number;
    topic: { title: string };
}

export default function FlashcardsPage() {
    const [cards, setCards] = useState<Flashcard[]>([]);
    const [loading, setLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [flipped, setFlipped] = useState(false);
    const [reviewing, setReviewing] = useState(false);

    const fetchCards = useCallback(() => {
        fetch('/api/flashcards').then((r) => r.json()).then(setCards).finally(() => setLoading(false));
    }, []);

    useEffect(() => { fetchCards(); }, [fetchCards]);

    const handleRate = async (rating: number) => {
        if (reviewing) return;
        setReviewing(true);
        const card = cards[currentIndex];
        await fetch('/api/flashcards/review', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ flashcardId: card.id, rating }),
        });

        setFlipped(false);
        setReviewing(false);
        if (currentIndex < cards.length - 1) {
            setCurrentIndex(currentIndex + 1);
        } else {
            // Refetch
            setCurrentIndex(0);
            fetchCards();
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner spinner-lg" /><p>Loading flashcards...</p></div>;

    const currentCard = cards[currentIndex];

    return (
        <>
            <div className="page-header">
                <h1 className="page-title"><CreditCard size={28} style={{ display: 'inline', marginRight: 10 }} />Flashcard Review</h1>
                <p className="page-subtitle">
                    {cards.length > 0 ? `${cards.length} cards due for review · Card ${currentIndex + 1} of ${cards.length}` : 'No cards due for review'}
                </p>
            </div>
            <div className="page-content">
                {cards.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🎉</div>
                        <h3 className="empty-state-title">All caught up!</h3>
                        <p className="empty-state-text">No flashcards due for review. Generate some from your topics!</p>
                    </div>
                ) : currentCard && (
                    <>
                        {/* Progress */}
                        <div style={{ maxWidth: 600, margin: '0 auto 20px' }}>
                            <div className="progress-bar">
                                <div className="progress-fill" style={{ width: `${((currentIndex + 1) / cards.length) * 100}%` }} />
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                                <span className="badge badge-accent">{currentCard.topic.title}</span>
                                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Interval: {currentCard.interval} day(s)</span>
                            </div>
                        </div>

                        {/* Flashcard */}
                        <div className="flashcard-container" onClick={() => setFlipped(!flipped)}>
                            <div className={`flashcard ${flipped ? 'flipped' : ''}`}>
                                <div className="flashcard-face flashcard-front">
                                    <div className="flashcard-label">Question</div>
                                    <div className="flashcard-text">{currentCard.question}</div>
                                    <div style={{ marginTop: 20, fontSize: 12, color: 'var(--text-muted)' }}>Click to reveal answer</div>
                                </div>
                                <div className="flashcard-face flashcard-back">
                                    <div className="flashcard-label" style={{ color: 'var(--success)' }}>Answer</div>
                                    <div className="flashcard-text">{currentCard.answer}</div>
                                </div>
                            </div>
                        </div>

                        {/* Rating Buttons */}
                        {flipped && (
                            <div className="rating-buttons" style={{ animation: 'slideUp 0.3s ease' }}>
                                <button className="rating-btn again" onClick={() => handleRate(1)} disabled={reviewing}>
                                    😰 Again
                                </button>
                                <button className="rating-btn hard" onClick={() => handleRate(2)} disabled={reviewing}>
                                    😐 Hard
                                </button>
                                <button className="rating-btn good" onClick={() => handleRate(3)} disabled={reviewing}>
                                    🙂 Good
                                </button>
                                <button className="rating-btn easy" onClick={() => handleRate(4)} disabled={reviewing}>
                                    😎 Easy
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </>
    );
}
