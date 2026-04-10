'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { getSession } from '@/lib/db';
import type { CoachingSession, UtteranceCategory } from '@/types';
import Link from 'next/link';

const categoryColors: Record<UtteranceCategory, string> = {
  positive: 'bg-green-500',
  negative: 'bg-red-500',
  tactical: 'bg-blue-500',
  neutral: 'bg-gray-400',
};

const categoryLabels: Record<UtteranceCategory, string> = {
  positive: 'ポジティブ',
  negative: 'ネガティブ',
  tactical: '戦術指示',
  neutral: 'その他',
};

export default function ReportPage() {
  const params = useParams();
  const [session, setSession] = useState<CoachingSession | null>(null);
  const [filter, setFilter] = useState<UtteranceCategory | 'all'>('all');

  useEffect(() => {
    const id = params.id as string;
    getSession(id).then((s) => setSession(s ?? null));
  }, [params.id]);

  if (!session) {
    return <p className="text-center text-slate-500 mt-12">読み込み中...</p>;
  }

  const report = session.report;
  const filtered =
    filter === 'all'
      ? session.utterances
      : session.utterances.filter((u) => u.category === filter);

  const sortedUtterances = [...filtered].sort(
    (a, b) => a.startTime - b.startTime
  );

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-slate-500 hover:text-slate-700">
        ← 一覧に戻る
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border p-4">
        <h2 className="text-lg font-semibold">{session.title}</h2>
        <div className="flex gap-2 mt-1 text-xs text-slate-500">
          <span>{session.sport}</span>
          <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
            {session.ageCategory}
          </span>
          {session.opponentName && <span>vs {session.opponentName}</span>}
          <span>{new Date(session.date).toLocaleDateString('ja-JP')}</span>
        </div>
      </div>

      {report && (
        <>
          {/* Positive Rate */}
          <div className="bg-white rounded-xl shadow-sm border p-6 text-center">
            <p
              className={`text-5xl font-bold ${
                report.positiveRate >= 80
                  ? 'text-green-500'
                  : report.positiveRate >= 60
                  ? 'text-orange-500'
                  : 'text-red-500'
              }`}
            >
              {Math.round(report.positiveRate)}%
            </p>
            <p className="text-sm text-slate-500 mt-1">ポジティブ率</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2">
            <StatCard
              label="ポジティブ" count={report.positiveCount}
              color="text-green-600" bg="bg-green-50"
            />
            <StatCard
              label="ネガティブ" count={report.negativeCount}
              color="text-red-600" bg="bg-red-50"
            />
            <StatCard
              label="戦術指示" count={report.tacticalCount}
              color="text-blue-600" bg="bg-blue-50"
            />
            <StatCard
              label="その他" count={report.neutralCount}
              color="text-gray-600" bg="bg-gray-50"
            />
          </div>

          {/* Chart - simple bar */}
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <p className="text-sm font-medium text-slate-600 mb-3">発言分布</p>
            <div className="flex h-6 rounded-full overflow-hidden">
              <BarSegment
                ratio={report.positiveCount} total={totalCount(report)}
                color="bg-green-500" label="P"
              />
              <BarSegment
                ratio={report.negativeCount} total={totalCount(report)}
                color="bg-red-500" label="N"
              />
              <BarSegment
                ratio={report.tacticalCount} total={totalCount(report)}
                color="bg-blue-500" label="T"
              />
              <BarSegment
                ratio={report.neutralCount} total={totalCount(report)}
                color="bg-gray-300" label=""
              />
            </div>
            <div className="flex gap-4 mt-2 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-500" />ポジティブ
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500" />ネガティブ
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-blue-500" />戦術指示
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-gray-300" />その他
              </span>
            </div>
          </div>

          {/* Summary */}
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <p className="text-sm font-medium text-slate-600 mb-2">
              AI評価サマリー
            </p>
            <p className="text-sm leading-relaxed">{report.summary}</p>
          </div>

          {/* Improvements */}
          {report.improvementPoints.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border p-4">
              <p className="text-sm font-medium text-slate-600 mb-2">
                💡 改善ポイント
              </p>
              <ul className="space-y-2">
                {report.improvementPoints.map((p, i) => (
                  <li key={i} className="text-sm text-orange-700 flex gap-2">
                    <span>•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Highlights */}
          {report.highlightUtterances.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm border p-4">
              <p className="text-sm font-medium text-slate-600 mb-2">
                ✨ 良かった声かけ
              </p>
              <ul className="space-y-2">
                {report.highlightUtterances.map((h, i) => (
                  <li key={i} className="text-sm text-green-700">
                    「{h}」
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}

      {/* Utterance List */}
      <div className="bg-white rounded-xl shadow-sm border p-4">
        <div className="flex justify-between items-center mb-3">
          <p className="text-sm font-medium text-slate-600">発言一覧</p>
          <select
            value={filter}
            onChange={(e) =>
              setFilter(e.target.value as UtteranceCategory | 'all')
            }
            className="text-xs border rounded-lg px-2 py-1"
          >
            <option value="all">すべて</option>
            {(['positive', 'negative', 'tactical', 'neutral'] as const).map(
              (c) => (
                <option key={c} value={c}>
                  {categoryLabels[c]}
                </option>
              )
            )}
          </select>
        </div>
        <div className="space-y-1 max-h-96 overflow-y-auto">
          {sortedUtterances.map((u) => (
            <div key={u.id} className="flex items-start gap-2 py-1">
              <span className="text-xs text-slate-400 font-mono w-12 shrink-0">
                {formatTime(u.startTime)}
              </span>
              <span
                className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${categoryColors[u.category]}`}
              />
              <span className="text-sm">{u.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label, count, color, bg,
}: {
  label: string; count: number; color: string; bg: string;
}) {
  return (
    <div className={`${bg} rounded-lg p-3 text-center`}>
      <p className={`text-xl font-bold ${color}`}>{count}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}

function BarSegment({
  ratio, total, color,
}: {
  ratio: number; total: number; color: string; label: string;
}) {
  const pct = total > 0 ? (ratio / total) * 100 : 0;
  if (pct === 0) return null;
  return <div className={`${color}`} style={{ width: `${pct}%` }} />;
}

function totalCount(r: NonNullable<CoachingSession['report']>) {
  return r.positiveCount + r.negativeCount + r.tacticalCount + r.neutralCount;
}

function formatTime(seconds: number) {
  const min = Math.floor(seconds / 60);
  const sec = Math.floor(seconds % 60);
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}
