---
title: '两个 Worker 同时取任务，SKIP LOCKED 管到哪一步'
description: '用两个 MySQL 会话拆开领取、执行和回写，看看旧 Worker 晚到的结果该如何处理。'
publishedAt: 2026-12-30
category: '工程笔记'
tags:
  - 'MySQL'
  - '并发'
  - '任务队列'
cover: ../../assets/images/covers/scene-neonbus.webp
draft: false
featured: false
order: 26
homepageState: 已发布
---

一张表里有两条待执行的报表任务，编号 41 和 42。两个 Worker 同时醒来，都想拿最早的那一条。假如第一个 Worker 正在生成报表，第二个要等它算完吗？

把事务停在不同位置，就能看到两种很不一样的等待。

## 在两个会话里试一次

下面的示例使用 MySQL 8 的 InnoDB 表。用独立的测试库，在会话 A 先准备数据。

```sql
CREATE TABLE report_job (
  id BIGINT PRIMARY KEY,
  status VARCHAR(16) NOT NULL,
  attempt INT NOT NULL DEFAULT 0,
  result_key VARCHAR(128),
  INDEX claim_order (status, id)
) ENGINE=InnoDB;

INSERT INTO report_job (id, status)
VALUES (41, 'queued'), (42, 'queued');
```

在会话 A 执行到这里，先别提交。

```sql
START TRANSACTION;
SELECT id, attempt FROM report_job
WHERE status = 'queued'
ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
```

再在会话 B 运行同一段领取查询。在按上面的联合索引顺序扫描、只锁住第一条候选记录的情况下，A 拿到 41，B 跳过它拿到 42。可以用执行计划检查扫描路径。扫描范围越大，锁住的记录也可能越多。

在 A 里把任务标成运行中并提交。B 也要对自己拿到的 42 做同样的更新和提交。实际程序用查询返回的 ID 绑定参数。

```sql
UPDATE report_job
SET status = 'running', attempt = attempt + 1
WHERE id = 41 AND status = 'queued';
COMMIT;
```

只有更新一行且提交成功后才开始生成报表。此时行锁已经释放。其他 Worker 跳过 41 的原因也变了，查询条件已经排除了运行中的任务。

## 如果 41 号任务跑了两次

设想第一次生成很慢。调度器按超时策略把 41 重新排队，另一台机器领走它，尝试号变成 2。第二次先完成，第一次晚了三分钟才回来。

如果只按任务 ID 写回，旧结果就可能覆盖新结果。让每次尝试写入独立文件，再用领取时确定的尝试号更新结果指针。

```sql
UPDATE report_job
SET status = 'done', result_key = 'reports/41/1.csv'
WHERE id = 41 AND status = 'running' AND attempt = 1;
```

这次更新应影响零行。旧 Worker 到这里就该停止，不能去覆盖新文件或发出完成通知。

## 什么时候可以重试

报表通常可以重算，代价是多用一些计算资源。换成付费接口，超时只说明本地没等到响应，远端可能已经扣费。重试前要先核对外部请求状态，或沿用同一个业务幂等键。

我会把队列测试分成两场。第一场让两个 Worker 同时来，检查能否领到不同任务。第二场故意让旧 Worker 最后回来，检查它还能改动什么。只有第一场能靠观察行锁回答。

参考 [MySQL 的锁定读文档](https://dev.mysql.com/doc/refman/8.0/en/innodb-locking-reads.html)。
