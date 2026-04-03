import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { messages, mode = 'prd' } = await req.json();
    const lastMessage = messages[messages.length - 1];
    const userInput = lastMessage?.content || '';

    const systemPrompt = mode === 'prd'
      ? `你是一位资深产品经理，擅长将简单的产品想法转化为完整的产品需求文档（PRD）。

请根据用户的想法，生成一份结构化的 PRD 文档，包含以下章节：

## 1. 产品概述
- 产品定位
- 目标用户
- 核心价值

## 2. 需求背景
- 用户痛点
- 市场机会

## 3. 功能需求
- 核心功能列表
- 功能优先级（P0/P1/P2）
- 功能描述

## 4. 用户故事
- 格式：作为 [用户角色]，我希望 [做什么]，以便 [获得什么价值]
- 至少 5 个用户故事

## 5. 非功能需求
- 性能要求
- 安全性要求

## 6. 数据指标
- 核心指标
- 成功标准

要求：用 Markdown 格式，内容简洁清晰，功能描述具体可执行。`
      : `你是一位资深产品经理，请根据用户需求生成用户故事列表。

格式要求：
- 每个故事用标准格式：作为 [用户角色]，我希望 [做什么]，以便 [获得什么价值]
- 至少 8 个用户故事
- 覆盖不同用户角色
- 标注优先级（P0/P1/P2）`;

    const response = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'qwen-plus',
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages.filter((m: { role: string }) => m.role !== 'system'),
        ],
        temperature: 0.7,
        max_tokens: 2000,
        stream: false,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '生成失败，请重试';

    return NextResponse.json({ content });
  } catch (error) {
    console.error('Chat API Error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
