import { generateWithOllama } from '../ollama';

export interface StudyPlanItemData {
    title: string;
    description: string;
    date: string;
    duration: number;
}

export async function generateStudyPlan(
    topics: { title: string; id: string }[],
    startDate: string,
    endDate: string,
    hoursPerDay: number
): Promise<StudyPlanItemData[]> {
    const topicList = topics.map((t) => `- ${t.title}`).join('\n');

    const prompt = `You are a study planner. Create a detailed study schedule.

Topics to cover:
${topicList}

Schedule Details:
- Start Date: ${startDate}
- End Date: ${endDate}
- Available Hours Per Day: ${hoursPerDay}

Create a daily study plan that distributes these topics across the available days. Each study session should be 30-90 minutes.

IMPORTANT: Respond ONLY with a valid JSON array in this format:
[
  {
    "title": "Study: Topic Name",
    "description": "Focus on key concepts and review notes",
    "date": "YYYY-MM-DD",
    "duration": 1.5
  }
]

Ensure dates are between ${startDate} and ${endDate}, and total hours per day don't exceed ${hoursPerDay}.`;

    const response = await generateWithOllama(prompt, {
        system: 'You are an expert study planner. Respond ONLY with valid JSON arrays.',
        temperature: 0.4,
    });

    try {
        const jsonMatch = response.match(/\[[\s\S]*\]/);
        if (!jsonMatch) throw new Error('No JSON array found');
        const parsed = JSON.parse(jsonMatch[0]);
        if (!Array.isArray(parsed)) throw new Error('Not an array');
        return parsed.filter(
            (item: StudyPlanItemData) =>
                typeof item.title === 'string' &&
                typeof item.date === 'string' &&
                typeof item.duration === 'number'
        );
    } catch {
        // Generate a simple plan fallback
        const start = new Date(startDate);
        const end = new Date(endDate);
        const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
        const items: StudyPlanItemData[] = [];

        topics.forEach((topic, idx) => {
            const dayOffset = Math.floor((idx / topics.length) * days);
            const date = new Date(start);
            date.setDate(date.getDate() + dayOffset);
            items.push({
                title: `Study: ${topic.title}`,
                description: 'Review and practice key concepts',
                date: date.toISOString().split('T')[0],
                duration: Math.min(hoursPerDay, 1.5),
            });
        });

        return items;
    }
}
