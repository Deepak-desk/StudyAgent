import { generateWithOllama } from '../ollama';

export async function generateNotes(topicTitle: string, content: string): Promise<string> {
    const prompt = `You are a study assistant. Analyze the following study material and create a comprehensive summary with key points.

Topic: ${topicTitle}

Content:
${content.substring(0, 4000)}

Please generate a well-structured summary with:
1. **Overview**: A brief 2-3 sentence overview
2. **Key Concepts**: List the most important concepts (use bullet points)
3. **Important Details**: Critical details students should remember
4. **Summary**: A brief concluding summary

Format your response in Markdown.`;

    return generateWithOllama(prompt, {
        system: 'You are an expert educational content summarizer. Create clear, concise, and well-organized study notes.',
        temperature: 0.3,
    });
}
