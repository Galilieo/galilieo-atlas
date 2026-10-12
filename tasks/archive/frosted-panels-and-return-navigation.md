# 磨砂面板与统一返回入口

- 状态：已完成（2026-10-12，含阿里云发布）
- 目标：修复开发与生产 CSS 的磨砂差异，增强首页磨砂质感，统一子页面左上角无框返回入口。
- 范围：共享布局与样式、首页材质 token、生成产物检查、设计维护指南。
- 不修改范围：文案、首页结构、心屿 SVG、数据源、依赖和生产配置；初始范围不自动提交或推送，发布后用户追加要求同步 GitHub。
- 步骤：复现 CSS 压缩问题；修复属性顺序；校准双主题材质；共享返回入口；验证并归档。
- 验收：生产 CSS 保留标准 backdrop-filter；仅文章详情、项目详情、在校经历显示左上角无框返回链接，主页面不显示；双主题、响应式、Reduced Motion、无 JavaScript 可读。
- 命令：pnpm run verify、pnpm run preview、git diff --check。
- 风险：磨砂依赖浏览器支持；发布前须核对阿里云实际站点 root 并备份旧产物。

## 完成结果

- 本地实现完成，`pnpm run verify` 全链通过，107 个 Node 测试通过。
- 生产预览通过 1440×1000、1024×768、390×844 双主题与返回跳转检查；Reduced Motion、无 JavaScript、键盘焦点、移动菜单、Astro 页面往返、RSS/sitemap/404 已检查。
- 生产 CSS 保留 18 处标准磨砂属性及 18 处 WebKit 属性。未实测 Safari，当前环境未安装 WebKit 引擎。
- 已按用户明确要求发布阿里云站点：`/var/www/galilieo-portfolio/current` 原子切换到 `releases/20261012-frosted-return-v2`。原 `releases/20260830-162641-8d921a7-beian-badge` 完整保留，回滚目标另存于站点根目录的 `previous-before-20261012-frosted-return.txt`。未修改 Nginx 配置，`nginx -t` 通过。
- 公网首页 HTML 与 CSS 和本地验证产物字节一致；主要页面、文章/项目详情、RSS/sitemap 返回 200，未知路径与 Studio/Admin 返回真实 404。线上浏览器已检查桌面双主题、390px 手机、返回位置和实际跳转；GitHub API 403 呈现已有离线回退，未出现新的脚本错误。
- 初次 Mac 归档带 AppleDouble 元数据，在切换前被检查拦住；重新使用 `COPYFILE_DISABLE=1 tar --no-xattrs` 生成干净包。干净包 SHA256：`8bf2120fcc67a18dc005ae9f036b0cf3a0a1a3af66ebd187f59efcb95e02bd1a`。
- 已按用户确认配置本机 `aliyun-galilieo` SSH 别名与独立密钥，服务器公钥允许列表和本机 config 均已备份；严格主机指纹核验通过，SSH 实际登录成功。Clash 全局 TUN 导致普通连接在认证前关闭；该别名仅通过 `/usr/bin/nc -b en0` 绑定 Wi-Fi，不修改全局代理设置。用户在发布后追加要求提交并推送本轮源码到 GitHub `main`。
