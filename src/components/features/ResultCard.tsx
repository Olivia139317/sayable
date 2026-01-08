import { Expression, ScenarioId } from "@/types";
import { SCENARIOS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Play, Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";

interface ResultCardProps {
  scenarioId: ScenarioId;
  expressions: Expression[];
  selectedResultId: string | null;
  onSelect: (id: string) => void;
  onSave: (expression: Expression) => void;
  savedKeys: string[];
}

export function ResultCard({ scenarioId, expressions, selectedResultId, onSelect, onSave, savedKeys }: ResultCardProps) {
  const scenario = SCENARIOS.find(s => s.id === scenarioId)!;
  const { speak, isSpeaking, isSupported } = useSpeechSynthesis();

  // If no selection, default to none (as per "Do NOT lock to the first expression", 
  // but usually users expect one selected or none. "Clicking an expression sets it as selected")
  // I'll keep it null initially or maybe the recommended one?
  // "Do NOT lock to the first expression" implies initial state might be none or just visual focus.
  // "Play and Save MUST operate on the selected expression" -> implies we need a selection to perform actions?
  // Or do we have buttons on each item?
  // The prompt says: "Play button (TTS)", "Save button" on EACH expression in "RESULT DISPLAY (CRITICAL)".
  // BUT "SELECTABLE EXPRESSIONS (BUG FIX)" says "Play and Save MUST operate on the selected expression".
  // This is contradictory. 
  // Interpretation: The main Play/Save buttons might be global/sticky? 
  // OR the buttons are on the card but only active when selected?
  // "Each expression MUST have: ... Play button (TTS), Save button" -> This suggests individual buttons.
  // "Play and Save MUST operate on the selected expression" -> This suggests there might be a BIG CTA or the individual buttons trigger selection + action.
  
  // Let's look at the screenshot.
  // Screenshot 2 shows "立即生成" button. 
  // It also shows bubbles. One bubble is highlighted (white bg vs gray?).
  // It doesn't show individual Play/Save buttons on the bubbles themselves in the screenshot, but the text requirement says "Each expression MUST have ... Play button ... Save button".
  
  // Wait, "SELECTABLE EXPRESSIONS (BUG FIX)" says "Play and Save MUST operate on the selected expression". 
  // This usually implies there are global Play/Save controls, OR clicking the specific button selects AND performs the action.
  
  // Let's follow "Each expression MUST have ... Play button ... Save button". 
  // AND "Clicking an expression sets it as selected".
  // I will make the whole row clickable to select.
  // And put Play/Save buttons on the row. Clicking them also selects the row.

  // Actually, looking at the requirement again:
  // "Each expression MUST have: ... Play button ... Save button"
  // "Play and Save MUST operate on the selected expression" -> This might mean if I click Play on Item A, Item A becomes selected and plays.
  
  const handleSelect = (id: string) => {
    onSelect(id);
  };

  const handlePlay = (e: React.MouseEvent, text: string, id: string) => {
    e.stopPropagation();
    handleSelect(id);
    speak(text);
  };

  const handleSave = (e: React.MouseEvent, expr: Expression) => {
    e.stopPropagation();
    handleSelect(expr.id);
    onSave(expr);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className={cn("p-4 rounded-lg border", scenario.color)}>
        <p className="text-sm font-medium opacity-90">
          {scenario.resultDescription}
        </p>
      </div>
      {!isSupported && (
        <p className="text-xs text-slate-500">你的浏览器不支持朗读功能</p>
      )}

      <div className="space-y-3">
        {expressions.map((expr) => {
          const isSelected = selectedResultId === expr.id;
          const key = `pair||${expr.text}`;
          const isSaved = savedKeys.includes(key);

          return (
            <div
              key={expr.id}
              onClick={() => handleSelect(expr.id)}
              className={cn(
                "relative p-4 rounded-xl border-2 transition-all cursor-pointer group",
                isSelected
                  ? "border-primary-500 bg-white shadow-md ring-1 ring-primary-500"
                  : "border-slate-100 bg-slate-50 hover:border-primary-200 hover:bg-white"
              )}
            >
              {expr.isRecommended && (
                <div className="absolute -top-3 left-4 bg-primary-600 text-white text-xs px-2 py-0.5 rounded-full font-bold">
                  推荐说法
                </div>
              )}

              <div className="flex justify-between items-start gap-3">
                <div className="flex-1 min-w-0">
                  <p className={cn("text-lg font-medium leading-relaxed break-words", isSelected ? "text-slate-900" : "text-slate-700")}>
                    {expr.text}
                  </p>
                  
                  <div className="mt-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-xs px-2.5 py-1 rounded-md font-medium border",
                        isSelected 
                          ? "bg-primary-50 border-primary-200 text-primary-700" 
                          : "bg-slate-50 border-slate-200 text-slate-600"
                      )}>
                        {expr.label}
                      </span>
                    </div>
                    {expr.explanation && (
                      <p className="text-sm text-slate-500 leading-snug">
                        💡 {expr.explanation}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions - Always visible or visible on hover/selection? 
                    Requirement: "Each expression MUST have ... Play button ... Save button"
                    I'll show them always but maybe lighter when not selected/hovered to reduce clutter.
                */}
                <div className="flex flex-col gap-2 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn("h-8 w-8 rounded-full", isSpeaking && isSelected ? "text-primary-600 bg-primary-50" : "text-slate-400 hover:text-primary-600 hover:bg-primary-50")}
                    onClick={(e) => handlePlay(e, expr.text, expr.id)}
                    title="Play pronunciation"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </Button>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn("h-8 w-8 rounded-full", isSaved ? "text-primary-600" : "text-slate-400 hover:text-primary-600 hover:bg-primary-50")}
                    onClick={(e) => handleSave(e, expr)}
                    title={isSaved ? "Saved" : "Save expression"}
                    disabled={isSaved}
                  >
                    {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
