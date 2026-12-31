---
title: '首页已经返回 200，静态站还要验什么'
description: '从 Atlas 一次 WOFF2 响应类型修复出发，区分静态构建、部署和公网验收。'
publishedAt: 2026-12-30
category: 工程笔记
tags:
  - 静态站
  - 部署
  - Nginx
cover: ../../assets/images/covers/scene-skyline.webp
draft: false
featured: true
order: 22
homepageState: 已发布
---

## 首页 200 只覆盖了一个请求

Atlas 把页面、样式和自托管字体一起构建，再由 Nginx 提供静态文件。2026 年 11 月的更新上线后，公网首页能打开，字体文件也能取到。但打开网络面板检查，WOFF2 的响应类型是 `application/octet-stream`。

构建工具已经生成了字体文件。具体怎样把它交给浏览器，由线上 Nginx 的类型映射决定。这是我后来把资源响应头加入发布检查的原因。

## 从 HTML 追到真实资源

先打开一个正文页，找出 HTML 实际引用的字体、样式或封面 URL，再看公网响应。对于字体，我检查状态、内容类型，以及手机宽度下正文是否按预期换行。即使目录里有一个同名资源，手工拼出的 URL 也可能避开真实页面经过的缓存和代理。

可以直接检查资源响应头。把 `WOFF2_URL` 设为刚从页面里找到的公网字体地址：

```bash
curl -fsSI "$WOFF2_URL"
```

这次修复在 Nginx 中登记了 WOFF2 类型。配置检查和 reload 完成后，再请求同一个 URL，确认返回 `Content-Type: font/woff2`。如果 HEAD 响应和页面表现不一致，再用浏览器网络面板核对实际的 GET 请求。

## 把验证拆成三个能回答的问题

1. **构建成功了吗？** 运行项目的统一验证，确认路由和资源完整生成。
2. **实际部署了哪一版？** 对照提交、产物和线上 release，记录回滚目标。
3. **访客拿到了什么？** 抽查首页、文章、字体和未知路由，并在浏览器里复查核心页面。

构建结果、发布版本和公网响应各自留一条记录。下一次遇到资源异常，就可以先确认它发生在哪一段，再决定修配置、刷新缓存，还是切回上一版。

这次使用的类型映射也补到了 [Atlas 的 Nginx 配置示例](https://github.com/Galilieo/galilieo-atlas/blob/06e858172679b85115d51387f4484315d9b19631/nginx.conf.example)。
