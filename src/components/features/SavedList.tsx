import { useState } from "react";
import { SavedItem } from "@/types";
import { SCENARIOS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Trash2, Volume2, BookmarkCheck, CheckSquare, Square, X } from "lucide-react";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { cn } from "@/lib/utils";

interface SavedListProps {
  items: SavedItem[];
  onDelete: (id: string) => void;
  onDeleteBatch?: (ids: string[]) => void;
}

export function SavedList({ items, onDelete, onDeleteBatch }: SavedListProps) {
  const { speak } = useSpeechSynthesis();
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Group items by scenario
  const groupedItems = SCENARIOS.reduce((acc, scenario) => {
    const scenarioItems = items.filter(item => item.scenario === scenario.id);
    if (scenarioItems.length > 0) {
      acc.push({
        scenario,
        items: scenarioItems
      });
    }
    return acc;
  }, [] as { scenario: typeof SCENARIOS[0], items: SavedItem[] }[]);

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === items.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(items.map(i => i.id)));
    }
  };

  const executeBatchDelete = () => {
    if (confirm(`确定要删除选中的 ${selectedIds.size} 条记录吗？`)) {
      onDeleteBatch?.(Array.from(selectedIds));
      setIsSelectionMode(false);
      setSelectedIds(new Set());
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
        <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mb-4">
          <BookmarkCheck className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-1">你的收藏夹是空的</h3>
        <p className="text-slate-500 text-sm">
          返回首页生成并收藏一些表达吧！
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.length > 0 && onDeleteBatch && (
        <div className="flex justify-end items-center h-10">
          {isSelectionMode ? (
            <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-lg animate-in fade-in slide-in-from-top-1 duration-200">
              <Button variant="ghost" size="sm" onClick={handleSelectAll} className="text-slate-600 h-8 px-3">
                {selectedIds.size === items.length ? "取消全选" : "全选"}
              </Button>
              <div className="w-px h-4 bg-slate-300 mx-1"></div>
              <Button
                variant="ghost"
                size="sm"
                onClick={executeBatchDelete}
                disabled={selectedIds.size === 0}
                className="text-red-600 hover:text-red-700 hover:bg-red-50 h-8 px-3"
              >
                删除 ({selectedIds.size})
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={() => { setIsSelectionMode(false); setSelectedIds(new Set()); }}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setIsSelectionMode(true)}>
              批量管理
            </Button>
          )}
        </div>
      )}

      <div className="space-y-8">
        {groupedItems.map(({ scenario, items }) => (
          <div key={scenario.id} className="space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <span className={`w-2 h-6 rounded-full ${scenario.color.split(' ')[0].replace('bg-', 'bg-')}`}></span>
              {scenario.label}
            </h3>

            <div className="grid gap-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className={cn(
                    "bg-white border rounded-lg p-4 shadow-sm transition-all flex justify-between items-start gap-3",
                    isSelectionMode ? "cursor-pointer hover:border-primary-500" : "hover:shadow-md border-slate-200",
                    isSelectionMode && selectedIds.has(item.id) && "border-primary-500 bg-primary-50/10 ring-1 ring-primary-500"
                  )}
                  onClick={() => isSelectionMode && toggleSelection(item.id)}
                >
                  {isSelectionMode && (
                    <div className="shrink-0 mt-1">
                      {selectedIds.has(item.id) ? (
                        <CheckSquare className="w-5 h-5 text-primary-600" />
                      ) : (
                        <Square className="w-5 h-5 text-slate-300" />
                      )}
                    </div>
                  )}

                  <div className="space-y-1 flex-1">
                    <p className="text-lg font-medium text-slate-900">{item.english}</p>
                    <p className="text-sm text-slate-500">{item.chinese}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                        {item.tone}
                      </span>
                    </div>
                  </div>

                  {!isSelectionMode && (
                    <div className="flex flex-col gap-2 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-primary-600 hover:bg-primary-50"
                        onClick={() => speak(item.english)}
                        title="播放发音"
                      >
                        <Volume2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
                        onClick={() => onDelete(item.id)}
                        title="移除收藏"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
