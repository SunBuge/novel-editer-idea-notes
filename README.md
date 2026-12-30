# 灵感便签（NovelEditer 插件）· `com.sunbuge.idea-notes`

「写作助手（NovelEditer）」示例第三方插件：在编辑页右侧窄栏快速记下灵感便签，点击即可复制到剪贴板。便签保存在插件私有存储中（最多 50 条，单条 ≤ 200 字，面板仅显示最近 20 条）。

本仓库基于插件模板创建：<https://github.com/SunBuge/novel-editer-plugin-template>。

## 安装

- 在应用主页左侧「插件市场」加载索引后点击「安装」；或
- 打开 设置 → 插件 →「从 GitHub 安装」，粘贴本仓库地址 `https://github.com/SunBuge/novel-editer-idea-notes`（会读取 Latest Release 里的 `.zip` 资产）。

权限：`storage`（保存便签）、`clipboard.write`（复制）、`notify`（轻提示）。

## 发布与更新

```bash
git tag v1.0.0
git push origin v1.0.0
```

推送 `v*` tag 后，GitHub Actions（`.github/workflows/release.yml`）会：

1. 若仓库配置了 `PLUGIN_SIGNING_KEY`（Secrets，32 字节 Ed25519 种子十六进制）与 `PLUGIN_KEY_ID`（Variables），自动生成 `signature.json`；
2. 打包 `manifest.json`、`main.js`、`icon.svg`（以及存在时的 `signature.json`）为 `com.sunbuge.idea-notes-<version>.zip`；
3. 创建 GitHub Release 并上传该 `.zip`。

应用安装后会把本仓库记录为更新来源（索引条目的 `repo` 字段指向本仓库），在 设置 → 插件 →「检查更新」中会读取 Latest Release 的版本号，与已安装版本比较后给出「发现新版本」与「更新」按钮。

## 目录

```
manifest.json                 插件清单（id / 版本 / 权限 / 面板贡献 / repository）
main.js                       插件入口（声明式界面 + 宿主能力）
icon.svg                      面板图标（Lucide sticky-note）
scripts/sign-plugin.mjs       可选 Ed25519 签名工具（Node.js ≥ 18）
.github/workflows/release.yml 打 tag 自动打包 / 可选签名 / 发布 Release
```
