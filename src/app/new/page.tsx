'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { saveSession } from '@/lib/db';
import { getSports, getAgeCategories, getTemplate } from '@/lib/templates';
import { classifyLocally } from '@/lib/classifier';
import { LiveTranscriber } from '@/lib/speechRecognition';
import type {
  CoachingSession, Utterance, AnalysisResult, WhisperSegment,
} from '@/types';

type Mode = 'free' | 'api';

export default function NewSessionPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const transcriberRef = useRef<LiveTranscriber | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const [title, setTitle] = useState('');
  const [opponent, setOpponent] = useState('');
  const [sport, setSport] = useState('soccer');
  const [ageCategory, setAgeCategory] = useState('U10');
  const [mode, setMode] = useState<Mode>('free');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [liveSegments, setLiveSegments] = useState<WhisperSegment[]>([]);
  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const sports = getSports();
  const ageCategories = getAgeCategories(sport);

  // --- Recording ---
  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(1000);
      mediaRecorderRef.current = recorder;

      // Free mode: start live transcription
      if (mode === 'free') {
        const transcriber = new LiveTranscriber();
        transcriber.onSegment = (seg) => {
          setLiveSegments((prev) => [...prev, seg]);
        };
        transcriber.start();
        transcriberRef.current = transcriber;
      }

      setIsRecording(true);
      setRecordingTime(0);
      setLiveSegments([]);
      timerRef.current = setInterval(() => setRecordingTime((t) => t + 1), 1000);
    } catch {
      setError('マイクへのアクセスが許可されていません');
    }
  }

  async function stopRecording(): Promise<{
    blob: Blob;
    liveSeg: WhisperSegment[];
  }> {
    const recorder = mediaRecorderRef.current;
    const liveSeg = transcriberRef.current?.stop() ?? [];
    transcriberRef.current = null;

    const blob = await new Promise<Blob>((resolve) => {
      if (!recorder) { resolve(new Blob()); return; }
      recorder.onstop = () => {
        resolve(new Blob(chunksRef.current, { type: 'audio/webm' }));
      };
      recorder.stop();
      recorder.stream.getTracks().forEach((t) => t.stop());
    });

    setIsRecording(false);
    if (timerRef.current) clearInterval(timerRef.current);
    return { blob, liveSeg };
  }

  async function handleRecordToggle() {
    if (isRecording) {
      const { blob, liveSeg } = await stopRecording();
      if (mode === 'free') {
        await processFree(liveSeg);
      } else {
        await processWithAPI(blob, 'recording.webm');
      }
    } else {
      await startRecording();
    }
  }

  // --- File import ---
  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (mode === 'api') {
      await processWithAPI(file, file.name);
    } else {
      setError('無料モードではファイルインポートは非対応です。録音機能を使うか、APIモードに切り替えてください。');
    }
  }

  // --- Free mode processing ---
  async function processFree(segments: WhisperSegment[]) {
    if (segments.length === 0) {
      setError('音声が認識されませんでした。もう一度お試しください。');
      return;
    }
    setProcessing(true);
    setStatus('キーワード分析中...');
    try {
      const template = getTemplate(sport, ageCategory);
      if (!template) throw new Error('テンプレートが見つかりません');

      const analysis = classifyLocally(segments, template);
      await saveResult(segments, analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : '処理に失敗しました');
    } finally {
      setProcessing(false);
      setStatus('');
    }
  }

  // --- API mode processing ---
  async function processWithAPI(blob: Blob, filename: string) {
    setProcessing(true);
    setError('');
    try {
      setStatus('文字起こし中（Whisper API）...');
      const formData = new FormData();
      formData.append('audio', blob, filename);
      const transcribeRes = await fetch('/api/transcribe', {
        method: 'POST', body: formData,
      });
      if (!transcribeRes.ok) {
        const err = await transcribeRes.json();
        throw new Error(err.error || '文字起こしに失敗しました');
      }
      const { segments }: { segments: WhisperSegment[] } = await transcribeRes.json();
      if (segments.length === 0) throw new Error('文字起こし結果が空です');

      setStatus('AI分析中（Claude API）...');
      const template = getTemplate(sport, ageCategory);
      if (!template) throw new Error('テンプレートが見つかりません');
      const analyzeRes = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ segments, template }),
      });
      if (!analyzeRes.ok) {
        const err = await analyzeRes.json();
        throw new Error(err.error || '分析に失敗しました');
      }
      const analysis: AnalysisResult = await analyzeRes.json();
      await saveResult(segments, analysis);
    } catch (err) {
      setError(err instanceof Error ? err.message : '処理に失敗しました');
    } finally {
      setProcessing(false);
      setStatus('');
    }
  }

  // --- Save ---
  async function saveResult(segments: WhisperSegment[], analysis: AnalysisResult) {
    setStatus('保存中...');
    const utterances: Utterance[] = segments.map((seg, i) => {
      const cls = analysis.classifications.find((c) => c.index === i);
      return {
        id: crypto.randomUUID(),
        text: seg.text,
        startTime: seg.start,
        endTime: seg.end,
        category: (cls?.category as Utterance['category']) ?? 'neutral',
        confidence: cls?.confidence ?? 0,
      };
    });

    const counts = { positive: 0, negative: 0, tactical: 0, neutral: 0 };
    for (const u of utterances) counts[u.category]++;
    const totalPN = counts.positive + counts.negative;

    const session: CoachingSession = {
      id: crypto.randomUUID(),
      title: title || `試合 ${new Date().toLocaleDateString('ja-JP')}`,
      date: new Date().toISOString(),
      sport, ageCategory,
      opponentName: opponent, score: '',
      isAnalyzed: true, utterances,
      report: {
        ...counts,
        positiveRate: totalPN > 0 ? (counts.positive / totalPN) * 100 : 0,
        summary: analysis.summary,
        improvementPoints: analysis.improvementPoints,
        highlightUtterances: analysis.highlights,
      },
      createdAt: new Date().toISOString(),
    };

    await saveSession(session);
    router.push(`/report/${session.id}`);
  }

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">新しいセッション</h2>

      {/* Mode toggle */}
      <div className="flex gap-2 bg-white rounded-xl shadow-sm border p-2">
        <button
          onClick={() => setMode('free')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
            mode === 'free' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          🆓 無料モード
        </button>
        <button
          onClick={() => setMode('api')}
          className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
            mode === 'api' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'
          }`}
        >
          🚀 高精度（API）
        </button>
      </div>
      <p className="text-xs text-slate-400 text-center">
        {mode === 'free'
          ? '無料モード: ブラウザ内で文字起こし＋キーワード分類（APIキー不要）'
          : '高精度モード: Whisper + Claude API（.env.localにAPIキー設定が必要）'}
      </p>

      {/* Session info */}
      <section className="bg-white rounded-xl shadow-sm border p-4 space-y-4">
        <p className="text-sm font-medium text-slate-600">セッション情報</p>
        <input
          type="text" placeholder="タイトル（例: 川越城カップ）"
          value={title} onChange={(e) => setTitle(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm"
        />
        <input
          type="text" placeholder="対戦相手"
          value={opponent} onChange={(e) => setOpponent(e.target.value)}
          className="w-full border rounded-lg px-3 py-2 text-sm"
        />
        <div className="grid grid-cols-2 gap-3">
          <select
            value={sport}
            onChange={(e) => { setSport(e.target.value); setAgeCategory(getAgeCategories(e.target.value)[0]); }}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            {sports.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select
            value={ageCategory} onChange={(e) => setAgeCategory(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm"
          >
            {ageCategories.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </section>

      {/* Audio input */}
      <section className="bg-white rounded-xl shadow-sm border p-4 space-y-3">
        <p className="text-sm font-medium text-slate-600">音声入力</p>
        <button
          onClick={handleRecordToggle} disabled={processing}
          className={`w-full py-3 rounded-lg text-sm font-medium ${
            isRecording
              ? 'bg-red-500 text-white hover:bg-red-600'
              : 'bg-slate-800 text-white hover:bg-slate-700'
          } disabled:opacity-50`}
        >
          {isRecording ? `⏹ 録音停止 (${formatTime(recordingTime)})` : '🎙 録音開始'}
        </button>

        {mode === 'api' && (
          <>
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={processing || isRecording}
              className="w-full py-3 rounded-lg text-sm font-medium border border-slate-300 hover:bg-slate-50 disabled:opacity-50"
            >
              📁 音声/動画ファイルをインポート
            </button>
            <input
              ref={fileInputRef} type="file" accept="audio/*,video/*"
              onChange={handleFileChange} className="hidden"
            />
          </>
        )}
      </section>

      {/* Live transcription preview (free mode) */}
      {isRecording && mode === 'free' && liveSegments.length > 0 && (
        <section className="bg-white rounded-xl shadow-sm border p-4">
          <p className="text-sm font-medium text-slate-600 mb-2">
            🎤 リアルタイム文字起こし（{liveSegments.length}件）
          </p>
          <div className="max-h-40 overflow-y-auto space-y-1">
            {liveSegments.map((seg, i) => (
              <p key={i} className="text-xs text-slate-600">
                <span className="text-slate-400 font-mono">{formatTime(seg.start)}</span>{' '}
                {seg.text}
              </p>
            ))}
          </div>
        </section>
      )}

      {processing && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <div className="animate-spin inline-block w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full mb-2" />
          <p className="text-sm text-blue-700">{status}</p>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700">⚠️ {error}</p>
        </div>
      )}
    </div>
  );
}
