'use client';

import { useEffect, useState } from 'react';
import { getAllSessions, deleteSession } from '@/lib/db';
import type { CoachingSession } from '@/types';
import Link from 'next/link';

export default function HomePage() {
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllSessions().then((s) => {
      setSessions(s);
      setLoading(false);
    });
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm('このセッションを削除しますか？')) return;
    await deleteSession(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  if (loading) {
    return <p className="text-center text-slate-500 mt-12">読み込み中...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">セッション一覧</h2>
        <Link
          href="/new"
          className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm hover:bg-slate-700"
        >
          ＋ 新規セッション
        </Link>
      </div>

      {sessions.length === 0 ? (
        <div className="text-center py-16 space-y-4">
          <p className="text-4xl">🪞</p>
          <p className="text-slate-500">まだセッションがありません</p>
          <p className="text-slate-400 text-sm">
            試合の音声を録音・インポートしてコーチングを分析しましょう
          </p>
          <Link
            href="/new"
            className="inline-block bg-slate-800 text-white px-6 py-2 rounded-lg hover:bg-slate-700"
          >
            はじめる
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              onDelete={() => handleDelete(session.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function SessionCard({
  session,
  onDelete,
}: {
  session: CoachingSession;
  onDelete: () => void;
}) {
  return (
    <div className="bg-white rounded-xl shadow-sm border p-4">
      <div className="flex justify-between items-start">
        <Link href={`/report/${session.id}`} className="flex-1">
          <p className="font-semibold">{session.title}</p>
          <div className="flex gap-2 mt-1 text-xs text-slate-500">
            <span>{session.sport}</span>
            <span className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
              {session.ageCategory}
            </span>
            <span>{new Date(session.date).toLocaleDateString('ja-JP')}</span>
          </div>
          {session.report && (
            <div className="flex gap-3 mt-2 text-xs">
              <span className="text-green-600">
                👍 {Math.round(session.report.positiveRate)}%
              </span>
              <span className="text-green-600">
                ＋{session.report.positiveCount}
              </span>
              <span className="text-red-500">
                −{session.report.negativeCount}
              </span>
              <span className="text-blue-500">
                🎯{session.report.tacticalCount}
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={onDelete}
          className="text-slate-300 hover:text-red-500 text-sm ml-2"
          aria-label="削除"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
