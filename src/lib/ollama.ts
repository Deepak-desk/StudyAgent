const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'mistral';

interface OllamaResponse {
    model: string;
    response: string;
    done: boolean;
}

export async function generateWithOllama(
    prompt: string,
    options: {
        model?: string;
        system?: string;
        temperature?: number;
    } = {}
): Promise<string> {
    const { model = DEFAULT_MODEL, system, temperature = 0.7 } = options;

    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/generate`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model,
                prompt,
                system,
                stream: false,
                options: { temperature },
            }),
        });

        if (!response.ok) {
            throw new Error(`Ollama API error: ${response.status} ${response.statusText}`);
        }

        const data: OllamaResponse = await response.json();
        return data.response;
    } catch (error) {
        if (error instanceof TypeError && error.message.includes('fetch')) {
            throw new Error(
                'Cannot connect to Ollama. Please ensure Ollama is running (ollama serve) and accessible at ' +
                OLLAMA_BASE_URL
            );
        }
        throw error;
    }
}

export async function checkOllamaHealth(): Promise<boolean> {
    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/tags`);
        return response.ok;
    } catch {
        return false;
    }
}
