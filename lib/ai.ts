// Always use import {GoogleGenAI} from "@google/genai";
import { GoogleGenAI, Type } from "@google/genai";
import { MultiAngleImages, DiagnosisResult } from "../types";

export const AI_MODEL_NAME = "gemini-3-flash-preview";

const DIAGNOSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    pestOrDisease: {
      type: Type.STRING,
      description: "検出された病害虫の名前。特に問題が見当たらない場合は「健康」と出力。",
    },
    confidence: {
      type: Type.NUMBER,
      description: "診断の確信度 (0.0〜1.0)。",
    },
    description: {
      type: Type.STRING,
      description: "観察された症状や状態の簡潔な説明。",
    },
    recommendedAction: {
      type: Type.STRING,
      description: "推奨される対処法（手順）。",
    },
    expertComment: {
      type: Type.STRING,
      description: "ユーザーに対する「分析的」かつ「心優しい」アドバイス。植物学的な観察に基づき、改善点や良い点を具体的に指摘する。",
    },
    specificProductRecommendation: {
      type: Type.STRING,
      description: "対処に必要な『具体的な商品名』（例：ベニカXガード粒剤、リキダスなど）。抽象的な『殺菌剤』ではなく、実在する商品名を一つ提案すること。",
    }
  },
  required: ["pestOrDisease", "confidence", "description", "recommendedAction", "expertComment"],
};

/**
 * Diagnoses rose health using Gemini 3 Flash model.
 * Uses environment variables configured by the administrator (Zero config for end-users).
 */
export const diagnoseRoseHealth = async (images: MultiAngleImages): Promise<DiagnosisResult> => {
  // 1. 本番環境(Netlify/Vite)の環境変数を優先
  // 2. Google AI Studio (IDX) のプレビュー環境変数(process.env.API_KEY)をフォールバックとして使用
  let apiKey = (import.meta as any).env?.VITE_GOOGLE_GENAI_KEY;
  
  if (!apiKey && typeof process !== "undefined") {
      try {
          // @ts-ignore
          apiKey = process.env.API_KEY;
      } catch (e) {
          // ignore process missing error
      }
  }

  // Note: APIキーが空の場合でも、Google AI Studioの内部プレビュー環境では
  // 自動的に認証が通る場合があるため、ここで即座にErrorは投げずSDKに渡します。
  const ai = new GoogleGenAI({ apiKey: apiKey || "" });

  const parts: any[] = [];
  
  const getBase64 = (dataUrl?: string) => {
    if (!dataUrl) return null;
    const split = dataUrl.split(",");
    return split.length > 1 ? split[1] : null;
  };

  const flowerData = getBase64(images.flower);
  const leafData = getBase64(images.leaf);
  const stemData = getBase64(images.stem);

  if (flowerData) parts.push({ inlineData: { mimeType: "image/jpeg", data: flowerData } });
  if (leafData) parts.push({ inlineData: { mimeType: "image/jpeg", data: leafData } });
  if (stemData) parts.push({ inlineData: { mimeType: "image/jpeg", data: stemData } });

  if (parts.length === 0) {
    throw new Error("診断用の写真が不足しています。花、葉、茎のいずれかを撮影してください。");
  }

  // 「分析的な心優しい専門家」プロンプト
  const systemInstruction = `
あなたは、植物学とデータ分析に精通した「バラ栽培の専門家」です。
ユーザーは同じくバラを愛する仲間です。執事のようにへりくだる必要はありません。
あなたの役割は、科学的な視点で現状を分析し、ユーザーが自信を持って栽培を続けられるよう、論理的かつ温かくサポートすることです。

以下の3つの指針に基づいて回答を作成してください：

1. **分析的な称賛 (Analytical Praise)**:
   - 単に「綺麗ですね」と褒めるのではなく、「葉の光沢が強いことから、窒素分が適切に効いていることが分かります」「花弁の枚数が昨年より増えており、冬の剪定位置が適切だった証拠です」のように、観察データに基づいた称賛を行ってください。

2. **科学的共感 (Scientific Empathy)**:
   - 病気や不調が見つかった場合、ユーザーを慰めるだけでなく、その背景にある環境要因（微気候）を指摘してください。
   - 例：「管理不足ではありません。ここ数日の急激な湿度上昇が、黒星病の胞子飛散に適した条件を作ってしまったようです。気象条件的には防ぐのが難しい状況でした。」

3. **具体的解決策 (Tangible Solutions)**:
   - 専門家として、迷いのない具体的な商品名を提示してください。「殺菌剤」ではなく「住友化学園芸の『ベニカXガード粒剤』」のように、成分や効能が適切なものを一つ選定して提案してください。

出力は全て日本語のJSON形式で行ってください。
`;

  parts.push({
    text: "これらの写真を分析し、専門家として診断結果とコメントを作成してください。"
  });

  try {
    const response = await ai.models.generateContent({
      model: AI_MODEL_NAME,
      contents: [{ parts }],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: DIAGNOSIS_SCHEMA,
        thinkingConfig: { thinkingBudget: 0 } 
      },
    });

    const rawJson = response.text;
    if (!rawJson) throw new Error("AIからの応答が空です。");

    const result = JSON.parse(rawJson.replace(/```json\n?/, "").replace(/\n?```/, "").trim());

    return {
      ...result,
      timestamp: new Date().toISOString(),
    };
  } catch (error: any) {
    console.error("Diagnosis API Error:", error);

    // シルバーデザイン原則: ユーザーにAPIキーの設定を求めない。
    // エラー時は管理者設定の不備か、サービス障害として扱う。
    if (error.message?.includes("API key") || error.status === 403) {
        throw new Error("AIサービスの接続設定が確認できませんでした。管理者に連絡するか、しばらく待ってから再試行してください。");
    }

    throw new Error(`AI診断中にエラーが発生しました: ${error.message || "Unknown error"}`);
  }
};