"use client";

import { useState } from "react";
import { ScenarioSelector } from "@/components/features/ScenarioSelector";
import { ResultCard } from "@/components/features/ResultCard";
import { SettingsDialog } from "@/components/features/SettingsDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { EXAMPLE_INPUTS } from "@/lib/constants";
import { generateExpressions } from "@/lib/generator";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { Expression, SavedItem, ScenarioId, HistoryRecord } from "@/types";
import { LLMConfig } from "@/lib/llm";
import { Loader2, Trash2 } from "lucide-react";

export default function Home() {
  const [selectedScenarioId, setSelectedScenarioId] = useLocalStorage<ScenarioId>('sayable_scenario', 'classroom-discussion');
  const [inputText, setInputText] = useLocalStorage<string>("sayable_input", "");
  const [isGenerating, setIsGenerating] = useState(false);
  const [expressions, setExpressions] = useLocalStorage<Expression[] | null>("sayable_expressions", null);
  const [selectedResultId, setSelectedResultId] = useState<string | null>(null);
  
  const [savedItems, setSavedItems] = useLocalStorage<SavedItem[]>("sayable_saved", []);
  const [history, setHistory] = useLocalStorage<HistoryRecord[]>("sayable_history", []);

  // LLM Config State - Default to empty strings so backend defaults are used
  const [llmConfig, setLlmConfig] = useLocalStorage<LLMConfig>("sayable_llm_config", {
    apiKey: "",
    baseURL: "",
    model: ""
  });

  const handleClear = () => {
    if (confirm("确定要清空当前的输入和生成结果吗？")) {
      setInputText("");
      setExpressions(null);
      setSelectedResultId(null);
    }
  };

  const handleGenerate = async () => {
    if (!inputText.trim()) return;
    
    setIsGenerating(true);
    setExpressions(null); // Clear previous results
    
    try {
      const results = await generateExpressions(selectedScenarioId, inputText);
      setExpressions(results);
      
      // Auto-save to history
      const newHistoryItem: HistoryRecord = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        scenarioId: selectedScenarioId,
        chinese: inputText,
        expressions: results
      };
      setHistory(prev => [newHistoryItem, ...prev]);
      
    } catch (error) {
      console.error("Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = (expression: Expression) => {
    const duplicate = savedItems.some(item => item.chinese === inputText && item.english === expression.text);
    if (duplicate) return;
    
    const newItem: SavedItem = {
      id: expression.id,
      chinese: inputText,
      english: expression.text,
      scenario: selectedScenarioId,
      tone: expression.label,
      createdAt: Date.now()
    };

    setSavedItems(prev => [...prev, newItem]);
  };

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8 space-y-12 pb-20">
      
      {/* Step 1: Scenario Selection */}
      <section>
        <ScenarioSelector 
          selectedId={selectedScenarioId} 
          onSelect={setSelectedScenarioId} 
        />
      </section>

      {/* Step 2: Chinese Input */}
      <section className="space-y-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-600 text-white font-bold text-lg">
            2
          </div>
          <h2 className="text-xl font-bold text-slate-900">输入你的中文想法</h2>
        </div>

        <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              你想用英语『说』的那句话是？
            </label>
            <Textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="例如：我部分同意你的观点，但我觉得这个问题有点复杂"
              className="resize-none text-base"
            />
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-500">试试点一个示例：</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLE_INPUTS.map((example, index) => (
                <button
                  key={index}
                  onClick={() => setInputText(example)}
                  className="text-left text-sm bg-primary-50 text-primary-700 px-3 py-2 rounded-lg hover:bg-primary-100 transition-colors"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Generation */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-600 text-white font-bold text-lg">
              3
            </div>
            <h2 className="text-xl font-bold text-slate-900">生成地道英语表达</h2>
          </div>
          {(inputText || expressions) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClear}
              className="text-slate-500 hover:text-red-600 hover:bg-red-50"
              title="清空当前内容"
            >
              <Trash2 className="w-4 h-4 mr-1" />
              清空
            </Button>
          )}
        </div>

        <Button
          onClick={handleGenerate}
          disabled={isGenerating || !inputText.trim()}
          className="w-full h-14 text-lg font-bold bg-primary-600 hover:bg-primary-700 shadow-lg shadow-primary-200 transition-all active:scale-[0.98]"
        >
          {isGenerating ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              正在生成中...
            </>
          ) : (
            <>
              立即生成
            </>
          )}
        </Button>
        <p className="text-center text-sm text-slate-500">
          将为你生成 3 种自然、可说出口的英语表达
        </p>

        {expressions && (
          <ResultCard
            scenarioId={selectedScenarioId}
            expressions={expressions}
            selectedResultId={selectedResultId}
            onSelect={setSelectedResultId}
            onSave={handleSave}
            savedKeys={savedItems.filter(i => i.chinese === inputText).map(i => `pair||${i.english}`)}
          />
        )}

        {!expressions && !isGenerating && (
            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center bg-slate-50/50">
                <div className="flex justify-center mb-3">
                    <span className="text-2xl">👆</span>
                </div>
                <p className="text-slate-500">
                    选择场景并输入一句中文，我会帮你把它变成地道的英语说法。
                </p>
            </div>
        )}
      </section>

    </div>
  );
}
