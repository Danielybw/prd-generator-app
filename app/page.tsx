'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [mode, setMode] = useState<'prd' | 'story'>('prd');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Array<{ id: string; input: string; output: string; timestamp: number }>>([]);

  // 加载历史记录
  useEffect(() => {
    const saved = localStorage.getItem('prd-history');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  // 保存历史记录
  const saveToHistory = (input: string, output: string) => {
    const newHistory = [
      { id: Date.now().toString(), input, output, timestamp: Date.now() },
      ...history,
    ].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('prd-history', JSON.stringify(newHistory));
  };

  // 提交生成
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    setIsLoading(true);
    setError('');
    setOutput('');

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'user', content: input }],
          mode,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '生成失败');
      }

      const data = await response.json();
      setOutput(data.content);
      saveToHistory(input, data.content);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  // 复制功能
  const copyToClipboard = async () => {
    if (output) {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // 清空历史
  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('prd-history');
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            📝 AI 产品经理平台
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            一句话生成完整 PRD 文档
          </p>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* 模式切换 */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setMode('prd')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              mode === 'prd'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100'
            }`}
          >
            📄 PRD 生成
          </button>
          <button
            onClick={() => setMode('story')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              mode === 'story'
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100'
            }`}
          >
            📖 用户故事
          </button>
        </div>

        {/* 输入区域 */}
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-4">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === 'prd'
                  ? '请输入你的产品想法，例如：我想做一个面向自由职业者的时间管理 APP，帮助他们更好地跟踪项目时间和收入...'
                  : '请输入产品描述，我将生成用户故事列表...'
              }
              className="w-full h-32 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
            />
            <div className="flex justify-between items-center mt-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {mode === 'prd' ? '生成完整 PRD 文档' : '生成用户故事列表'}
              </p>
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                {isLoading ? '生成中...' : '生成'}
              </button>
            </div>
          </div>
        </form>

        {/* 错误提示 */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <p className="text-red-600 dark:text-red-400">❌ {error}</p>
          </div>
        )}

        {/* 输出区域 */}
        {output && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border mb-6">
            <div className="border-b px-4 py-3 flex justify-between items-center">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                {mode === 'prd' ? '📄 PRD 文档' : '📖 用户故事'}
              </h2>
              <button
                onClick={copyToClipboard}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition"
              >
                {copied ? '✅ 已复制' : '📋 复制'}
              </button>
            </div>
            <div className="p-4">
              <div className="prose dark:prose-invert max-w-none whitespace-pre-wrap text-gray-900 dark:text-white">
                {output}
              </div>
            </div>
          </div>
        )}

        {/* 历史记录 */}
        {history.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border">
            <div className="border-b px-4 py-3 flex justify-between items-center">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                📜 历史记录
              </h2>
              <button
                onClick={clearHistory}
                className="px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition"
              >
                清空
              </button>
            </div>
            <div className="divide-y">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                >
                  <p className="text-sm text-gray-900 dark:text-white line-clamp-2">
                    {item.input}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {new Date(item.timestamp).toLocaleString('zh-CN')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
