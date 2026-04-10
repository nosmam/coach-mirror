# Coach Mirror 🪞

コーチの声かけをAIで可視化し、スポーツ別の育成指針に基づいて改善ポイントを提示するWebアプリ（PWA）。

## Features

- 🎙 リアルタイム録音（ブラウザ内）
- 📁 音声/動画ファイルインポート
- 🗣 Whisper API による高精度日本語文字起こし
- 🤖 Claude API による発言分類（ポジティブ/ネガティブ/戦術指示）
- ⚽ スポーツ別・年代別の評価テンプレート（サッカー U6〜大人）
- 📊 試合別レポート（ポジティブ率、改善ポイント、良かった声かけ）
- 📱 PWA対応（iPhoneのホーム画面に追加してアプリとして使用可能）

## Tech Stack

- Next.js 14 + TypeScript + Tailwind CSS
- MediaRecorder API（ブラウザ録音）
- Whisper API（OpenAI）
- Claude API（Anthropic）
- IndexedDB（idb）でローカルデータ保存

## Setup

```bash
cd coach-mirror
npm install
```

`.env.local` にAPIキーを設定:
```
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
```

開発サーバー起動:
```bash
npm run dev
```

http://localhost:3000 でアクセス。

## Deploy

Vercelにデプロイ（推奨）:
```bash
npx vercel
```

環境変数 `OPENAI_API_KEY` と `ANTHROPIC_API_KEY` をVercelのダッシュボードで設定。

## Project Structure

```
coach-mirror/
├── src/
│   ├── app/
│   │   ├── layout.tsx          # レイアウト（ヘッダー）
│   │   ├── page.tsx            # ホーム（セッション一覧）
│   │   ├── new/page.tsx        # 新規セッション（録音/インポート）
│   │   ├── report/[id]/page.tsx # レポート表示
│   │   ├── api/transcribe/     # Whisper API proxy
│   │   └── api/analyze/        # Claude API proxy
│   ├── lib/
│   │   ├── db.ts               # IndexedDB (idb)
│   │   └── templates.ts        # スポーツ別評価テンプレート
│   └── types/index.ts          # TypeScript型定義
├── public/manifest.json        # PWA manifest
└── .env.local                  # APIキー（Git管理外）
```
