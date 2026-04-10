import { NextRequest, NextResponse } from 'next/server';
import type { WhisperSegment, SportTemplate } from '@/types';

interface AnalyzeBody {
  segments: WhisperSegment[];
  template: SportTemplate;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEY not configured' },
      { status: 500 }
    );
  }

  const body: AnalyzeBody = await request.json();
  const { segments, template } = body;

  const utteranceList = segments
    .map((seg, i) => {
      const min = Math.floor(seg.start / 60);
      const sec = Math.floor(seg.start % 60);
      const ts = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
      return `[${i}] [${ts}] ${seg.text}`;
    })
    .join('\n');

  const prompt = buildPrompt(utteranceList, template);

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    return NextResponse.json(
      { error: `Claude API error: ${errorText}` },
      { status: response.status }
    );
  }

  const result = await response.json();
  const text = result.content?.[0]?.text ?? '';
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    return NextResponse.json(
      { error: 'Failed to parse analysis result' },
      { status: 500 }
    );
  }

  return NextResponse.json(JSON.parse(jsonMatch[0]));
}

function buildPrompt(utterances: string, template: SportTemplate): string {
  return `あなたはスポーツコーチングの専門家です。
以下のコーチの試合中の発言を分析してください。

## スポーツ・年代
${template.displayName}

## 評価基準
${template.evaluationPrompt}

## ガイドライン
- ${template.guidelines.join('\n- ')}

## 発言一覧
${utterances}

## 出力形式（JSON）
以下のJSON形式で出力してください。他のテキストは含めないでください。
{
  "classifications": [
    {"index": 0, "category": "positive|negative|tactical|neutral", "confidence": 0.0-1.0}
  ],
  "summary": "全体評価（3-5文）",
  "improvementPoints": ["改善点1", "改善点2", "改善点3"],
  "highlights": ["良かった発言の引用1", "良かった発言の引用2"]
}`;
}
