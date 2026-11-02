# 本站自托管字体

保留原有字体组合；访客只请求本站静态文件，不请求 Google Fonts。文件直接取自以下固定版本的 Fontsource 包，未修改字体二进制；各目录中的 `OFL.txt` 随站点分发。

| 字体              | 包版本                                | 文件范围                                 | 上游来源                                                     |
| ----------------- | ------------------------------------- | ---------------------------------------- | ------------------------------------------------------------ |
| Plus Jakarta Sans | `@fontsource/plus-jakarta-sans@5.2.8` | Latin 400/500/600 normal                 | [Fontsource](https://fontsource.org/fonts/plus-jakarta-sans) |
| Instrument Serif  | `@fontsource/instrument-serif@5.2.5`  | Latin 400 normal/italic                  | [Fontsource](https://fontsource.org/fonts/instrument-serif)  |
| IBM Plex Mono     | `@fontsource/ibm-plex-mono@5.2.7`     | Latin 400/500 normal                     | [Fontsource](https://fontsource.org/fonts/ibm-plex-mono)     |
| Noto Serif SC     | `@fontsource/noto-serif-sc@5.2.8`     | 500/600 normal 的全部 Unicode WOFF2 分片 | [Fontsource](https://fontsource.org/fonts/noto-serif-sc)     |

原始分发根路径为 `https://cdn.jsdelivr.net/npm/<包名>@<版本>/`，字库取自 `files/`，许可证取自 `LICENSE`。Noto 使用上游 `500.css` 和 `600.css` 的 Unicode 范围，将 URL 改为本站 `/fonts/noto-serif-sc/` 并只保留 WOFF2，形成 `src/styles/fonts-noto.css`。拉丁字体定义在 `src/styles/fonts.css`。

Noto 的全部分片用于覆盖未来新增中文内容；浏览器按本页实际字符和字重下载需要的分片，并非每次下载整个目录。不要把字体注册数量当成实际网络请求数量。保留分片避免绑定当前文章字表和额外子集构建工具；新文章无需重新裁字。

更新字体时同时更新字库、对应 CSS 和原版 OFL 许可证，并检查桌面/手机双主题的换行、字重、字体请求状态和许可证。不得删除许可证或只替换一部分上游分片。
