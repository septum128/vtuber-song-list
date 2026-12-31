# 自宅サーバへのデプロイ（Cloudflare Tunnel）

`compose.yaml` は app（バックエンド）、postgres、cloudflared の3サービスを動かします。
本番ではワーカーとスケジューラが app プロセスの中で動くので、Redis は要りません。

## イメージ

`.github/workflows/docker-publish.yaml` が `main` / `staging` への push でイメージをビルドし、
`ghcr.io/septum128/vtuber-song-list` に公開します。

| タグ | 内容 |
|------|------|
| `main` | main ブランチの最新 |
| `staging` | staging ブランチの最新 |
| `sha-xxxxxxx` | 特定のコミット（切り戻し用） |

パッケージが private の場合は、サーバで `read:packages` 権限のトークンを使ってログインします。

```sh
echo "$GHCR_TOKEN" | docker login ghcr.io -u <GitHubユーザー名> --password-stdin
```

## 初回セットアップ

1. Cloudflare Zero Trust でトンネルを作り、トークンを控える。
   Public Hostname は `api.example.com` → `http://app:5150` にする。
2. サーバに環境ごとのディレクトリを作り、`compose.yaml` と `.env` を置く。

   ```sh
   mkdir -p /opt/vtuber-song-list/production && cd /opt/vtuber-song-list/production
   # compose.yaml を配置し、.env.example を .env にコピーして値を埋める
   chmod 600 .env
   ```

3. 起動する。

   ```sh
   docker compose pull
   docker compose up -d
   docker compose logs -f app
   ```

staging も、別のディレクトリ（例: `/opt/vtuber-song-list/staging`）に別の `.env`
（`IMAGE_TAG=staging`、別の `TUNNEL_TOKEN`）を置いて同じ手順で立てます。
ディレクトリ名が compose のプロジェクト名になるので、コンテナとボリュームは環境ごとに分かれます。

## DB の移行

```sh
pg_dump -Fc "$OLD_DATABASE_URL" > dump.dump
docker compose up -d postgres
docker compose exec -T postgres pg_restore -U loco -d vtuber-song-list_production --no-owner < dump.dump
docker compose up -d
```

app は起動時に未適用のマイグレーションを流します（`auto_migrate: true`）。

## 更新と切り戻し

```sh
docker compose pull app && docker compose up -d app
# 切り戻し: .env の IMAGE_TAG を sha-xxxxxxx にして同じコマンドを実行
```

## 注意

- 旧環境と同時に動かすと、スケジューラのジョブ（毎日 00:00 UTC）が二重に実行されます。
  切り替えたら旧環境はすぐ止めてください。
- app と postgres のポートはホストに公開していません。DB を操作するときは
  `docker compose exec postgres psql -U loco -d vtuber-song-list_production` を使います。
