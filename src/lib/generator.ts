import { Expression, ScenarioId } from "@/types";
import { LLMConfig } from "./llm";

const MOCK_DB: Record<string, Record<ScenarioId, Expression[]>> = {
  "我部分同意你的观点，但我觉得这个问题有点复杂。": {
    "classroom-discussion": [
      {
        id: "cd-1",
        text: "I see your point to some extent, but I believe the issue is quite complex.",
        label: "结构最清晰",
        isRecommended: true,
        explanation: "使用了标准的学术讨论句型 'I see your point... but...', 清晰且专业。"
      },
      {
        id: "cd-2",
        text: "While I partially agree with you, I find this matter rather complicated.",
        label: "适合课堂发言"
      },
      {
        id: "cd-3",
        text: "I'm with you on part of that, however, the situation seems more nuanced.",
        label: "更正式"
      }
    ],
    "daily-conversation": [
      {
        id: "dc-1",
        text: "I kinda get what you mean, but it's a bit tricky.",
        label: "更自然",
        isRecommended: true,
        explanation: "使用了 'kinda' (kind of) 和 'tricky'，非常口语化。"
      },
      {
        id: "dc-2",
        text: "I agree with some of it, but it's complicated.",
        label: "像母语者"
      },
      {
        id: "dc-3",
        text: "Sort of, but it's not that simple.",
        label: "更随意"
      }
    ],
    "polite-disagreement": [
      {
        id: "pd-1",
        text: "I see where you're coming from, but I think there's more to it.",
        label: "最不冒犯",
        isRecommended: true,
        explanation: "先肯定对方 'I see where you're coming from' 再表达异议，非常礼貌。"
      },
      {
        id: "pd-2",
        text: "I respect your opinion, though I feel it's a bit complex.",
        label: "更柔和"
      },
      {
        id: "pd-3",
        text: "That's a fair point, but I have some reservations about the complexity.",
        label: "留有余地"
      }
    ],
    "buying-time": [
      {
        id: "bt-1",
        text: "That's an interesting point... let me think about how to put this.",
        label: "常用缓冲语",
        isRecommended: true,
        explanation: "先评价对方观点，再给自己争取思考时间。"
      },
      {
        id: "bt-2",
        text: "Hmm, I partially agree, but give me a second to organize my thoughts on the complexity.",
        label: "自然停顿"
      },
      {
        id: "bt-3",
        text: "Well, it's a bit complex. Let me see...",
        label: "争取时间"
      }
    ]
  },
  "这个怎么说呢，让我想一下。": {
    "buying-time": [
      {
        id: "bt-def-1",
        text: "How should I put this... let me think for a second.",
        label: "常用缓冲语",
        isRecommended: true,
        explanation: "经典的英语母语者思考时的填空语。"
      },
      {
        id: "bt-def-2",
        text: "It's on the tip of my tongue. Give me a moment.",
        label: "自然停顿"
      },
      {
        id: "bt-def-3",
        text: "Let me see... how can I explain this best?",
        label: "争取时间"
      }
    ],
    "classroom-discussion": [
      {
        id: "cd-def-1",
        text: "Please allow me a moment to formulate my thoughts.",
        label: "结构最清晰",
        isRecommended: true,
        explanation: "非常正式的课堂或演讲用语。"
      },
      {
        id: "cd-def-2",
        text: "I need a moment to consider how to phrase this accurately.",
        label: "适合课堂发言"
      },
      {
        id: "cd-def-3",
        text: "Let me reflect on that for a brief moment.",
        label: "更正式"
      }
    ],
    "daily-conversation": [
        {
          id: "dc-def-1",
          text: "How do I say this... let me think.",
          label: "更自然",
          isRecommended: true,
          explanation: "最直接、最常用的日常说法。"
        },
        {
          id: "dc-def-2",
          text: "Let me see...",
          label: "像母语者"
        },
        {
          id: "dc-def-3",
          text: "Hold on, let me think.",
          label: "更随意"
        }
    ],
    "polite-disagreement": [
        // Less relevant for this input, but providing fallback
        {
            id: "pd-def-1",
            text: "I'm not sure if I can find the right words immediately, pardon me.",
            label: "最不冒犯",
            isRecommended: true,
            explanation: "礼貌地请求谅解。"
        },
        {
            id: "pd-def-2",
            text: "Please bear with me while I think.",
            label: "更柔和"
        },
        {
            id: "pd-def-3",
            text: "I need a moment, if you don't mind.",
            label: "留有余地"
        }
    ]
  },
   "不好意思，我不太清楚你说的那个概念，可以再解释一下吗？": {
    "classroom-discussion": [
      {
        id: "cd-ask-1",
        text: "I apologize, but I'm not entirely clear on that concept. Could you elaborate?",
        label: "结构最清晰",
        isRecommended: true,
        explanation: "使用 'elaborate' (详细阐述) 是学术讨论中的高频词。"
      },
      {
        id: "cd-ask-2",
        text: "Could you please clarify the concept you just mentioned?",
        label: "适合课堂发言"
      },
      {
        id: "cd-ask-3",
        text: "I'm afraid I didn't quite catch that. Would you mind explaining it again?",
        label: "更正式"
      }
    ],
    "daily-conversation": [
      {
        id: "dc-ask-1",
        text: "Sorry, I didn't get that. Can you explain it again?",
        label: "更自然",
        isRecommended: true,
        explanation: "简单直接，非常地道。"
      },
      {
        id: "dc-ask-2",
        text: "What was that? I'm a bit lost.",
        label: "像母语者"
      },
      {
        id: "dc-ask-3",
        text: "Could you run that by me one more time?",
        label: "更随意"
      }
    ],
    "polite-disagreement": [
        // Asking for clarification can be a form of soft disagreement or checking understanding
        {
            id: "pd-ask-1",
            text: "I want to make sure I understand you correctly. Could you explain that part again?",
            label: "最不冒犯",
            isRecommended: true,
            explanation: "通过确认理解来避免直接冲突。"
        },
        {
            id: "pd-ask-2",
            text: "I'm not sure I follow completely. Would you mind clarifying?",
            label: "更柔和"
        },
        {
            id: "pd-ask-3",
            text: "Sorry to interrupt, but could you help me understand that concept better?",
            label: "留有余地"
        }
    ],
    "buying-time": [
         {
            id: "bt-ask-1",
            text: "Wait, before we go on, can you explain that concept again? I need to process it.",
            label: "常用缓冲语",
            isRecommended: true,
            explanation: "通过提问来争取消化信息的时间。"
        },
        {
            id: "bt-ask-2",
            text: "Hold on a sec, I need to wrap my head around that.",
            label: "自然停顿"
        },
        {
            id: "bt-ask-3",
            text: "Let me just verify... could you say that again?",
            label: "争取时间"
        }
    ]
  }
};

