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

  // Define scenario-specific few-shot examples to guide the LLM
  const scenarioExamples: Record<ScenarioId, string> = {
    'daily-conversation': `
      Example 1:
      Input: "我不喜欢这个"
      Output: "I'm not a fan of this." (Natural/Idiomatic)
      
      Example 2:
      Input: "太贵了"
      Output: "It's a bit steep." (Casual)
    `,
    'classroom-discussion': `
      Example 1:
      Input: "我不喜欢这个观点"
      Output: "I find this argument unconvincing." (Academic/Formal)
      
      Example 2:
      Input: "你错了"
      Output: "I believe there might be a misunderstanding here." (Polite/Professional)
    `,
    'polite-disagreement': `
      Example 1:
      Input: "好丑"
      Output: "It's not very attractive." (Euphemistic)
      
      Example 2:
      Input: "我不同意"
      Output: "I see it slightly differently." (Soft/Indirect)
    `,
    'buying-time': `
      Example 1:
      Input: "让我想想"
      Output: "Let me see..." (Filler)
      
      Example 2:
      Input: "这很难说"
      Output: "Well, that's a tough question..." (Hesitation)
    `
  };

  const examples = scenarioExamples[scenarioId] || scenarioExamples['daily-conversation'];

  const systemPrompt = `
You are an expert English Translator and Communication Coach.
Your task is to translate the specific Chinese input text provided by the user into 3 different English expressions.

TARGET STYLE: ${instruction}

FEW-SHOT EXAMPLES (Follow this style):
${examples}

CRITICAL INSTRUCTIONS:
1. Translate the MEANING of the user's input using the TARGET STYLE.
2. The English output MUST reflect the specific tone/register defined above.
   - If style is "Academic", use formal vocabulary.
   - If style is "Polite Disagreement", NEVER be blunt.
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
