# SCMDI

[English](README.md) · 简体中文 · [npm 包](https://www.npmjs.com/package/@grakepch/scmdi)

Star Citizen Material Design Icons：为 Star Citizen 场景整理的 SVG 图标库，兼容 `@mdi/react`。

SCMDI 是独立社区项目，与 Cloud Imperium、Google、Pictogrammers 无隶属或背书关系。

## 功能

- 按中英文名称、用途和游戏动作 ID 搜索。
- 按原创、MDI 原图、MDI 改绘和游戏灵感筛选。多来源图标可出现在多个分类中。
- 三档网格密度，紧凑视图只显示图标。
- 调整预览颜色和尺寸，复制 React、Path 或 SVG 使用代码。
- 下载 SVG 或透明背景 PNG；PNG 使用当前预览尺寸和颜色。
- 中英界面、深浅色主题、桌面详情面板和移动端弹窗。

## 使用路径包

在 React 项目中安装路径包和 `@mdi/react`。

```bash
npm install @grakepch/scmdi @mdi/react
```

```tsx
import Icon from '@mdi/react';
import { scmdiShip } from '@grakepch/scmdi';

<Icon path={scmdiShip} size={1} />;
```

主入口导出 SVG path 字符串，无运行时依赖，提供 ESM、CommonJS 和 TypeScript 声明。逐图标来源和修改声明附在路径常量旁，完整图标信息可在网站目录查看。

## Flutter

[Flutter 包](packages/flutter) 提供同一套图标的 `IconData` 静态常量。导入
`package:scmdi/scmdi.dart` 后即可使用 `const Icon(Scmdi.ship)`。包内已声明字体。

## 本地开发

需要 Node.js 22.12+ 与 npm。

```bash
npm install
npm run dev
```

访问终端显示的地址，默认是 `http://127.0.0.1:4186`。网站使用 React、TypeScript、Vite 和 Material Web。界面字体为 Google Sans、Noto Sans SC，代码字体为 Fira Code。

```bash
npm run check
npm test
npm run check:release
npm run build
```

应用代码位于 `apps/catalog/`，路径包位于 `packages/js/`。在 [icons/catalog.json](icons/catalog.json) 维护图稿和名称，在 [icons/actions.json](icons/actions.json) 将游戏动作 ID 映射到 `exportName`。`npm run check` 会校验[图标结构](icons/catalog.schema.json)和[动作映射结构](icons/actions.schema.json)。

确认导出名和全部图稿来源后，设置 `reviewed: true`。任一项变化时清除审核标记。`npm run check:release` 会检查所有图标，包括别名。重命名导出时，同步更新 `icons/catalog.json` 中引用该名称的 `aliasOf` 和 `icons/actions.json` 中对应的映射值。

### 更新 Flutter 包

图标、署名或 npm 版本变化后，在仓库根目录重新生成 Flutter 包。这个独立构建步骤使用 Python 3.10+ 和 FontTools，可通过环境变量 `PYTHON` 指定解释器。

```sh
python -m pip install -r scripts/requirements-flutter.txt
npm run build:flutter
npm run check:flutter
cd packages/flutter
flutter pub get
flutter analyze
flutter test
```

生成器会检查图标审核状态，从 `packages/js/package.json` 读取版本号。请保留 [`icons/flutter-codepoints.json`](icons/flutter-codepoints.json) 中已有的编码。导出名变更时同步修改键名，删除图标时保留原编码。新字形自动追加编码，别名与目标图标共用字形。`npm run check:flutter` 在内存中重新生成并比对文件。

## 发布版本

发布 GitHub 正式 Release 时，使用与两个包版本一致的标签，例如 `v0.1.4`。标签对应的提交应包含 Flutter 生成文件和两个发布工作流。[发布工作流](.github/workflows/publish-npm.yml) 检查两个包，附加 `scmdi.vmfd`，发布 npm 包，再用同一标签启动 [pub.dev 工作流](.github/workflows/publish-pub.yml) 并等待结果。

两个包都发布成功后，只有最新正式 Release 会部署同一标签构建的图标网站。点击页头版本号可查看对应的 Release。如果只有网站部署失败，可在 `release-catalog` 构建产物保留期间（最长 30 天）单独重试原工作流中的 `deploy-catalog` 任务。重试旧版本时会跳过部署。

推送到 `main` 只会[检查并构建网站](.github/workflows/check-catalog.yml)。单独推送标签、保存草稿和预发布均不会触发发包或部署。运行 `npm run dev` 可在本地预览未发布图标，页头会显示 `dev`。

首次使用时，为 `GrakePch/scmdi` 完成以下设置。

- 在 [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) 中指定 `publish-npm.yml`，环境名留空，允许直接执行 `npm publish`。
- 首次手动发布 Flutter 包后，在 [pub.dev 包管理页](https://pub.dev/packages/scmdi/admin) 启用 GitHub Actions，标签模式填 `v{{version}}`，只启用 `workflow_dispatch`，要求使用 `pub.dev` 环境。
- 在 GitHub 创建 `pub.dev` 环境，限制为仅允许版本标签部署。默认分支也要包含 `publish-pub.yml` 才能调度。
- 在仓库 Secrets 中设置网站部署所需的 `CLOUDFLARE_ACCOUNT_ID` 和 `CLOUDFLARE_API_TOKEN`。

如果 npm 已成功而 pub.dev 失败，可在原发布记录中仅重试失败的 `dispatch-pub` 任务。若等待超时，先查看日志链接中的子工作流结果，已发布的版本无法覆盖。

## 许可与署名

你可以按 [Apache-2.0](LICENSE) 使用 SCMDI 的代码、原创图稿和自有改动。打开[图标库](https://scmdi.grakepch.com)中的任一图标，即可查看来源和修改说明。第三方素材、依赖和字体沿用各自的许可，详见 [完整许可与署名](THIRD_PARTY_NOTICES.md)。

第三方名称及商标归各自权利人所有。
