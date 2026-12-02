<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

# Slack絵文字ジェネレーター

入力した文字をフォントと文字色に合わせて Canvas に描画し、128 × 128 px の PNG として保存するブラウザーアプリ。Vanilla TypeScript と Vite+ を使い、描画と PNG の生成はブラウザー内で完結する。

## ファイル構成

- `index.html` は日本語の UI、Google Fonts の読み込み、フォント選択肢、Canvas を定義する。
- `src/main.ts` は入力イベント、フォントの読み込みと代替表示、Canvas 描画、PNG の保存リンクを扱う。文字色の選択には Oklume を使い、その型宣言は `src/oklume.d.ts` に置く。
- `src/style.css` は画面のレイアウトと見た目を定義する。

## 開発と確認

- `vp install` で依存関係をインストールする。pnpm のバージョンは `package.json`、Vite+ と Vite のバージョンは `pnpm-workspace.yaml` で管理する。
- `vp dev` で開発サーバーを起動する。
- `vp check` でフォーマット、lint、型を確認する。
- `vp run build` で `tsc` による型チェックと本番ビルドを実行する。ビルド結果は `vp preview` で確認できる。
- 現時点ではテストファイルがなく、共通チェックリストの `vp test` は終了コード 1 を返す。描画や UI を変更した場合は、ブラウザーで複数行入力、フォントと文字色の切り替え、PNG の保存を確認する。

`prepare` は `vp config` を実行する。pre-commit フックは `vp staged` を使い、ステージしたファイルに `vp check --fix` を実行する。
