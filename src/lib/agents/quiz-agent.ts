import { generateWithOllama } from '../ollama';

export interface QuizQuestionData {
    questionText: string;
    questionType: 'mcq' | 'short';
    options: string[];
    correctAnswer: string;
}

export async function generateQuiz(topicTitle: string, content: string): Promise<QuizQuestionData[]> {
    const prompt = `You are a quiz generator. Create a quiz from the following study material.

Topic: ${topicTitle}

Content:
${content.substring(0, 4000)}

Generate a quiz with:
- 5 multiple choice questions (type: "mcq") with 4 options each
- 3 short answer questions (type: "short") with no options

IMPORTANT: Respond ONLY with a valid JSON array in this exact format:
[
  {
    "questionText": "What is...?",
    "questionType": "mcq",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": "Option A"
  },
  {
    "questionText": "Explain...",
    "questionType": "short",
    "options": [],
    "correctAnswer": "The answer is..."
  }
]`;

    const response = await generateWithOllama(prompt, {
        system: 'You are a quiz generator. Respond ONLY with valid JSON arrays. No markdown, no explanations.',
        temperature: 0.5,
    });

    try {
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error('No JSON array found');
        const parsed = JSON.parse(jsonMatch[0]);
        if (!Array.isArray(parsed)) throw new Error('Not an array');
        return parsed
            .filter(
                (q: QuizQuestionData) =>
                    typeof q.questionText === 'string' &&
                    typeof q.correctAnswer === 'string' &&
                    q.questionText.length > 0
            )
            .map((q: QuizQuestionData) => ({
                questionText: q.questionText,
                questionType: q.questionType === 'short' ? 'short' : 'mcq',
                options: Array.isArray(q.options) ? q.options : [],
                correctAnswer: q.correctAnswer,
            }));
    } catch {
        return [
            {
                questionText: `What are the key concepts of ${topicTitle}?`,
                questionType: 'short',
                options: [],
                correctAnswer: content.substring(0, 200),
            },
        ];
    }
}
