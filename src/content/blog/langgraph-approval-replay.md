---
title: '只点了一次批准，LangGraph 为什么发了两封邮件'
description: '从一次节点重跑看 interrupt 的恢复位置，再把审批、过期检查和邮件投递拆开。'
publishedAt: 2026-12-30
category: 'AI 应用学习'
tags:
  - 'LangGraph'
  - 'Agent'
  - '幂等性'
cover: ../../assets/images/covers/scene-crossing.webp
draft: false
featured: false
order: 25
homepageState: 已发布
---

假设一个助手可以起草公告。发给全员之前，审核人先收到一封提醒邮件，打开页面点批准。很自然会把逻辑写在同一个节点里。

```python
def review(state):
    send_review_email(state["draft_id"])
    approved = interrupt({"preview": state["preview"]})
    return {"approved": approved}
```

这段示意代码有个陷阱。审核人只点一次批准，也可能收到两封提醒。

## 顺着恢复动作走一遍

第一次运行，节点发出提醒，执行到 `interrupt()` 时暂停。服务把中断信息交给前端，等待审核。

之后，服务使用同一条线程的 `thread_id`，向图传入 `Command(resume=True)`。LangGraph 会从被中断节点的开头重新执行。于是提醒又发了一次。走到对应的 `interrupt()` 调用时，代码才拿到传入的 `True`。

两封邮件的时间差通常能提供线索。如果第二封恰好在批准时出现，可以先查节点执行记录，再看前端有没有重复提交。

## 让等待节点只等一个结果

下面是拆分后的等待节点。它只展示一个已保存的提案，并接收决定。

```python
from langgraph.types import interrupt

def await_review(state):
    decision = interrupt({
        "proposal_id": state["proposal_id"],
        "version": state["version"],
        "preview": state["preview"],
    })
    return {"decision": decision}
```

前一个节点负责保存提案和提醒任务。给提醒任务设一个唯一键，例如“提案 ID、版本、提醒类型”的组合。重跑时复用已有记录。跨请求等待还需要持久化的 checkpointer，以及能在恢复请求中找回的线程标识。

后一个节点负责执行。它从服务端重新读取审批记录，检查审核人权限、提案版本和当前状态。前端返回的布尔值本身不能充当授权凭证。

## 一个容易漏掉的测试

先打开第 3 版公告的审批页，暂时别点按钮。另开一个窗口，把收件人从测试组改成全员，保存为第 4 版。现在回到旧页面点击批准。

我希望看到的是第 3 版已经过期，第 4 版仍待审核，发送队列里没有全员邮件。可以在同一个数据库事务中按版本和待审状态更新记录，只有更新成功才写入发送任务。

最后还有一次故障值得模拟。邮件服务已经接收请求，发送进程却在保存回执前退出。数据库唯一键只能阻止重复建任务。要避免投递两次，还要看邮件服务是否支持幂等键或按请求编号核对投递结果。无法确认时，先把任务留给核对流程。

参考 [LangGraph 的中断与恢复文档](https://docs.langchain.com/oss/python/langgraph/interrupts)。
