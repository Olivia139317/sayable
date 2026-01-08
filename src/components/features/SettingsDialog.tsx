"use client";

import { useState, useEffect } from "react";
import { Settings, X, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LLMConfig } from "@/lib/llm";
import { useLocalStorage } from "@/hooks/use-local-storage";

interface SettingsDialogProps {
  onConfigChange: (config: LLMConfig) => void;
}

export function SettingsDialog({ onConfigChange }: SettingsDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  // Default to empty strings so backend defaults (env vars) are used
  const [config, setConfig] = useLocalStorage<LLMConfig>("sayable_llm_config", {
    apiKey: "",
    baseURL: "",
    model: ""
  });
  
  const [showApiKey, setShowApiKey] = useState(false);
  const [tempConfig, setTempConfig] = useState<LLMConfig>(config);

  // Sync tempConfig with stored config when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTempConfig(config);
    }
  }, [isOpen, config]);

  const handleSave = () => {
    setConfig(tempConfig);
    onConfigChange(tempConfig);
    setIsOpen(false);
  };

  const handleReset = () => {
    const defaultConfig = {
      apiKey: "",
      baseURL: "",
      model: ""
    };
    setTempConfig(defaultConfig);
  };

  if (!isOpen) {
    return (
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={() => setIsOpen(true)}
        className="text-slate-500 hover:text-slate-700"
        title="设置 API"
      >
        <Settings className="w-5 h-5" />
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary-600" />
            AI 模型设置
          </h3>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              API Key <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                value={tempConfig.apiKey}
                onChange={(e) => setTempConfig({ ...tempConfig, apiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all pr-10"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-slate-500">
              留空则使用系统默认配置 (DeepSeek)
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Base URL
            </label>
            <input
              type="text"
              value={tempConfig.baseURL}
              onChange={(e) => setTempConfig({ ...tempConfig, baseURL: e.target.value })}
              placeholder="https://api.openai.com/v1"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
            <p className="text-xs text-slate-500">
              留空则使用系统默认配置
            </p>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">
              Model Name
            </label>
            <input
              type="text"
              value={tempConfig.model}
              onChange={(e) => setTempConfig({ ...tempConfig, model: e.target.value })}
              placeholder="gpt-3.5-turbo"
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all"
            />
             <p className="text-xs text-slate-500">
              留空则使用系统默认配置
            </p>
          </div>
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
          <Button 
            variant="ghost" 
            onClick={handleReset}
            className="text-slate-500 hover:text-slate-700"
          >
            重置默认
          </Button>
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setIsOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>
              保存设置
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
