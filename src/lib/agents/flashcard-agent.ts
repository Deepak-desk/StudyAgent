import { generateWithOllama } from '../ollama';

export interface FlashcardData {
    question: string;
    answer: string;
}

export async function generateFlashcards(topicTitle: string, content: string): Promise<FlashcardData[]> {
    const prompt = `You are a study assistant. Create flashcards from the following study material.

Topic: ${topicTitle}

Content:
${content.substring(0, 4000)}

Generate 8-12 flashcards that cover the most important concepts. Each flashcard should have a clear question and a concise answer.

IMPORTANT: Respond ONLY with a valid JSON array in this exact format, with no extra text:
[
  {"question": "What is...?", "answer": "It is..."},
  {"question": "Define...", "answer": "..."}
]`;

    const response = await generateWithOllama(prompt, {
        system: 'You are a flashcard generator. Respond ONLY with valid JSON arrays. No markdown, no explanations.',
        temperature: 0.4,
    });

    try {
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error('No JSON array found');
        const parsed = JSON.parse(jsonMatch[0]);
        if (!Array.isArray(parsed)) throw new Error('Not an array');
        return parsed.filter(
            (item: FlashcardData) =>
                typeof item.question === 'string' &&
                typeof item.answer === 'string' &&
                item.question.length > 0 &&
                item.answer.length > 0
        );
    } catch {
        // Fallback: try to extract Q&A pairs from non-JSON response
        const lines = response.split('\n').filter((l) => l.trim());
        const cards: FlashcardData[] = [];
        for (let i = 0; i < lines.length - 1; i += 2) {
            const q = lines[i].replace(/^(Q:|Question:|\d+\.)\s*/i, '').trim();
            const a = lines[i + 1].replace(/^(A:|Answer:)\s*/i, '').trim();
            if (q && a) cards.push({ question: q, answer: a });
        }
        return cards.length > 0 ? cards : [{ question: 'Review: ' + topicTitle, answer: content.substring(0, 200) }];
    }
}
