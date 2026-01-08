"use client";

import { HistoryRecord } from "@/types";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { SCENARIOS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Trash2, ChevronDown, ChevronUp, Copy, Check, History as HistoryIcon } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function HistoryPage() {
  const [history, setHistory] = useLocalStorage<HistoryRecord[]>("sayable_history", []);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm("确定要删除这条历史记录吗？")) {
      setHistory(prev => prev.filter(item => item.id !== id));
      if (expandedId === id) setExpandedId(null);
    }
  };

  const handleCopy = (text: string, id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const clearHistory = () => {
    if (confirm("确定要清空所有历史记录吗？")) {
      setHistory([]);
    }
  };

  if (history.length === 0) {
    return (
      <div className="container max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-slate-900 mb-8">历史记录</h1>
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
          <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mb-4">
            <HistoryIcon className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">暂无历史记录</h3>
          <p className="text-slate-500 text-sm">
            你在首页生成的每一次记录都会自动保存在这里。
          </p>
        </div>
      </div>
    );
  }

  // Sort history by timestamp descending
  const sortedHistory = [...history].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="container max-w-2xl mx-auto px-4 py-12 pb-20">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">历史记录</h1>
        <Button 
          variant="ghost" 
          className="text-red-600 hover:bg-red-50 hover:text-red-700"
          onClick={clearHistory}
        >
          <Trash2 className="w-4 h-4 mr-2" />
          清空全部
        </Button>
      </div>

      <div className="space-y-4">
        {sortedHistory.map((record) => {
          const scenario = SCENARIOS.find(s => s.id === record.scenarioId);
          const isExpanded = expandedId === record.id;
          
          return (
            <div 
              key={record.id}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all"
            >
              <div 
                className="p-4 cursor-pointer flex items-start gap-4"
                onClick={() => toggleExpand(record.id)}
              >
                <div className={cn("shrink-0 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white", scenario?.color.replace('bg-', 'bg-').split(' ')[0] || 'bg-slate-500')}>
                  {scenario?.label.substring(0, 1)}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <p className="text-base font-medium text-slate-900 line-clamp-2">
                      {record.chinese}
                    </p>
                    <span className="text-xs text-slate-400 shrink-0 ml-2 mt-1">
                      {new Date(record.timestamp).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                      {scenario?.label}
                    </span>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
                        onClick={(e) => handleDelete(record.id, e)}
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400"
                      >
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-slate-100 bg-slate-50/50 p-4 space-y-3">
                  {record.expressions.map((expr) => (
                    <div key={expr.id} className="bg-white p-3 rounded-lg border border-slate-200 text-sm relative group">
                      <div className="pr-8">
                        <p className="text-slate-900 font-medium mb-1">{expr.text}</p>
                        <div className="flex items-center gap-2">
                          <span className={cn(
                            "text-xs px-1.5 py-0.5 rounded-full",
                            expr.isRecommended ? "bg-primary-100 text-primary-700" : "bg-slate-100 text-slate-600"
                          )}>
                            {expr.label}
                          </span>
                          {expr.explanation && (
                            <span className="text-xs text-slate-400">
                              {expr.explanation}
                            </span>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute top-2 right-2 h-6 w-6 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => handleCopy(expr.text, expr.id, e)}
                      >
                        {copiedId === expr.id ? <Check className="h-3 w-3 text-green-600" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
