# Galilieo Atlas 作品集 V2 高保真定稿

[交互原型与开发说明](../../../sketches/portfolio-v2/README.md) · [夜间首页](night-desktop.webp) · [手机首页](home-mobile.webp) · [心屿详情](heart-desktop.webp)

默认采用居中导航。[右对齐版本](navigation.webp)留作对照。原型独立于正式站，可在本地查看与修改。

![雾白底与海蓝链接的桌面首页](home-desktop.webp)

## 全部页面

下表来自同一份交互原型。浏览器视口分别为桌面 1440 × 1000 和手机 390 × 844 像素。开发笔记、文章归档展示首屏，其他页面为整页截图。阅读页展示从搜索结果进入文章的状态。

| 页面     | 桌面                                                                | 手机                                                              |
| -------- | ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| 首页     | [日间](home-desktop.webp) · [夜间](night-desktop.webp)              | [日间](home-mobile.webp) · [夜间](night-mobile.webp)              |
| 项目列表 | [桌面](works-desktop.webp)                                          | [手机](works-mobile.webp)                                         |
| 心屿详情 | [桌面](heart-desktop.webp)                                          | [手机](heart-mobile.webp)                                         |
| 开发笔记 | [桌面](blog-desktop.webp)                                           | [手机](blog-mobile.webp)                                          |
| 文章阅读 | [桌面](reading-desktop.webp)                                        | [手机](reading-mobile.webp)                                       |
| 个人轨迹 | [桌面](personal-desktop.webp)                                       | [手机](personal-mobile.webp)                                      |
| 文章归档 | [日间](articles-desktop.webp) · [夜间](articles-night-desktop.webp) | [日间](articles-mobile.webp) · [夜间](articles-night-mobile.webp) |
| 关于我   | [桌面](about-desktop.webp)                                          | [手机](about-mobile.webp)                                         |
| 我的简历 | [桌面](resume-desktop.webp)                                         | [手机](resume-mobile.webp)                                        |

## 离线查看与继续修改

在 GitHub 仓库的 `main` 分支点击 **Code → Download ZIP**。解压整个目录后，用浏览器打开 `sketches/portfolio-v2/index.html`。无需安装依赖，保留相对目录即可加载图片。交互需要 JavaScript，外部链接需要联网。

改文案和页面结构看 `index.html`，改版式看 `prototype.css`，归档样式在 `archive.css`，筛选和阅读返回在 `prototype.js`。修改后刷新浏览器即可检查，正式站不会随原型改变。

<details>
<summary>原稿对照与交互复查方法</summary>

| 位置 | 原稿 | 定稿与检查方法 |
| --- | --- | --- |
| 手机首页 | [插画与桌面截图并排](https://github.com/Galilieo/galilieo-atlas/blob/87dddc661f1948e0ff949680d7b7eaf1359bfb41/docs/assets/portfolio-v2/home-mobile.webp) | [心屿记录界面](home-mobile.webp)直接显示心情选项和开发职责。 |
| 心屿详情 | [整页缩略图](https://github.com/Galilieo/galilieo-atlas/blob/87dddc661f1948e0ff949680d7b7eaf1359bfb41/docs/assets/portfolio-v2/heart-mobile.webp) | [记录与回复](heart-mobile.webp)默认可见。点“查看全图”可切换设备。 |
| 开发笔记 | [大幅精选封面](https://github.com/Galilieo/galilieo-atlas/blob/87dddc661f1948e0ff949680d7b7eaf1359bfb41/docs/assets/portfolio-v2/blog-mobile.webp) | [小图与标题并排](blog-mobile.webp)，390 × 844 首屏可读到两篇最新文章的标题。 |
| 搜索与返回 | 搜索曾自动放宽分类，部分笔记的返回按钮固定指向心屿。 | 选“工程笔记”再搜 `LangGraph`，确认保留分类。换搜 `MySQL`，进入[文章](reading-mobile.webp)再返回，检查关键词和位置。 |
| 夜间归档 | 切换深色后仍显示白天的纸船。 | 对照[日间](articles-mobile.webp)与[夜间](articles-night-mobile.webp)，确认横幅和背景同步。 |

</details>

![开发笔记手机首屏](blog-mobile.webp)

![文章归档夜间首屏](articles-night-desktop.webp)

<details>
<summary>个人介绍与简历</summary>

![关于我](about-desktop.webp)

![我的简历](resume-desktop.webp)

</details>

这些图片供开发与设计核对，保持在构建目录之外。心屿使用演示数据，简历基于公开经历排版，实际内容需本人核对。正式站继续使用自己维护的素材与内容源。
