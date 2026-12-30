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
role: 产品与全栈开发
cover: ../../assets/images/covers/scene-bloom.webp
stack:
  - Java
  - Spring Boot
  - MyBatis-Plus
  - MySQL
  - Redis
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
  - 流式输出
  - 多实例任务租约
---

## 项目背景

「心屿」最初是 Spring Boot + Vue 3 的情绪记录与匿名互助社区，已上线用户认证、情绪记录、AI 回复、匿名社区、后台内容管理以及 AI 调用统计。

早期版本把保存心情和等待模型回复放在同一个请求里，上游慢一点页面就会一直卡在提交状态。现在由 Java 服务负责业务数据与任务状态，FastAPI 服务负责提示词和模型调用；保存记录时登记后台任务，页面先完成保存流程。

## 工程实践

以下数据均来自本地基准测试或集成测试环境，不代表线上真实大流量表现。

### 1. 基于 `FOR UPDATE SKIP LOCKED` 的异步任务队列

使用 MySQL 8 的 `FOR UPDATE SKIP LOCKED` 配合 CAS 状态流转领取任务，当前单 worker 提供 3 个并发槽位。在本地单并发、模拟上游耗时 1.3s 的测试条件下，保存接口响应 P50 从 1.32s 降至 6ms。

### 2. 版本校验与中断保护

后台结果写回前同时校验 `content_version` 与 `attempt_count`，防止旧回复覆盖用户编辑后的内容。6 类竞态场景 × 300 轮压测中出现 0 次错误写回。进程遇到 `kill -9` 等异常退出时，任务标记为 `execution_interrupted`，不自动重跑，避免重复调用。

### 3. Redis Lua 多窗口原子限流与降级

用 Redis Lua 脚本做多窗口原子限流，设置 200ms 超时；Redis 不可用时在 30s 冷却期内降级为本地限流。真实 Redis 集成测试中，50 个线程争抢 20 个配额，恰好 20 次通过。

### 4. `performance_schema` 排查 N+1 查询

通过 MySQL `performance_schema` 定位社区列表页的 N+1 查询并合并批量查询。在本地 1,050 条帖子数据下，单次请求 SQL 执行数从 2,102 条降至 5 条。

## 下一步

- 多轮对话
- 轻量长期记忆
- 流式输出
- 多实例任务租约
