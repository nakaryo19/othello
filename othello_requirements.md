# オセロゲーム開発 要件定義書

**Version 1.0 ／ 2025年3月**

---

## 1. プロジェクト概要

### 1.1 目的

React（フロントエンド）と Go 言語（バックエンド）を用いたシンプルなオセロゲームを Web アプリとして開発する。ユーザーはログイン不要（ゲストのみ）で、人間 vs AI の対戦を行うことができる。

### 1.2 プロジェクトスコープ

| 項目 | 内容 |
|------|------|
| 対象ユーザー | ゲストユーザー（認証不要） |
| 対戦モード | 人間 vs AI（CPU対戦） |
| AI難易度 | 固定（シングル難易度） |
| プラットフォーム | Web ブラウザ（PC・スマートフォン対応） |
| 通信方式 | REST API |
| デプロイ環境 | Docker（ローカル環境） |

---

## 2. 技術スタック

| レイヤー | 技術 | バージョン（目安） | 備考 |
|---------|------|------------------|------|
| フロントエンド | React | 18.x | TypeScript 推奨 |
| フロントエンド | Vite | 5.x | ビルドツール |
| フロントエンド | CSS Modules / Tailwind | 最新 | スタイリング |
| バックエンド | Go | 1.22+ | 標準ライブラリ中心 |
| バックエンド | net/http / Gin | 最新 | HTTP ルーティング |
| インフラ | Docker / Docker Compose | 最新 | ローカル起動 |
| 通信 | REST API | HTTP/1.1 | JSON 形式 |

---

## 3. 機能要件

### 3.1 ゲーム盤面

- 8×8 のオセロ盤を表示する
- 黒・白の石を正しく描画する
- 現在の手番（黒/白）を常に表示する
- 両プレイヤーのスコア（石の数）をリアルタイムで表示する
- 置けるマスをハイライト表示する

### 3.2 ゲームロジック（バックエンド）

- **合法手の判定**：指定したマスに石を置けるか検証する
- **石の反転処理**：8方向を走査し、挟んだ石を反転する
- **パス判定**：合法手がない場合、自動的に手番をスキップする
- **ゲーム終了判定**：両者ともパス、または盤面が満杯の場合にゲーム終了とする
- **勝敗判定**：石の数を比較し、勝者・引き分けを判定する

### 3.3 AI（CPU）

- 難易度は固定（単一）とする
- AI は黒または白のどちらかでプレイする（ゲーム開始時にプレイヤーが色を選択）
- AI のアルゴリズムはミニマックス法またはランダム＋重み付き評価とする
- AI の思考時間は 1 秒以内を目標とする

### 3.4 ゲーム操作

- 「新規ゲーム開始」ボタンでゲームをリセットできる
- プレイヤーが自分の色（黒/白）を選択できる
- 盤面をクリックして石を置く
- ゲーム終了時に結果（勝者・スコア）をモーダルまたはバナーで表示する

---

## 4. 非機能要件

| 分類 | 要件 |
|------|------|
| パフォーマンス | API レスポンスタイム 500ms 以内 |
| レスポンシブ | PC・スマートフォン（モバイルファースト）に対応 |
| ブラウザ互換 | Chrome / Firefox / Safari 最新版 |
| 可用性 | ローカル環境（Docker）で安定稼働 |
| セキュリティ | 入力値バリデーション（不正なマス指定を拒否） |
| コード品質 | Go：gofmt / golint 準拠。React：ESLint 設定 |

---

## 5. API 設計

### 5.1 エンドポイント一覧

| メソッド | パス | 説明 |
|---------|------|------|
| POST | `/api/game/new` | 新規ゲームを作成し、初期盤面を返す |
| GET | `/api/game/:id` | 指定ゲームの現在状態を返す |
| POST | `/api/game/:id/move` | プレイヤーが石を置く（座標を送信） |
| POST | `/api/game/:id/ai-move` | AI に手を打たせ、結果を返す |

### 5.2 リクエスト / レスポンス概要

#### POST `/api/game/new`

**リクエスト Body**
```json
{
  "player_color": "black"
}
```

**レスポンス**
```json
{
  "game_id": "uuid",
  "board": [[0,0,...],[...]],
  "turn": "black",
  "score": { "black": 2, "white": 2 },
  "valid_moves": [[2,3],[3,2],[4,5],[5,4]]
}
```

#### POST `/api/game/:id/move`

