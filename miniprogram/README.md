# 微信小程序 · 奶牛档案展示 Demo

与仓库内 **优质奶牛管理信息系统**（Vue + Naive UI）风格对齐：导航栏与按钮主色为 **牧场绿 `#679D3F`**，档案字段与 `src/mock/base/cow.ts` 中 `CowRow` 一致。数据为 **本地静态 JSON**，不接后端。

## 如何打开

1. 安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)。
2. 选择 **导入项目**，目录指向本仓库下的 **`miniprogram`** 文件夹（不是仓库根目录）。
3. AppID 可使用 **测试号 / 游客模式**（本仓库 `project.config.json` 中已使用 `touristappid` 占位，可按需在工具里更换）。

## 功能说明

- **首页**：「扫耳标二维码」调用 `wx.scanCode`，解析结果后跳转档案页。
- **从列表选择**：浏览与后台 mock 相同的 15 头演示牛，点击进入档案。
- **奶牛档案**：只读展示耳标、品种、性别、月龄、养殖户、来源、采购价/补贴/自筹、备注；支持 **中文 / 藏文** 切换（数据来自 `utils/cows.json` 中的 `*Bo` 字段）。

## 扫码内容格式（与 Web 对齐）

解析逻辑见 `utils/resolveScan.js`，支持：

| 类型 | 示例 |
|------|------|
| 纯耳标号 | `NML-2026-0001` |
| 后台分享路径片段 | `https://你的域名/trace/share/cw-001` 或含 `trace/share/cw-001` 的字符串 |
| 公开溯源路径 | `/trace/public/NML-2026-0001` 或含 `trace/public/...` 的 URL |

**说明**：Web 端「奶牛基础档案」生成的二维码多为 **H5 链接**（`/trace/share/{cowId}`）。用微信扫一扫时默认打开 **网页**，不会自动进入本小程序。要在小程序里演示，请使用：

- 内容为 **耳标文本** 或 **含上述路径的 URL** 的二维码；或  
- 在开发者工具中直接打开：`pages/cow/archive?cowId=cw-001`。

## 数据维护

- 演示数据文件：`utils/cows.json`（与 `src/mock/base/cow.ts` + `cow-bo.ts` 合并结果一致）。
- 若后台 mock 有更新，可运行（需 Node）：

  ```bash
  node scripts/gen-miniprogram-cows.mjs
  ```

  脚本会从 `src/mock/base/cow.ts` / `cow-bo.ts` 重新生成 `miniprogram/utils/cows.json`（若解析失败，可继续手工编辑 JSON）。

## 目录结构

```
miniprogram/
  app.js / app.json / app.wxss
  project.config.json
  pages/
    index/      # 首页 + 扫码
    list/       # 演示列表
    cow/archive # 档案详情
  utils/
    cows.json
    cowStore.js
    resolveScan.js
```
