# 部署指南

本站由 Astro 生成静态文件，Nginx 只负责提供 `dist/` 内容，不运行 Node.js 应用服务。

## 环境要求

- Node.js 24.16+（同时满足当前 Astro、ESLint 与插件依赖要求）
- pnpm 11.11.0（见 `package.json#packageManager`）
- 构建机可安装 lockfile 中依赖；服务器只需要 Nginx 和静态文件

```bash
node --version
corepack enable
pnpm --version
pnpm install --frozen-lockfile
```

本地首次开发也可使用 `pnpm install`；发布构建优先 `--frozen-lockfile`，避免部署时悄悄改动依赖解析。

## 构建与本地检查

```bash
pnpm run verify
pnpm run preview
```

`verify` 与 GitHub Actions 使用同一条质量链路：格式检查、lint、Astro check、静态构建、结构契约、Node 测试和 Studio 生产隔离检查。CI 使用 `pnpm install --frozen-lockfile`，不在验证时改写依赖解析。

构建成功后产物位于 `dist/`。只发布该目录的内容，不上传源码、`node_modules`、`.env` 或本地工具文件。`preview` 默认用于本地抽查，不是生产服务器。

### 本地博客 Studio 不参与部署

`pnpm run studio`（或 `node scripts/blog-studio.mjs`）只供个人电脑写作：Studio 监听 `127.0.0.1`，修改 `src/content/blog/` 并调用本地 Astro 预览。不得把 `tools/blog-studio/`、`scripts/blog-studio.mjs`、Markdown 源文件、开发 Cookie 或本地写 API 上传到服务器。

统一验证包含生产隔离检查；`dist/` 中出现 `/studio`、`/admin`、写接口或 Markdown 源文件时应阻止发布。线上仍只有 Nginx 可读静态文件，访问 `/studio` 或 `/admin` 必须返回 404。

### macOS 打包静态产物

通过归档上传时，关闭 macOS 扩展属性与 AppleDouble 文件，避免 `._*.css` 等元数据被当成站点文件：

```bash
COPYFILE_DISABLE=1 tar --no-xattrs -czf /tmp/galilieo-static.tar.gz -C dist .
shasum -a 256 /tmp/galilieo-static.tar.gz
```

上传后先在独立 release 目录核对校验和、首页/CSS 与核心路由，再切换 `current` 软链接；旧 release 保留用于回滚。公开站点的 HTML 与引用的带 hash CSS 都要和本地验证产物一致，GitHub 已推送并不意味着服务器已发布。

## 发布到 Nginx

仓库提供 `nginx.conf.example`。部署前在服务器副本中核对 `server_name`、`root`、Nginx 用户和证书路径，不要把密码、Token 或私钥写回仓库。

以下是目录直发示例。若已采用下文的 current 软链接发布，禁止用此命令覆盖发布父目录。

```bash
rsync -av --delete dist/ user@server:/var/www/galilieo-portfolio/
ssh user@server 'sudo nginx -t && sudo systemctl reload nginx'
```

`--delete` 会让目标目录与 `dist/` 一致；执行前确认目标路径正确并已保留上一版本。也可以上传到带时间戳的 release 目录，再切换只读软链接，降低误覆盖风险。

Nginx 必须按静态多页面查找真实文件或目录：

```nginx
location / {
    try_files $uri $uri/ =404;
}

error_page 404 /404.html;
```

不要配置 `try_files $uri /index.html`。那是 SPA fallback，会把不存在的 URL 错误地返回首页并破坏真实 404。

## 域名与 HTTPS

`src/config/site.ts` 的 `siteConfig.url` 是代码中的唯一正式站点 URL 来源；Astro 配置、页面 canonical、结构化数据和 RSS 都从这里读取。以下静态 Adapter 仍保存可直接部署或抓取的镜像值：

- `public/robots.txt`
- `nginx.conf.example`

`pnpm run check:site` 会核对 Astro 配置、生成页面 canonical、robots sitemap 和 Nginx `server_name` 是否与 `siteConfig.url` 一致。域名变更仍必须由用户明确要求，并同步检查证书与 DNS；DNS 至少配置指向服务器的 A 记录，使用 IPv6 时再配置 AAAA。

HTTPS 可由现有证书管理方案或 Certbot 配置。不要在文档中保存账户凭据或私钥。签发/续期后检查 HTTP 到 HTTPS 的跳转、证书域名、有效期和自动续期。

## 发布后检查

至少检查：

1. 首页 `/`，以及桌面和移动端导航。
2. `/projects/`、一个项目详情、`/notes/`、一个公开文章详情。
3. `/rss.xml`、`/sitemap-index.xml`、`/robots.txt`。
4. 一个不存在的路径返回 404 页面和正确 HTTP 状态。
5. CSS、JavaScript、SVG、图片字体没有 404 或 MIME 错误。自托管 WOFF2 应返回 `font/woff2`；旧 Nginx 的 `mime.types` 可能没有此类型，参考站点示例中的显式映射。
6. 浅色/深色切换、刷新后的主题、Reduced Motion 和关键外链。

可做基础响应检查：

