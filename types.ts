
export type CareTypeId = 'pruning' | 'repot' | 'soil' | 'liquid' | 'solid' | 'vital' | 'pest' | 'blooming';

export interface CareType {
  id: CareTypeId;
  label: string;
  color: string;
  bgColor: string;
  iconName: string;
}

export interface BrandData {
  label: string;
  varieties: string[];
}

export interface Rose {
  id: string;
  name: string;
  brand: string;
  year?: number;
  acquisitionDate?: string;
  description?: string;
}

export interface SoilDefinition {
  id: string;
  name: string;
  maker: string;
  description?: string;
  category: 'mix' | 'base' | 'organic' | 'adjust';
}

export interface SoilMixComponent {
  soilId: string;
  value: number;
}

export interface PotChangeDetail {
  mode: 'up' | 'down' | 'same';
  fromSize: number;
  toSize: number;
}

// --- Enhanced CareEvent for AI & Metadata ---

export interface DiagnosisResult {
  pestOrDisease: string;
  confidence: number;
  description: string;
  recommendedAction: string;
  // New: 専門家ペルソナに基づくフィールド
  expertComment: string; // 分析的かつ心優しい専門家によるコメント
  specificProductRecommendation?: string; // タンジブル・トラスト（具体的商品名）
  timestamp: string;
}

export interface MultiAngleImages {
  flower?: string; // Base64
  leaf?: string;   // Base64
  stem?: string;   // Base64
}

export interface CareEvent {
  id: string;
  roseId: string;
  date: string; // ISO Date YYYY-MM-DD
  typeId: CareTypeId;
  productId?: string;
  
  soilMix?: SoilMixComponent[]; 
  potChange?: PotChangeDetail;

  note?: string;
  
  // Legacy images support
  images?: {
    before?: string;
    after?: string;
  };

  // New Pro Fields
  multiAngleImages?: MultiAngleImages;
  location?: {
    latitude: number;
    longitude: number;
  };
  diagnosis?: DiagnosisResult;
}

export interface GardenData {
  roses: Rose[];
  events: CareEvent[];
}

export type ViewMode = 'sheet' | 'dashboard' | 'album' | 'batch';
export type FontSize = 'normal' | 'large' | 'xl';

export interface AppSettings {
  fontSize: FontSize;
  highContrast: boolean;
}

export interface StoredData {
  roses: Rose[];
  events: CareEvent[];
  settings: AppSettings;
}

export interface RoseDefinition {
  name: string;
  brand: string;
  year: number;
  description: string;
  kana: string;
}

export interface ProductDefinition {
  id: string;
  name: string;
  maker: string;
  description: string;
  color: string;
  typeId: CareTypeId;
}

export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled' | 'incomplete' | 'incomplete_expired' | 'unpaid' | 'none';

export interface UserProfile {
  id: string;
  email: string;
  subscription_status: SubscriptionStatus;
  stripe_customer_id?: string;
}
