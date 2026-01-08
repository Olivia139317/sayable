"use client";

import { SavedList } from "@/components/features/SavedList";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { SavedItem } from "@/types";

export default function SavedPage() {
  const [savedItems, setSavedItems] = useLocalStorage<SavedItem[]>("sayable_saved", []);

  const handleDelete = (id: string) => {
    setSavedItems(prev => prev.filter(item => item.id !== id));
  };

  const handleBatchDelete = (ids: string[]) => {
    setSavedItems(prev => prev.filter(item => !ids.includes(item.id)));
  };

  return (
    <div className="container max-w-2xl mx-auto px-4 py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold text-slate-900">我的收藏</h1>
        <p className="text-slate-500">这里是你按场景分类的个人表达库。</p>
      </div>

      <SavedList items={savedItems} onDelete={handleDelete} onDeleteBatch={handleBatchDelete} />
    </div>
  );
}
