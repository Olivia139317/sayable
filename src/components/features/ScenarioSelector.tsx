import { SCENARIOS } from "@/lib/constants";
import { ScenarioId } from "@/types";
import { cn } from "@/lib/utils";

interface ScenarioSelectorProps {
  selectedId: ScenarioId;
  onSelect: (id: ScenarioId) => void;
}

export function ScenarioSelector({ selectedId, onSelect }: ScenarioSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-600 text-white font-bold text-lg">
          1
        </div>
        <h2 className="text-xl font-bold text-slate-900">选择一个口语场景</h2>
      </div>
      
      <div className="grid gap-3 sm:grid-cols-1 md:grid-cols-2">
        {SCENARIOS.map((scenario) => {
          const isSelected = selectedId === scenario.id;
          return (
            <button
              key={scenario.id}
              onClick={() => onSelect(scenario.id)}
              className={cn(
                "flex flex-col items-start p-4 rounded-xl border-2 transition-all text-left w-full",
                isSelected
                  ? "border-primary-500 bg-primary-50/50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              <span className={cn(
                "font-bold text-lg mb-1",
                isSelected ? "text-primary-900" : "text-slate-900"
              )}>
                {scenario.label}
              </span>
              <span className={cn(
                "text-sm",
                isSelected ? "text-primary-700" : "text-slate-500"
              )}>
                {scenario.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
