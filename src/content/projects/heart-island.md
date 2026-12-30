---
title: heart-island 心屿
subtitle: AI 情绪记录与匿名互助社区
description: 一个基于 Spring Boot 与 Vue 3 开发的 AI 情绪记录与匿名互助社区。
homepageDescription:
  - 一个基于 Spring Boot 与 Vue 3 开发的 AI 情绪记录与匿名互助社区。
  - 已上线情绪记录、AI 回复和匿名社区。保存记录后，后台任务负责生成回复，页面可以先完成保存流程。
date: 2026-05
status: 已上线
typeLabel: 个人长期项目
role: Product / Full Stack
cover: ../../assets/images/covers/scene-bloom.webp
stack:
  - Java
  - Spring Boot
  - MyBatis-Plus
  - MySQL
  - FastAPI
  - Vue 3
  - Pinia
  - LLM API
website: https://heart-island.cn
private: false
featured: true
order: 1
currentCapabilities:
  - 用户注册与登录
  - 情绪记录与 AI 回复
  - 匿名社区发帖与互动
  - 后台内容管理
  - AI 调用记录与统计
  - 后台生成与重试
inDevelopment:
  - 多轮对话
  - 轻量长期记忆
  - 情绪周报
  - SSE 流式回复
  - RAG 与工具调用
---

## 项目背景

「心屿」最初是一个 Spring Boot 与 Vue 3 项目。模型调用可能需要较长时间，保存心情和等待 AI 回复共用一个请求时，页面也得跟着等。现在由后端在保存记录时登记任务，再由后台生成回复。

## 项目定位

一个基于 Spring Boot 与 Vue 3 开发的 AI 情绪记录与匿名互助社区。

## 核心功能

- 用户注册与登录
- 情绪记录与 AI 回复
- 匿名社区发帖与互动
- 后台内容管理
- AI 调用记录与统计

## 当前完成度

项目已上线用户认证、情绪记录、AI 回复、匿名社区和后台内容管理。Java 服务处理业务数据和任务状态，FastAPI 服务负责提示词和模型调用。后台任务按内容版本关联结果，避免旧回复覆盖用户修改后的记录。

## 下一步规划

- 多轮对话
- 轻量长期记忆
- 情绪周报
- SSE 流式回复
- RAG 与工具调用
