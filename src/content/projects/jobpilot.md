---
title: JobPilot
subtitle: 对话式求职助手
description: 用已确认的个人经历匹配岗位、生成简历草稿，并在正式写入前请求确认。
homepageDescription:
  - 一个帮助整理岗位和简历材料的本地 Agent 项目。
  - 通过用户确认过的经历约束生成结果，用离线样本检查不实陈述和操作确认。
date: 2026-11
status: 本地 V1
typeLabel: 个人项目
role: AI 应用开发 / Full Stack
stack:
  - Python
  - FastAPI
  - LangGraph
  - PostgreSQL
  - React
private: true
featured: false
order: 4
currentCapabilities:
  - 岗位描述整理和经历匹配
  - 基于个人事实的简历草稿
  - 正式写入前暂停并请求确认
---

## 为什么做

针对不同岗位改简历时，我经常要回头找一段经历的依据。JobPilot 把岗位描述、已经确认的个人经历和简历草稿放在同一个对话流程里，方便查清每一条陈述来自哪里。

## 两个关键设计

生成草稿时先查找用户确认过的经历，再根据岗位要求组织表述。证据不足的地方保留给用户补充。

查看岗位和生成草稿可以继续执行。正式写入由 LangGraph 暂停流程，等用户确认后再恢复。用离线样本检查草稿是否保留事实依据，以及关键操作是否等到确认。

## 当前状态

本地 V1 已完成岗位整理、简历草稿和确认流程，验证使用离线样本。