```bash
curl -I https://galilieo.cn/
curl -I https://galilieo.cn/rss.xml
curl -I https://galilieo.cn/not-a-real-page
```

## 简单回滚

发布前保留上一份完整静态产物，例如：

```text
/var/www/releases/2026-07-11-1200/
/var/www/releases/2026-07-10-1800/
```

若使用 `current` 软链接，回滚时把它切换到上一目录，执行 `nginx -t` 后 reload；若直接同步目录，则把备份的上一版静态文件恢复到站点 root。本站无数据库迁移，回滚只涉及静态文件，但仍要重新检查首页、资源和 404。

## 常见问题

- **安装失败或版本不支持**：核对 Node.js 是否为 24.16+ 且低于 25、pnpm 是否为 11.11.0。
- **build 因内容报错**：按 `src/content.config.ts` 检查必填字段、日期格式、URL、布尔值和 `order`。
- **文章没有生成**：确认 `draft: false` 且填写 `publishedAt`。
- **线上能打开 Studio/Admin**：立即停止发布并检查上传源是否误用了仓库根目录；生产只能同步 `dist/`，正常构建不包含本地 Studio。
- **刷新详情页得到首页**：移除 SPA fallback，使用 `$uri $uri/ =404`。
- **真实详情页 404**：确认上传时保留 Astro `directory` 构建的目录与其中 `index.html`。
- **样式或脚本仍是旧版**：检查 CDN/浏览器缓存策略与上传结果；不要只重载 Nginx 来代替更新文件。
- **RSS 或 canonical 域名错误**：检查 `siteConfig.url` 和 `pnpm run check:site` 输出；robots 与 Nginx 静态 Adapter 仍需保持一致。
- **资源 404 或 MIME 错误**：核对 Nginx root、静态文件是否完整、`mime.types` 与示例中的额外类型。

## 可选的 main 自动发布

默认关闭。启用后，main 的 push 或手动运行 Verify 会先验证，再将同一次构建的静态归档交给独立的 production 任务。PR 和其他分支只检查。上传前检查 main 是否仍指向本次提交。SSH 私钥只在发送归档这一步使用。Studio 发布检查仍只更新本地文章。

1. 在 GitHub 仓库设置里创建 production 环境，限制来源为 main，可增加人工审批。保护 main，特别复核工作流和发布脚本的变更。设置仓库变量 `ATLAS_KNOWLEDGE_URL` 为已通过未登录 401 检查的阅读器 HTTPS 根地址。留空时沿用站点配置里的阅读器首页，需要隐藏时设为 `off`。
2. ECS 使用独立的 `atlas-deploy` 非特权账号，不能读取私库、校验文件或其他服务凭据。以下示例使用 Ubuntu 和 Python 3.10+。先备份旧站和 Nginx 配置。若已有站点运行，先把当前发布内容复制到独立的 `releases/initial` 并建立 `current` 软链接。正式站点的 Nginx root 应为 `/var/www/galilieo-portfolio/current`，不可暴露上层目录。确认原页面正常再继续。
3. 在 ECS 安装固定的接收程序，使用专用 SSH 密钥。将接收程序及其父目录保持为 root 所有，给发布账号写入发布目录的权限。只给新密钥设置这一条 authorized_keys 规则，把下方占位替换成公钥。不要复用管理员密钥，也不要给该账号 sudo 权限。

```bash
sudo install -d -o atlas-deploy -g atlas-deploy -m 755 /var/www/galilieo-portfolio /var/www/galilieo-portfolio/releases
sudo install -D -o root -g root -m 755 scripts/atlas-release.py /usr/local/libexec/atlas-release.py
```

```text
restrict,command="/usr/bin/python3 -B /usr/local/libexec/atlas-release.py" <专用公钥>
```

4. 在 production 的环境 Secrets 设置 `ATLAS_DEPLOY_HOST`（仅主机名，默认 SSH 22）、`ATLAS_DEPLOY_KEY`（专用私钥）、`ATLAS_KNOWN_HOSTS`（经 ECS 控制台等可信渠道核对过的主机公钥记录）。禁止在仓库、脚本或对话里保存凭据。
5. 在仓库 Actions 变量设置 `ATLAS_DEPLOY_ENABLED=true` 才会启用，首次手动在 main 运行 Verify，按发布后检查清单核验。若使用旧目录直发，请先完成目录迁移。未启用时仍按手动流程发布。

接收端校验归档摘要、路径、文件类型和必需页面后才原子切换 current。压缩包上限 512 MiB，展开后上限 1 GiB。失败不会主动删除旧版本。运行 `python3 -B tests/atlas_release_test.py` 可在临时目录演练。上线后若发现页面问题，先关闭开关并确认没有正在运行的发布，再在 ECS 本地运行下列命令，最后重新检查页面。

```bash
sudo -u atlas-deploy /usr/bin/python3 -B /usr/local/libexec/atlas-release.py --rollback
```

首次发布若没有 previous 则使用原备份。保留 current 与 previous 指向的两版，其余版本按磁盘情况手动清理。接收程序更新需由站长复核后重新安装。
