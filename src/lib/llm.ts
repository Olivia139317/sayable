import { Expression, ScenarioId } from "@/types";

export interface LLMConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

// Default to a placeholder, user needs to configure
const DEFAULT_CONFIG: LLMConfig = {
  apiKey: process.env.AI_API_KEY || "",
  baseURL: process.env.AI_BASE_URL || "https://api.openai.com/v1",
  model: process.env.AI_MODEL || "gpt-3.5-turbo"
};

export async function generateWithLLM(text: string, scenarioId: ScenarioId, config?: Partial<LLMConfig>): Promise<Expression[] | null> {
  // Prefer config provided by caller, but fallback to env vars if config value is empty
  const finalConfig = {
    apiKey: config?.apiKey || DEFAULT_CONFIG.apiKey,
    baseURL: config?.baseURL || DEFAULT_CONFIG.baseURL,
    model: config?.model || DEFAULT_CONFIG.model
  };
  
  if (!finalConfig.apiKey) {
    console.warn("Missing AI_API_KEY environment variable and no config provided");
    return null;
  }

  // Map scenario ID to a more descriptive instruction to avoid LLM bias
  const scenarioInstructions: Record<ScenarioId, string> = {
    'classroom-discussion': 'Use academic vocabulary, formal sentence structures, and clear logic.',
    'daily-conversation': 'Use casual, natural, and idiomatic expressions.',
    'polite-disagreement': 'Use soft, indirect, or euphemistic language. CRITICAL: If the input is a negative opinion (e.g. "ugly"), translate it as a polite euphemism (e.g. "not very attractive"). Do NOT just say "I disagree".',
    'buying-time': 'Use fillers and hesitation markers (e.g., "Let me see", "Well") mixed with the translation to sound natural while thinking.'
  };

  const instruction = scenarioInstructions[scenarioId];

  const systemPrompt = `
You are an expert English Translator and Communication Coach.
Your task is to translate the specific Chinese input text provided by the user into 3 different English expressions.

TARGET STYLE: ${instruction}

CRITICAL INSTRUCTIONS:
1. PRIMARY GOAL: Translate the MEANING of the user's input. Do NOT change the meaning.
2. SECONDARY GOAL: Apply the TARGET STYLE defined above.
   - Example: If input is "好丑" (It's ugly) and style is Polite/Indirect, generate "It's not very attractive" or "It's not really my style".
   - Example: If input is "我不同意" and style is Daily Conversation, generate "I don't think so" or "No way".
3. Return strictly valid JSON with this structure:
{
  "expressions": [
    {
      "text": "English expression 1",
      "label": "Chinese label for this style (e.g. 委婉, 正式, 地道)",
      "explanation": "Brief explanation in Chinese of why this fits"
    },
    ... (3 items total)
  ]
}
4. 'label' and 'explanation' MUST be in Chinese.
`;

  try {
    const response = await fetch(`${finalConfig.baseURL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${finalConfig.apiKey}`
      },
      body: JSON.stringify({
        model: finalConfig.model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Translate this Chinese text: "${text}"` }
        ],
        response_format: { type: "json_object" }
      })
    });

    if (!response.ok) {
      throw new Error(`LLM API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const result = JSON.parse(content);

    // Map to our internal Expression type
    return result.expressions.map((item: any, index: number) => ({
      id: `${scenarioId}-llm-${Date.now()}-${index}`,
      text: item.text,
      label: item.label,
      explanation: item.explanation,
      isRecommended: index === 0
    }));

  } catch (error) {
    console.error("LLM Generation failed:", error);
    return null;
  }
}
