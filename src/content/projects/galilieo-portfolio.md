---
title: Galilieo Atlas
subtitle: 个人项目与开发笔记站点
description: 用于整理个人项目、实习经历、技术文章和阶段性思考的长期网站。
homepageDescription:
  - 用于整理个人项目、实习经历、技术文章和阶段性思考的长期网站。
  - 当前已完成项目与博客详情、归档、双主题、响应式布局和静态部署基础能力，并保持低成本持续维护。
date: '2026'
status: 持续维护
typeLabel: 个人网站
role: 个人站点 / 前端工程
cover: ../../assets/images/atlas/galilieo-portfolio.webp
stack:
  - Astro
  - TypeScript
  - Markdown / MDX
  - CSS
  - SVG
private: false
featured: false
order: 4
statusLabel: 持续维护
---

## 为什么维护这个站点

把零散的实习复盘、项目设计取舍和排障记录收拢到同一个地方，方便自己回查，也对外展示已经核实的工程实践。

## 当前完成度

当前版本已经具备项目与文章详情、归档、RSS、sitemap、双主题、响应式布局、无 JavaScript 回退和 Nginx 静态部署说明。

## 近期维护

2026 年 11 月优化了文章首屏和资源加载。文章标题在小屏上更早出现，封面增加了 AVIF 与 WebP 支持，自托管字体改为按需加载。发布后检查了公网字体响应，并补齐了 Nginx 的 WOFF2 类型映射。

这次发布的检查过程整理在[《首页已经返回 200，静态站还要验什么》](/notes/static-site-release-resource-checks/)。
