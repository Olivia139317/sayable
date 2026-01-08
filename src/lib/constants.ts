import { Scenario } from "@/types";

export const SCENARIOS: Scenario[] = [
  {
    id: 'classroom-discussion',
    label: '课堂讨论',
    description: '适用于研讨会、演讲和课堂参与',
    resultLabel: '结构最清晰',
    resultDescription: '当前场景：课堂讨论。以下表达更偏向清晰、完整，适合课堂发言。',
    color: 'bg-indigo-50 border-indigo-200 text-indigo-900',
  },
  {
    id: 'daily-conversation',
    label: '日常对话',
    description: '与朋友和同事的休闲对话',
    resultLabel: '更自然',
    resultDescription: '当前场景：日常对话。以下表达更偏向自然、轻松。',
    color: 'bg-green-50 border-green-200 text-green-900',
  },
  {
    id: 'polite-disagreement',
    label: '委婉拒绝',
    description: '表达不同意见而又不失礼貌',
    resultLabel: '最不冒犯',
    resultDescription: '当前场景：委婉拒绝。以下表达更偏向礼貌、不冒犯。',
    color: 'bg-orange-50 border-orange-200 text-orange-900',
  },
  {
    id: 'buying-time',
    label: '争取思考时间',
    description: '当你需要时间来思考如何回应时',
    resultLabel: '常用缓冲语',
    resultDescription: '当前场景：争取思考时间。以下表达用于缓冲和思考。',
    color: 'bg-rose-50 border-rose-200 text-rose-900',
  },
];

export const EXAMPLE_INPUTS = [
  "我部分同意你的观点，但我觉得这个问题有点复杂。",
  "这个怎么说呢，让我想一下。",
  "不好意思，我不太清楚你说的那个概念，可以再解释一下吗？"
];