**リクエスト Body**
```json
{
  "row": 3,
  "col": 4
}
```

**レスポンス**
```json
{
  "board": [[...]],
  "turn": "white",
  "score": { "black": 3, "white": 2 },
  "valid_moves": [[...]],
  "game_over": false,
  "winner": null
}
```

#### POST `/api/game/:id/ai-move`

**レスポンス**（move と同様の構造）
```json
{
  "board": [[...]],
  "turn": "black",
  "score": { "black": 3, "white": 3 },
  "valid_moves": [[...]],
  "game_over": false,
  "winner": null
}
```

---

## 6. データ構造

### 6.1 盤面データ

盤面は 8×8 の 2 次元配列で表現する。各セルの値は以下のとおり。

| 値 | 意味 |
|----|------|
| `0` | 空きマス |
| `1` | 黒の石 |
| `2` | 白の石 |

### 6.2 ゲーム状態（Go 構造体）

```go
type Score struct {
    Black int `json:"black"`
    White int `json:"white"`
}

type GameState struct {
    ID         string    `json:"game_id"`
    Board      [8][8]int `json:"board"`
    Turn       string    `json:"turn"`        // "black" or "white"
    Score      Score     `json:"score"`
    ValidMoves [][2]int  `json:"valid_moves"`
    GameOver   bool      `json:"game_over"`
    Winner     *string   `json:"winner"`      // "black", "white", "draw", or null
}
```

---

## 7. ディレクトリ構成（案）

```
othello/
├── backend/
│   ├── main.go
│   ├── handler/
│   │   └── game.go         # HTTP ハンドラ
│   ├── game/
│   │   ├── board.go        # 盤面ロジック（合法手・反転・終了判定）
│   │   ├── ai.go           # AI アルゴリズム
│   │   └── state.go        # ゲーム状態管理（メモリ内）
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Board.tsx       # 盤面コンポーネント
│   │   │   ├── Cell.tsx        # マスコンポーネント
│   │   │   ├── ScoreBoard.tsx  # スコア表示
│   │   │   └── ResultModal.tsx # ゲーム終了モーダル
│   │   ├── api/
│   │   │   └── gameApi.ts      # バックエンド API 呼び出し
│   │   ├── hooks/
│   │   │   └── useGame.ts      # ゲーム状態管理カスタムフック
│   │   └── App.tsx
│   ├── index.html
│   ├── vite.config.ts
│   └── Dockerfile
└── docker-compose.yml
```

---

## 8. Docker 構成

### 8.1 サービス一覧

| サービス名 | イメージ | ポート | 説明 |
|-----------|---------|--------|------|
| `frontend` | node:20-alpine | 3000:3000 | React 開発サーバー（Vite） |
| `backend` | golang:1.22-alpine | 8080:8080 | Go HTTP サーバー |

### 8.2 docker-compose.yml（概要）

```yaml
services:
  backend:
    build: ./backend
    ports:
      - "8080:8080"

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - VITE_API_BASE_URL=http://localhost:8080
    depends_on:
      - backend
```

---

## 9. 画面仕様

| 画面 | 主な要素 |
|------|---------|
| ゲームトップ画面 | 色選択（黒/白）、ゲーム開始ボタン |
| ゲーム画面 | 8×8 盤面、スコア表示、手番表示、合法手ハイライト、リセットボタン |
| ゲーム終了モーダル | 勝者/引き分け表示、最終スコア、もう一度プレイボタン |

---

## 10. 制約・前提条件

- ゲームの状態はサーバーのメモリ上で管理する（DB は使用しない）
- セッションはゲーム ID（UUID）で識別し、ブラウザ側で保持する
- ゲームの履歴・棋譜は保存しない
- オンライン対戦・複数難易度は対象外とする
- ユーザー認証は不要。ログイン機能は実装しない

---

## 11. 開発スケジュール（目安）

| フェーズ | 内容 | 目安期間 |
|---------|------|---------|
| Phase 1 | バックエンド：ゲームロジック実装（盤面・合法手・反転・勝敗） | 3〜4日 |
| Phase 2 | バックエンド：REST API 実装・Docker 化 | 2〜3日 |
| Phase 3 | フロントエンド：盤面 UI・API 連携 | 3〜4日 |
| Phase 4 | AI 実装・フロント調整・結合テスト | 2〜3日 |
| Phase 5 | デバッグ・動作確認・ドキュメント整備 | 1〜2日 |

---

*以上*
