<h1 align="center">
  <a href="https://agenxy.app">
    <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/character/landing-penguin.webp" height="76" alt="">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>Web オフィスで AI チームと一緒に会社を運営する</strong></p>

<p align="center">
  <a href="https://agenxy.app">公式サイト</a> ·
  <strong><a href="#quick-start">クイックスタート</a></strong> ·
  <a href="python/README.md">Python ガイド</a> ·
  <a href="docs/product/roadmap.md">ロードマップ</a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.kr.md">한국어</a> · <a href="README.zh-CN.md">简体中文</a> · <strong>日本語</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

## agenxy とは

**agenxy** は個人起業家と小規模事業者のためのオープンソースの仮想オフィスです。ブラウザーから AI チームに仕事を依頼し、担当と進捗を確認できます。重要な判断の承認も、チームからの報告の確認も同じ画面で行えます。

<p align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-evening.png?v=3">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/assets/office/frames/style-light.png?v=3" width="640" alt="バーチャルオフィスで働く agenxy のペンギンチーム">
    </picture>
  </a>
</p>

## 依頼の例

> 競合他社 3 社の料金ページを比較し、出典へのリンクを付けてください。非公開の料金はその旨を明記し、自社で試せる価格設定の実験を 1 つ提案してください。

オフィスで調査の進捗を確認し、完成した比較表を見ながら、どの価格実験を行うか決められます。

<a id="quick-start"></a>

## クイックスタート

### Web オフィスを体験する

[agenxy.app でデモを申し込む](https://agenxy.app)と、サンプル企業のデータで 3 つの業務フローを確認できます。以下の npm 版は従来の Discord ボットを起動します。

**SoloSquad** は **agenxy** に名称を変更しました。移行期間中のパッケージ名と CLI 名は `solosquad` です。

### npm で v1.4.3 をインストール

Node.js 20 以上、Git、Claude Code、Discord ボットを用意します。Message Content Intent を有効にし、ボットのトークンを準備して、新しい作業ディレクトリで実行してください。

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

ウィザードで Claude Code の認証とボットの招待を済ませます。起動後、コマンド用チャンネルに上の例を送ってください。

単一ホストでボットとスケジューラーを同時に起動するには、最後のコマンドを `solosquad start` に変更します。

### v2 Python エンジンで開発する

リポジトリをクローンし、ルートで Python 3.12 以上と `uv` を使って CLI の動作を確認します。

```sh
cd python
uv sync
uv run solosquad --help
```

[Python ガイド](python/README.md) に沿って組織を作成し、モデルを接続して会話を始めます。

## 主な機能

- **[Web オフィス](web/src/views)** — 仕事の依頼から進捗と成果の確認までを一か所で行えます。
- **[承認](docs/product/prd/v2.1.0_customer-web.md)** — 承認が必要な段階でチームは作業を止め、責任者の判断を待ちます。

### v1.4.3

- **[AI チーム](agents/specialists)** — Chief がプロダクト、開発、事業、ブランドの 4 分野で 14 の専門エージェントをまとめます。
- **[スキル](skills)** — 市場調査、製品要件の作成、振り返りの手順を再利用できます。
- **[定期実行](crons)** — 内蔵スケジューラーで朝の報告と夕方の振り返りを実行します。
- **[組織別の記憶](docs/product/architecture.md)** — 意思決定や実験、作業の履歴を組織ごとに保存します。

## 仕組み

先ほどの料金比較を例にすると、次のように分担できます。

```mermaid
flowchart TD
    A["料金比較の依頼"] --> B["Chief"]
    B --> C["リサーチ担当が出典を収集"]
    B --> D["事業戦略担当がプランを比較"]
    C --> E["Chief が結果を集約"]
    D --> E
    E --> F["比較表と価格実験の提案"]
```

同じスレッドで、年払いの場合の 1 席あたりの価格を比較し、利用上限が非公開のプランを列挙するよう依頼できます。

## 活用例

- **[市場調査](skills/market-research/SKILL.md)** — 在庫管理ツール 3 製品の基本プランを比較し、店舗の成長に伴って最初に達する利用上限を教えてください。
- **[製品開発](skills/prd/SKILL.md)** — 導入時のインタビューを基に、受け入れ条件と未解決の質問を 1 ページの要件書にまとめてください。
- **[業務自動化](skills/workflow-manager/SKILL.md)** — 営業データから週報を作り、次のアクションが決まっていない商談に印を付けてください。
- **[日常業務](crons/morning-brief.md)** — 昨日の決定事項と、今日確認すべき実験をまとめてください。

## アーキテクチャ

[v2 Web オフィス](web/src/views)でタスク、承認依頼、報告を確認できます。[Python エンジン](python/README.md)が各エージェントの作業を調整します。

v1 では Discord ボットがメッセージを Chief に渡します。ルーターが指示を選び、Chief が専門エージェントに直接依頼します。スケジューラーが定期処理を実行します。

[ルーティング](src/bot/agent-router.ts) · [Chief の実行処理](src/bot/chief-runner.ts) · [定期処理](crons)

## ドキュメント

- [v1 CLI リファレンス](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.md)
- [アーキテクチャ](docs/product/architecture.md) · [変更履歴](CHANGELOG.md)

## [ロードマップ](docs/product/roadmap.md)

- **[v2.0 · Python](python/pyproject.toml)** — PyPI での公開を準備中です。公開までは上記の手順でソースから実行してください。 Web ワークスペース、承認、報告も v2.0 に含まれます。
- **[v2.1](docs/product/prd/v2.1.0_customer-web.md)** — ホームページ、デモ、相談の申し込み
- **[v2.2 · curl / irm](docs/product/prd/v2.2.0_curl-irm-distribution.md)** — 草案では macOS と Linux に `curl`、Windows PowerShell に `irm` を使う予定です。インストーラーはバージョン別のアーカイブを SHA-256 で検証してから初期設定を開始します。
- **[v2.3](docs/product/prd/v2.3.0_fde-agent-and-browser.md)** — 導入支援とブラウザー自動化

## コミュニティとサポート

まず [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues) を検索してください。不具合の報告にはバージョン、OS、再現手順、期待した結果を添え、ログから認証情報を削除してください。

## 開発への参加

[貢献ガイド](CONTRIBUTING.md) をご覧ください。専門エージェントを追加する際は既存の[定義](agents/specialists)を参考にし、プルリクエストに依頼例を添えてください。

## ライセンス

[MIT ライセンス](LICENSE) で公開しています。
