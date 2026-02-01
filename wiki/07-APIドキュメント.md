# 🌐 07. APIドキュメント

## 認証 API (Supabase Auth)
アプリケーションは Supabase のマネージド認証を使用します。

### Google ログイン
- **Method**: `supabase.auth.signInWithOAuth`
- **Provider**: `google`
- **Redirect**: `window.location.origin`

## 決済・プロファイル API (Supabase Functions)
これらのAPIは `lib/stripe.ts` を通じて呼び出されます。

### 1. Checkout Session 作成
- **Function**: `create-checkout-session`
- **Body**: `{ priceId: string, successUrl: string, cancelUrl: string }`
- **Response**: `{ url: string }` (Stripeの決済ページ)

### 2. Portal Session 作成
- **Function**: `create-portal-session`
- **Body**: `{ returnUrl: string }`
- **Response**: `{ url: string }` (Stripeの管理ポータル)

## データ通信インターフェース
`StoredData` インターフェースにより、LocalStorageへの保存形式を規定しています。
```typescript
interface StoredData {
  roses: Rose[];
  events: CareEvent[];
  settings: AppSettings;
}
```