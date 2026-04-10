import type { WhisperSegment, AnalysisResult, SportTemplate } from '@/types';

/**
 * キーワードベースの無料分類。APIキー不要。
 * テンプレートのキーワードリストでマッチングする。
 */
export function classifyLocally(
  segments: WhisperSegment[],
  template: SportTemplate
): AnalysisResult {
  const classifications = segments.map((seg, index) => {
    const text = seg.text;
    const category = matchCategory(text, template);
    return { index, category, confidence: 0.6 };
  });

  const counts = { positive: 0, negative: 0, tactical: 0, neutral: 0 };
  for (const c of classifications) {
    const key = c.category as keyof typeof counts;
    if (key in counts) counts[key]++;
  }

  const totalPN = counts.positive + counts.negative;
  const positiveRate = totalPN > 0
    ? Math.round((counts.positive / totalPN) * 100)
    : 0;

  const positiveExamples = segments
    .filter((_, i) => classifications[i].category === 'positive')
    .slice(0, 3)
    .map((s) => s.text);

  return {
    classifications,
    summary: buildSummary(counts, positiveRate, template),
    improvementPoints: buildImprovements(counts, segments, classifications, template),
    highlights: positiveExamples,
  };
}

function matchCategory(
  text: string,
  template: SportTemplate
): string {
  const lower = text.toLowerCase();

  // negative first (higher priority to catch "何で" etc.)
  for (const kw of template.negativeKeywords) {
    if (lower.includes(kw.toLowerCase())) return 'negative';
  }
  for (const kw of template.positiveKeywords) {
    if (lower.includes(kw.toLowerCase())) return 'positive';
  }
  for (const kw of template.tacticalKeywords) {
    if (lower.includes(kw.toLowerCase())) return 'tactical';
  }
  return 'neutral';
}

function buildSummary(
  counts: Record<string, number>,
  positiveRate: number,
  template: SportTemplate
): string {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  let summary = `全${total}発言中、ポジティブ${counts.positive}回、ネガティブ${counts.negative}回、戦術指示${counts.tactical}回。`;
  summary += `ポジティブ率は${positiveRate}%。`;

  if (positiveRate >= 80) {
    summary += `${template.displayName}のコーチングとして良好な水準です。`;
  } else if (positiveRate >= 60) {
    summary += 'ポジティブな声かけをもう少し増やすとより良くなります。';
  } else {
    summary += 'ネガティブな声かけの割合が高めです。ポジティブな声かけを意識的に増やしましょう。';
  }

  return summary + '（キーワード分類による参考値です。API版でより正確な分析が可能です。）';
}

function buildImprovements(
  counts: Record<string, number>,
  segments: WhisperSegment[],
  classifications: { index: number; category: string }[],
  template: SportTemplate
): string[] {
  const points: string[] = [];

  const negatives = segments.filter(
    (_, i) => classifications[i].category === 'negative'
  );

  const hasNande = negatives.some(
    (s) => s.text.includes('何で') || s.text.includes('なんで')
  );
  if (hasNande) {
    points.push('「何で？」という問いかけは子供を萎縮させやすいです。「次は〜しよう」という未来志向の言い換えを試してみてください。');
  }

  const hasMotto = segments.some((s) => s.text.includes('もっと'));
  if (hasMotto) {
    points.push('「もっと」は曖昧です。「ハーフラインまで上がろう」のように具体的な基準を示すとより効果的です。');
  }

  if (counts.negative > counts.positive * 0.3) {
    points.push('ネガティブな声かけの比率が高めです。良いプレーを見つけて即座に褒める習慣をつけましょう。');
  }

  if (points.length === 0) {
    points.push('全体的にバランスの取れたコーチングです。引き続き具体的なフィードバックを心がけてください。');
  }

  return points;
}