const GENERIC_RESPONSES: Record<ScenarioId, Expression[]> = {
  "classroom-discussion": [
    {
      id: "gen-cd-1",
      text: "From my perspective, I believe that [point] is significant because...",
      label: "结构最清晰",
      isRecommended: true,
      explanation: "标准的观点陈述模板。"
    },
    {
      id: "gen-cd-2",
      text: "I would argue that...",
      label: "适合课堂发言"
    },
    {
      id: "gen-cd-3",
      text: "It is important to consider that...",
      label: "更正式"
    }
  ],
  "daily-conversation": [
    {
      id: "gen-dc-1",
      text: "I think that...",
      label: "更自然",
      isRecommended: true,
      explanation: "最常用的表达。"
    },
    {
      id: "gen-dc-2",
      text: "Honestly, I feel like...",
      label: "像母语者"
    },
    {
      id: "gen-dc-3",
      text: "Guess what, I think...",
      label: "更随意"
    }
  ],
  "polite-disagreement": [
    {
      id: "gen-pd-1",
      text: "I see your point, but I have a slightly different view.",
      label: "最不冒犯",
      isRecommended: true,
      explanation: "经典的 'Yes, but' 结构。"
    },
    {
      id: "gen-pd-2",
      text: "That's true, but have you considered...",
      label: "更柔和"
    },
    {
      id: "gen-pd-3",
      text: "I'm not entirely sure about that.",
      label: "留有余地"
    }
  ],
  "buying-time": [
    {
      id: "gen-bt-1",
      text: "That's a good question, let me think.",
      label: "常用缓冲语",
      isRecommended: true,
      explanation: "给自己争取时间的标准回答。"
    },
    {
      id: "gen-bt-2",
      text: "Well, let's see...",
      label: "自然停顿"
    },
    {
      id: "gen-bt-3",
      text: "Give me a moment.",
      label: "争取时间"
    }
  ]
};

function hashId(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h).toString(36);
}

export async function generateExpressions(
  scenarioId: ScenarioId, 
  input: string,
  llmConfig?: Partial<LLMConfig>
): Promise<Expression[]> {
  const trimmedInput = input.trim();
  
  // 1. Exact Match in Mock DB
  if (MOCK_DB[trimmedInput]?.[scenarioId]) {
    return MOCK_DB[trimmedInput][scenarioId];
  }

  // 2. Call API (which handles LLM and Translation fallback)
  try {
    const response = await fetch('/api/translate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        text: trimmedInput,
        scenarioId: scenarioId,
        llmConfig: llmConfig
      }),
    });

    if (response.ok) {
      const result = await response.json();
      
      // If we got LLM results directly
      if (result.source === 'llm' && result.data) {
        return result.data;
      }

      // If we got translator results
      if (result.responseData && result.responseData.translatedText) {
        const mainTranslation = result.responseData.translatedText;
        
        // Get other unique matches
        const matches = (result.matches || [])
          .filter((m: any) => m.translation && m.translation !== mainTranslation)
          .map((m: any) => m.translation);
          
        // Combine main translation with other matches, limit to 3
        // If not enough matches, repeat main translation (or use generics? let's repeat for now or fill)
        let candidates = [mainTranslation, ...matches];
        
        // Ensure unique
        candidates = Array.from(new Set(candidates));
        
        if (candidates.length > 0) {
          const genericTemplates = GENERIC_RESPONSES[scenarioId];
          
          // Map candidates to expressions
          return genericTemplates.map((template, index) => {
            const translatedText = candidates[index] || candidates[0]; // Fallback to first if not enough variations
            return {
              ...template,
              id: `${scenarioId}-ai-${hashId(translatedText)}-${index}`,
              text: translatedText,
              explanation: index === 0 ? "基于实时翻译" : undefined,
              isRecommended: index === 0
            };
          });
        }
      }
    }
  } catch (error) {
    console.error("Translation API failed:", error);
  }

  // Final fallback to generic responses
  const generic = GENERIC_RESPONSES[scenarioId];
  return generic.map(item => ({
    ...item, 
    id: `${scenarioId}-${hashId(item.text)}`,
    text: item.text.replace('[point]', 'this') // Simple replacement
  }));
}
