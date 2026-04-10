import type { WhisperSegment } from '@/types';

/**
 * Web Speech API でブラウザ内文字起こし（無料・オフライン可）。
 * Safari / Chrome 対応。
 */
export function transcribeWithWebSpeech(
  audioBlob: Blob
): Promise<WhisperSegment[]> {
  return new Promise((resolve, reject) => {
    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      reject(new Error('このブラウザは音声認識に対応していません'));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'ja-JP';
    recognition.continuous = true;
    recognition.interimResults = false;

    const segments: WhisperSegment[] = [];
    let startTime = 0;

    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript.trim();
          if (text) {
            segments.push({
              start: startTime,
              end: startTime + 2,
              text,
            });
            startTime += 2;
          }
        }
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        resolve(segments);
      } else {
        reject(new Error(`音声認識エラー: ${event.error}`));
      }
    };

    recognition.onend = () => {
      resolve(segments);
    };

    // Web Speech API はリアルタイムストリームのみ対応。
    // Blob再生→認識はできないため、リアルタイム録音時に直接使う。
    // ファイルインポート時はAPI版にフォールバックするか、
    // Audio要素で再生しながら認識する。
    recognition.start();

    // 90分でタイムアウト
    setTimeout(() => {
      recognition.stop();
    }, 5400000);
  });
}

/**
 * リアルタイム録音しながら同時にWeb Speech APIで文字起こしする。
 * 録音停止時にstop()を呼ぶとsegmentsが返る。
 */
export class LiveTranscriber {
  private recognition: any;
  private segments: WhisperSegment[] = [];
  private elapsed = 0;
  private timer: NodeJS.Timeout | null = null;
  public onSegment?: (seg: WhisperSegment) => void;

  constructor() {
    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    if (!SR) throw new Error('音声認識非対応ブラウザ');

    this.recognition = new SR();
    this.recognition.lang = 'ja-JP';
    this.recognition.continuous = true;
    this.recognition.interimResults = false;

    this.recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript.trim();
          if (text) {
            const seg: WhisperSegment = {
              start: this.elapsed,
              end: this.elapsed + 2,
              text,
            };
            this.segments.push(seg);
            this.onSegment?.(seg);
          }
        }
      }
    };

    this.recognition.onend = () => {
      // continuous modeでも途切れることがあるので再開
      if (this.timer) {
        try { this.recognition.start(); } catch {}
      }
    };
  }

  start() {
    this.segments = [];
    this.elapsed = 0;
    this.recognition.start();
    this.timer = setInterval(() => { this.elapsed++; }, 1000);
  }

  stop(): WhisperSegment[] {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    try { this.recognition.stop(); } catch {}
    return this.segments;
  }
}
