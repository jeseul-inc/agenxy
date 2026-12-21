<h1 align="center">
  <a href="https://agenxy.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink-dark.svg">
      <img src="https://raw.githubusercontent.com/jeseul-inc/agenxy/main/identity/logo/agenxy/svg/agenxy-wordmark-pink.svg" width="280" alt="agenxy">
    </picture>
  </a>
</h1>

<p align="center"><strong>個人起業家と小規模事業者のためのオープンソース AI チーム</strong></p>

<p align="center">
  <a href="https://agenxy.app">公式サイト</a> ·
  <strong><a href="#quick-start">クイックスタート</a></strong> ·
  <a href="python/README.md">Python ガイド</a> ·
  <a href="docs/roadmap.md">ロードマップ</a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.kr.md">한국어</a> · <a href="README.zh-CN.md">简体中文</a> · <strong>日本語</strong></p>

<p align="center">
  <a href="https://www.npmjs.com/package/solosquad"><img alt="npm v1.4.3" src="https://img.shields.io/badge/npm-v1.4.3-CB3837"></a>
  <a href="python/pyproject.toml"><img alt="Python 3.12+" src="https://img.shields.io/badge/Python-3.12%2B-3776AB"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-555"></a>
</p>

Discord で仕事を依頼すると、まとめ役の Chief が専門エージェントに作業を割り振り、結果をまとめて報告します。v1 は Claude Code で動作し、定期実行と組織ごとの記憶管理に対応しています。

**SoloSquad** は **agenxy** に名称を変更しました。移行期間中のパッケージ名と CLI 名は `solosquad` です。

## 依頼の例

> 競合他社 3 社の料金ページを比較し、出典へのリンクを付けてください。非公開の料金はその旨を明記し、自社で試せる価格設定の実験を 1 つ提案してください。

同じ Discord スレッドで追加の質問ができます。毎朝のブリーフィングや週次レビューも予約できます。

<a id="quick-start"></a>

## npm で v1.4.3 をインストール

Node.js 20 以上、Git、Claude Code、Discord ボットを用意します。Message Content Intent を有効にし、ボットのトークンを準備して、新しい作業ディレクトリで実行してください。

```sh
npm install -g solosquad@1.4.3
solosquad init
solosquad doctor
solosquad bot
```

ウィザードで Claude Code の認証とボットの招待を済ませます。起動後、コマンド用チャンネルに上の例を送ってください。

## v2 Python エンジンで開発する

リポジトリをクローンし、ルートで Python 3.12 以上と `uv` を使って CLI の動作を確認します。

```sh
cd python
uv sync
uv run solosquad --help
```

[Python ガイド](python/README.md) に沿って組織を作成し、モデルを接続して会話を始めます。

### 配布計画

- **[v2.0 · Python](python/pyproject.toml)** — PyPI での公開を準備中です。公開までは上記の手順でソースから実行してください。
- **[v2.3.0 · curl / irm](docs/prd/v2.3.0_agency-connection.md)** — 草案では macOS と Linux に `curl`、Windows PowerShell に `irm` を使う予定です。インストーラーはバージョン別のアーカイブを SHA-256 で検証してから初期設定を開始します。

## 関連資料

- [v1 CLI リファレンス](https://github.com/jeseul-inc/agenxy/blob/baa7fcae5df30abfbd023a6515f1bd47fcca2d31/README.md)
- [アーキテクチャ](docs/architecture.md) · [変更履歴](CHANGELOG.md)
- [貢献ガイド](CONTRIBUTING.md) · [GitHub Issues](https://github.com/jeseul-inc/agenxy/issues) · [MIT](LICENSE)
