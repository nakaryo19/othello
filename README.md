# Othello Game

React + Go + Docker で構築した人間 vs AI のオセロゲームです。

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| フロントエンド | React 18 / TypeScript / Vite 5 / Tailwind CSS |
| バックエンド | Go 1.22 / Gin |
| インフラ | Docker / Docker Compose / nginx |
| 通信 | REST API (JSON) |

## 起動方法

Docker がインストールされていれば以下のコマンドだけで起動します。

```bash
docker compose up --build
```

| サービス | URL |
|---------|-----|
| フロントエンド | http://localhost:3000 |
| バックエンド API | http://localhost:8080 |

## ゲームの遊び方

1. 黒または白を選択してゲームを開始
2. 盤面のハイライトされたマスをクリックして石を置く
3. AI が自動で応手する
4. ゲーム終了時に結果モーダルが表示される

## API エンドポイント

| メソッド | パス | 説明 |
|---------|------|------|
| POST | `/api/game/new` | 新規ゲーム作成 |
| GET | `/api/game/:id` | ゲーム状態取得 |
| POST | `/api/game/:id/move` | プレイヤーの手を送信 |
| POST | `/api/game/:id/ai-move` | AI に手を打たせる |

### リクエスト例

```bash
# 新規ゲーム（プレイヤーが黒）
curl -X POST http://localhost:8080/api/game/new \
  -H "Content-Type: application/json" \
  -d '{"player_color": "black"}'

# 石を置く（行3, 列4）
curl -X POST http://localhost:8080/api/game/{id}/move \
  -H "Content-Type: application/json" \
  -d '{"row": 3, "col": 4}'
```

## アーキテクチャ

```
othello/
├── backend/
│   ├── main.go             # Gin サーバー・ルーティング
│   ├── handler/game.go     # HTTP ハンドラ
│   ├── game/
│   │   ├── board.go        # 合法手判定・石の反転・スコア計算
│   │   ├── ai.go           # ミニマックス法 + α-β 枝刈り
│   │   └── state.go        # インメモリゲーム状態管理
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/gameApi.ts      # API クライアント
│   │   ├── hooks/useGame.ts    # ゲーム状態管理カスタムフック
│   │   └── components/         # Board / Cell / ScoreBoard / ResultModal
│   ├── nginx.conf              # /api/* をバックエンドへプロキシ
│   └── Dockerfile
└── docker-compose.yml
```

### AI アルゴリズム

ミニマックス法（深さ 4）+ α-β 枝刈りを採用。盤面評価には位置ウェイトテーブルを使用しており、コーナー（+100）を最優先に、コーナー隣接マス（-20〜-50）を回避するよう設計されています。

### ゲーム状態

ゲーム状態はサーバーのメモリ上で管理します（DB なし）。ゲームはUUID で識別され、ブラウザ側で保持します。

## ローカル開発

### バックエンド単体

```bash
cd backend
go run .
```

### フロントエンド単体

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173
```
