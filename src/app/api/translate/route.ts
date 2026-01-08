import { NextResponse } from 'next/server';
import { generateWithLLM, LLMConfig } from '@/lib/llm';
import { ScenarioId } from '@/types';

export async function POST(request: Request) {
  try {
    const { text, scenarioId, llmConfig } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    // 1. Try LLM first if configured (either via env or passed config)
    if (process.env.AI_API_KEY || (llmConfig && llmConfig.apiKey)) {
      const llmResults = await generateWithLLM(
        text, 
        (scenarioId as ScenarioId) || 'daily-conversation',
        llmConfig as Partial<LLMConfig>
      );
      
      if (llmResults) {
        return NextResponse.json({ 
          source: 'llm',
          data: llmResults 
        });
      }
    }

    // 2. Fallback to MyMemory Translation API
    const response = await fetch(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=zh|en`
    );

    if (!response.ok) {
      throw new Error('Translation service failed');
    }

    const data = await response.json();
    return NextResponse.json({
      source: 'translator',
      responseData: data.responseData,
      matches: data.matches
    });

  } catch (error) {
    console.error('Translation error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch translation' },
      { status: 500 }
    );
  }
}
