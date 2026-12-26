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

## 发布版本

在 GitHub 发布正式 Release 时，[发布工作流](.github/workflows/publish-npm.yml) 会检查标签是否与 `packages/js/package.json` 中的版本一致，例如 `v0.1.2`。日常推送、单独推送标签、保存草稿和发布预发布版均不会发布 npm 包。

工作流会检查标签对应的代码，将 `scmdi.vmfd` 附加到 Release，再通过 [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) 发布已检查的 npm 包。在 npm 包设置中选择 GitHub Actions，指定仓库 `GrakePch/scmdi` 和工作流文件 `publish-npm.yml`，环境名留空，允许直接执行 `npm publish`。

## 许可与署名

你可以按 [Apache-2.0](LICENSE) 使用 SCMDI 的代码、原创图稿和自有改动。打开[图标库](https://scmdi.grakepch.com)中的任一图标，即可查看来源和修改说明。第三方素材、依赖和字体沿用各自的许可，详见 [完整许可与署名](THIRD_PARTY_NOTICES.md)。

第三方名称及商标归各自权利人所有。
