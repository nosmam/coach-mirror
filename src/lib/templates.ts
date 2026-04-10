import type { SportTemplate } from '@/types';

export const sportTemplates: SportTemplate[] = [
  {
    sport: 'soccer', ageCategory: 'U6', displayName: 'サッカー U6（キッズ）',
    guidelines: ['サッカーを楽しむことが最優先', '勝敗よりも体を動かす喜びを重視', '否定的な声かけは厳禁', '名前を呼んで褒める'],
    positiveKeywords: ['いいよ','ナイス','すごい','上手','OK','オッケー','やった','頑張','グッド','最高'],
    negativeKeywords: ['何で','なんで','ダメ','違う','しっかり','ちゃんと'],
    tacticalKeywords: ['ボール','パス','シュート','ドリブル','走'],
    evaluationPrompt: 'U6年代（5-6歳）のサッカーコーチングを評価してください。JFA育成指針に基づき、「サッカーを好きにさせる」ことが最優先です。楽しさ・褒める声かけ・安心できる環境作りを重視して評価してください。',
  },
  {
    sport: 'soccer', ageCategory: 'U8', displayName: 'サッカー U8',
    guidelines: ['サッカーを好きにさせることが最優先', 'ボールに触れる楽しさを重視', '失敗を恐れない環境づくり', '個人の成長を認める声かけ'],
    positiveKeywords: ['いいよ','ナイス','すごい','上手','OK','オッケー','やった','頑張','グッド','最高','いいパス','いいシュート'],
    negativeKeywords: ['何で','なんで','ダメ','違う','しっかり','ちゃんと','もっと'],
    tacticalKeywords: ['ボール','パス','シュート','ドリブル','走','蹴'],
    evaluationPrompt: 'U8年代（7-8歳）のサッカーコーチングを評価してください。ボールに触れる楽しさと個人技術の芽生えを大切にする年代です。チャレンジを促す声かけと成功体験の積み重ねを重視して評価してください。',
  },
  {
    sport: 'soccer', ageCategory: 'U10', displayName: 'サッカー U10',
    guidelines: ['サッカーを好きにさせることが最優先', '失敗を恐れない環境づくり', '考えるきっかけを与える問いかけ', '具体的なフィードバック', '「何で？」より「次はこうしよう」'],
    positiveKeywords: ['いいよ','ナイス','すごい','上手','OK','オッケー','やった','頑張','グッド','最高','いいパス','いいディフェンス','考えて'],
    negativeKeywords: ['何で','なんで','ダメ','違う','しっかり','ちゃんと','もっと'],
    tacticalKeywords: ['ボール','パス','シュート','ドリブル','走','上がれ','前から','マーク','ライン','サイド','プレス','クリア'],
    evaluationPrompt: 'U10年代（9-10歳）のサッカーコーチングを評価してください。JFA育成指針に基づき、「サッカーを好きにさせる」ことが最優先です。戦術指示は具体的か、「何で？」ではなく未来志向の声かけができているか、「もっと」の代わりに具体的な基準を示せているかを評価してください。ビジャレアルの3分類（アティチュード/アプティチュード/ビーイング）の観点も含めてください。',
  },
  {
    sport: 'soccer', ageCategory: 'U12', displayName: 'サッカー U12',
    guidelines: ['個人技術の向上とグループ戦術の導入', '考える力を育てる問いかけ', 'ポジショニングの理解を促す', 'チームワークの大切さを伝える'],
    positiveKeywords: ['いいよ','ナイス','上手','OK','やった','頑張','グッド','いい判断','いいポジション','考えて'],
    negativeKeywords: ['何で','なんで','ダメ','違う','しっかり','ちゃんと'],
    tacticalKeywords: ['ボール','パス','シュート','ドリブル','上がれ','前から','マーク','ライン','サイド','プレス','クリア','ポジション','スペース','切り替え','カバー'],
    evaluationPrompt: 'U12年代（11-12歳）のサッカーコーチングを評価してください。ゴールデンエイジと呼ばれ技術習得の最適期です。個人技術の向上を促しつつ、グループ戦術の理解を深める声かけができているかを評価してください。',
  },
  {
    sport: 'soccer', ageCategory: 'U15', displayName: 'サッカー U15（ジュニアユース）',
    guidelines: ['戦術理解の深化', '自主性・判断力の育成', 'メンタル面のサポート', '個人の役割とチーム戦術の両立'],
    positiveKeywords: ['いいよ','ナイス','OK','いい判断','いいポジション','考えて','切り替え','集中'],
    negativeKeywords: ['何で','なんで','ダメ','違う'],
    tacticalKeywords: ['ポジション','スペース','切り替え','カバー','プレス','ライン','ビルドアップ','サポート','マーク','インターセプト','トランジション'],
    evaluationPrompt: 'U15年代（13-15歳）のサッカーコーチングを評価してください。戦術的な指示の質と量のバランス、自主性を尊重した声かけ、メンタル面への配慮ができているかを評価してください。',
  },
  {
    sport: 'soccer', ageCategory: 'U18', displayName: 'サッカー U18（ユース）',
    guidelines: ['高度な戦術理解と実行', '自立した選手の育成', '試合状況に応じた判断力', 'リーダーシップの育成'],
    positiveKeywords: ['いいよ','ナイス','OK','いい判断','集中','切り替え'],
    negativeKeywords: ['ダメ','違う'],
    tacticalKeywords: ['ポジション','スペース','切り替え','カバー','プレス','ライン','ビルドアップ','サポート','インターセプト','トランジション','コンパクト','プログレッション'],
    evaluationPrompt: 'U18年代（16-18歳）のサッカーコーチングを評価してください。大人のサッカーに近い戦術レベルが求められます。選手の自立を促しつつ、高度な戦術指示の質を評価してください。',
  },
  {
    sport: 'soccer', ageCategory: 'Adult', displayName: 'サッカー 大人（シニア含む）',
    guidelines: ['戦術的な指示の的確さ', '選手のモチベーション管理', '試合状況に応じた柔軟な対応', '選手との信頼関係構築'],
    positiveKeywords: ['いいよ','ナイス','OK','いい判断','集中','切り替え'],
    negativeKeywords: ['ダメ','違う'],
    tacticalKeywords: ['ポジション','スペース','切り替え','カバー','プレス','ライン','ビルドアップ','サポート','インターセプト','トランジション','コンパクト','プログレッション','ゲーゲンプレス'],
    evaluationPrompt: '大人のサッカーコーチングを評価してください。戦術指示の的確さ、モチベーション管理、試合状況に応じた柔軟なコーチング、ポジティブ・ネガティブのバランスを評価してください。',
  },
];

export function getTemplate(sport: string, ageCategory: string): SportTemplate | undefined {
  return sportTemplates.find(t => t.sport === sport && t.ageCategory === ageCategory);
}

export function getSports(): string[] {
  return [...new Set(sportTemplates.map(t => t.sport))];
}

export function getAgeCategories(sport: string): string[] {
  return sportTemplates.filter(t => t.sport === sport).map(t => t.ageCategory);
}
