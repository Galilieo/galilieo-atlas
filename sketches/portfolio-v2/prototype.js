/* global document, window, navigator, location, innerHeight, scrollY, sessionStorage, Option, setTimeout */

const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
let current,
  stage = 0;
$('#theme').onclick = () => {
  let dark = document.body.classList.toggle('dark');
  chooseView(view);
  $('#theme').textContent = dark ? '☾' : '☼';
};
const phonePreview = window.matchMedia($('#gallery source').media);
let view = phonePreview.matches ? 'detail' : 'sample';
function chooseView(v) {
  view = v;
  for (const b of all('[data-view]'))
    b.setAttribute('aria-pressed', String(b.dataset.view === view));
  const id = view + (document.body.classList.contains('dark') ? '-dark' : '-light');
  for (const im of all('#gallery img')) im.hidden = im.id !== id;
  $('#expand').textContent = view === 'art' ? '查看全图' : '示例数据 · 查看全图';
}
for (const b of all('[data-view]')) b.onclick = () => chooseView(b.dataset.view);
chooseView(view);

let isMobile = false;
function fillZoom() {
  const im = $('#gallery img:not([hidden])');
  $('#zoomLabel').textContent = view === 'art' ? '心屿 · 项目插画' : '心屿 · 示例数据';
  $('#zoom').classList.toggle('mobile-preview', isMobile);
  $('#zoom').classList.toggle('art-preview', view === 'art');
  $('#swapDevice').hidden = view === 'art';
  $('#swapDevice').textContent = isMobile ? '查看桌面版' : '查看手机版';
  $('#zoom img').src = isMobile ? im.closest('picture').querySelector('source').srcset : im.src;
  $('#zoom img').alt = im.alt;
  $('#zoom').scrollLeft = 0;
  $('#zoom').scrollTop = 0;
}
$('#swapDevice').onclick = () => {
  isMobile = !isMobile;
  fillZoom();
};
$('#openView').onclick = $('#expand').onclick = () => {
  isMobile = phonePreview.matches && view !== 'art';
  fillZoom();
  $('#zoom').showModal();
};
$('#closeZoom').onclick = () => $('#zoom').close();
$('#zoom').onclick = (e) => {
  if (e.target === $('#zoom')) $('#zoom').close();
};
$('#save').onclick = () => {
  stage = (stage + 1) % 3;
  $('#status').textContent = [
    '草稿 · 仅作演示',
    '已保存，可以离开了。AI 正在生成回复。',
    '示例回复 · 那段绕远的路，给了你一场晚霞。',
  ][stage];
  $('#save').textContent = ['保存心情 →', '查看示例回复 →', '重新演示 ↺'][stage];
};
for (const b of all('.top')) b.onclick = () => window.scrollTo(0, 0);
for (const b of all('.type'))
  b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    const reader = b.closest('.read');
    const anchor = Array.from(reader.querySelectorAll('.text > *')).find(
      (el) => el.getBoundingClientRect().bottom > 0,
    );
    const offset = anchor?.getBoundingClientRect().top;
    b.setAttribute('aria-pressed', on);
    b.textContent = on ? 'A－' : 'A＋';
    b.setAttribute('aria-label', on ? '恢复字号' : '放大正文');
    reader.style.setProperty('--size', on ? '21px' : '');
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - offset);
    track();
  };
for (const b of all('.copy'))
  b.onclick = async () => {
    const c = b.parentNode.nextElementSibling.querySelector('code');
    try {
      await navigator.clipboard.writeText(c.textContent);
      b.textContent = '已复制';
    } catch {
      const r = document.createRange();
      r.selectNodeContents(c);
      const s = window.getSelection();
      s.removeAllRanges();
      s.addRange(r);
      b.textContent = '已选中，可手动复制';
    }
    setTimeout(() => (b.textContent = '复制代码'), 2000);
  };
function track() {
  if (!current || !current.classList.contains('read')) {
    $('#progress').style.transform = 'scaleX(0)';
    return;
  }
  const hs = Array.from(current.querySelectorAll('.text h2'));
  let active = hs.filter((h) => h.getBoundingClientRect().top < 110).pop() || hs[0];
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) active = hs.at(-1);
  for (const link of current.querySelectorAll('.rail>a'))
    link.classList.toggle('now', link.hash === '#' + active.id);
  $('#progress').style.transform =
    'scaleX(' +
    Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) +
    ')';
}
const articles = [
  {
    page: 'ai-native-builder',
    slug: 'ai-native-builder',
    title: 'AI-Native Builder：当项目可以自己跑，我想把时间留给谁',
    desc: '从让云端 Agent 在我离开后继续工作，到重新考虑专精、收入和闲暇。我想给省下来的时间留一个去处。',
    cat: '个人随笔',
    tags: ['AI 原生', '个人发展', 'Agent'],
    featured: true,
    date: '2026.12.30',
    cover: '../../assets/images/covers/scene-skywhale.webp',
  },
  {
    page: 'langgraph-approval-replay',
    slug: 'langgraph-approval-replay',
    title: '只点了一次批准，LangGraph 为什么发了两封邮件',
    desc: '从一次节点重跑看 interrupt 的恢复位置，再把审批、过期检查和邮件投递拆开。',
    cat: 'AI 应用学习',
    tags: ['LangGraph', 'Agent', '幂等性'],
    featured: false,
    date: '2026.12.30',
    cover: '../../assets/images/covers/scene-crossing.webp',
  },
  {
    page: 'sql',
    slug: 'mysql-skip-locked-worker',
    title: '两个 Worker 同时取任务，SKIP LOCKED 管到哪一步',
    desc: '用两个 MySQL 会话拆开领取、执行和回写，看看旧 Worker 晚到的结果该如何处理。',
    cat: '工程笔记',
    tags: ['MySQL', '并发', '任务队列'],
    featured: false,
    date: '2026.12.30',
    cover: '../../assets/images/covers/scene-neonbus.webp',
  },
  {
    page: 'prompt-cache-prefix',
    slug: 'prompt-cache-prefix',
    title: '提示词只改了一个时间戳，缓存为什么掉了',
    desc: '用两次文档问答请求定位第一个变化的 token，再用一次对照实验区分前缀失效与回答变慢。',
    cat: 'AI 应用学习',
    tags: ['Prompt Caching', '大模型', '性能优化'],
    featured: false,
    date: '2026.12.30',
    cover: '../../assets/images/covers/scene-rainwindow.webp',
  },
  {
    page: 'static-site-release-resource-checks',
    slug: 'static-site-release-resource-checks',
    title: '首页已经返回 200，静态站还要验什么',
    desc: '从 Atlas 一次 WOFF2 响应类型修复出发，区分静态构建、部署和公网验收。',
    cat: '工程笔记',
    tags: ['静态站', '部署', 'Nginx'],
    featured: true,
    date: '2026.12.30',
    cover: '../../assets/images/covers/scene-skyline.webp',
  },
  {
    page: 'ionic-cached-navigation-and-refresh',
    slug: 'ionic-cached-navigation-and-refresh',
    title: 'Ionic 缓存页面里，URL 变化、页面显示和数据刷新为什么是三件事',
    desc: '从嵌套 Router Outlet、页面缓存和返回来源出发，复盘跨模块预览与列表刷新策略的边界。',
    cat: '前端与移动端',
    tags: ['Ionic', '状态管理', '问题排查'],
    featured: false,
    date: '2026.08.27',
    cover: null,
  },
  {
    page: 'learn-after-fixing-bugs',
    slug: 'learn-after-fixing-bugs',
    title: '修复 Bug 之后，怎样真正吃透相关代码',
    desc: '从状态来源、正常路径、框架生命周期和测试脚本四个角度，整理一次修复结束后继续读懂系统的方法。',
    cat: '工程笔记',
    tags: ['问题排查', '状态管理', '工程实践'],
    featured: false,
    date: '2026.08.27',
    cover: null,
  },
  {
    page: 'purchase-eligibility-entitlement-orchestration',
    slug: 'purchase-eligibility-entitlement-orchestration',
    title: '付费页面里，入口参数为什么不能代替真实权益状态',
    desc: '复盘一次付费页面的状态错位：路由参数只说明用户从哪里来，真实权益仍应由可验证的数据源决定。',
    cat: '工程笔记',
    tags: ['状态管理', '问题排查'],
    featured: false,
    date: '2026.08.27',
    cover: '../../assets/images/covers/scene-fujigate.webp',
  },
  {
    page: 'recoverable-async-tasks-need-server-id',
    slug: 'recoverable-async-tasks-need-server-id',
    title: '一个一直显示“生成中”的任务，为什么不能直接重新提交',
    desc: '从本地任务快照、服务端任务标识和恢复语义出发，复盘异步生成页面刷新后的安全恢复边界。',
    cat: '工程笔记',
    tags: ['AI 应用', '异步任务', '状态管理'],
    featured: true,
    date: '2026.08.27',
    cover: '../../assets/images/covers/scene-turbine.webp',
  },
  {
    page: 'video-element-box-vs-object-fit',
    slug: 'video-element-box-vs-object-fit',
    title: '为什么 object-fit: contain 仍然会让视频控制条被裁切',
    desc: '从父级媒体舞台、video 元素盒子、固有尺寸（intrinsic size）与 overflow 出发，复盘一次低高度窗口中的原生控制条裁切问题。',
    cat: '前端与移动端',
    tags: ['CSS', '问题排查'],
    featured: false,
    date: '2026.08.27',
    cover: '../../assets/images/covers/scene-deepblue.webp',
  },
  {
    page: 'ai-creation-web-migration',
    slug: 'ai-creation-web-migration',
    title: '把 AI 生图与生视频迁到 Web 时，真正需要迁移的是什么',
    desc: '复盘一次从移动端 AI 媒体生成业务迁移到 Vue Web 的过程：如何拆分平台能力、异步任务、图片与视频表单，以及跨路由草稿恢复。',
    cat: '前端与移动端',
    tags: ['AI 应用', 'Vue 3', '异步任务'],
    featured: false,
    date: '2026.08.04',
    cover: null,
  },
  {
    page: 'chat-tts-three-boundaries',
    slug: 'chat-tts-three-boundaries',
    title: '一个聊天 TTS 按钮，为什么要拆成三层边界',
    desc: '从会话开关、消息是否可朗读到 App 后台播放，复盘 Ionic + Vue 聊天 TTS 的权限、内容与生命周期设计。',
    cat: '前端与移动端',
    tags: ['Ionic', 'Vue 3', 'TTS'],
    featured: true,
    date: '2026.08.04',
    cover: '../../assets/images/covers/scene-stardust.webp',
  },
  {
    page: 'first-internship-collaboration',
    slug: 'first-internship-collaboration',
    title: '进入第一份开发实习后，我对真实项目协作的理解',
    desc: '从分支整合、产品规则确认、验证边界和提交范围出发，整理我进入真实项目后逐渐建立的协作方法。',
    cat: '实习复盘',
    tags: ['实习', '协作', '工程实践'],
    featured: false,
    date: '2026.08.04',
    cover: null,
  },
  {
    page: 'capacitor-android-media-save-debugging',
    slug: 'capacitor-android-media-save-debugging',
    title: '一个两行修复，为什么从 Vue 一直追到了 Android 原生插件？',
    desc: '从正常与失败保存路径的第一次分叉出发，复盘一次跨越 Vue、Capacitor、Android MediaStore 和 Git 历史的媒体保存问题。',
    cat: '前端与移动端',
    tags: ['Vue 3', 'Capacitor', 'Android', '问题排查'],
    featured: false,
    date: '2026.07.17',
    cover: null,
  },
  {
    page: 'ai-media-task-evidence-chain',
    slug: 'ai-media-task-evidence-chain',
    title: 'AI 图片与视频任务异常时，怎样建立一条完整证据链',
    desc: '从请求图片、任务 ID、轮询结果到最终资源，复盘移动端 AI 异步生成问题的前后端边界与排查方法。',
    cat: '工程笔记',
    tags: ['AI 应用', '异步任务', '问题排查'],
    featured: false,
    date: '2026.07.13',
    cover: null,
  },
  {
    page: 'internship-notes-for-resume',
    slug: 'internship-notes-for-resume',
    title: '如何整理一次实习问题，让它以后能写进简历和面试',
    desc: '把零散日报整理成问题、证据、方案、验证和边界五部分，让一次 Bug 排查沉淀为可以复述的工程经验。',
    cat: '工程笔记',
    tags: ['实习', '问题排查'],
    featured: false,
    date: '2026.07.13',
    cover: '../../assets/images/covers/scene-window.webp',
  },
  {
    page: 'ionic-capacitor-platform-back',
    slug: 'ionic-capacitor-platform-back',
    title: 'Ionic + Capacitor 项目中，Android 和 iOS 的返回行为有什么区别',
    desc: '从 Android ionBackButton 到 iOS swipeBackEnabled，复盘混合应用中路由、全局弹窗和页面内弹窗的分层返回处理。',
    cat: '前端与移动端',
    tags: ['Ionic', 'Android', 'iOS'],
    featured: false,
    date: '2026.07.13',
    cover: null,
  },
  {
    page: 'webview-chat-history-scroll-anchor',
    slug: 'webview-chat-history-scroll-anchor',
    title: '3000 条聊天记录下，怎样保持历史消息加载后的阅读位置',
    desc: '从 visibleStartIndex、scrollHeight 差值补偿到虚拟列表取舍，复盘 Android WebView 长聊天记录的阶段性优化。',
    cat: '前端与移动端',
    tags: ['Android', '性能优化', '问题排查'],
    featured: false,
    date: '2026.07.13',
    cover: '../../assets/images/covers/scene-seashore.webp',
  },
  {
    page: 'android-back-gesture-debugging',
    slug: 'android-back-gesture-debugging',
    title: '一次 Android 返回手势问题的完整排查过程',
    desc: '从路由栈、组件弹窗和系统返回事件三个层次，复盘一次 Ionic 应用中 Android 返回行为的统一处理。',
    cat: '前端与移动端',
    tags: ['Android', 'Ionic', '问题排查'],
    featured: false,
    date: '2026.07.11',
    cover: '../../assets/images/covers/scene-alley.webp',
  },
  {
    page: 'ionic-cached-tabs-scroll-container',
    slug: 'ionic-cached-tabs-scroll-container',
    title: 'Ionic 缓存 Tab 中，怎样找到当前真正的滚动容器',
    desc: '从 iOS statusTap 需求出发，复盘 Ionic 页面缓存、嵌套 Tab、虚拟视频流和多种滚动容器的识别与策略分流。',
    cat: '前端与移动端',
    tags: ['Ionic', 'iOS', '问题排查'],
    featured: false,
    date: '2026.07.11',
    cover: null,
  },
  {
    page: 'virtual-list-height-and-transform',
    slug: 'virtual-list-height-and-transform',
    title: '虚拟列表中，为什么组件看得见却仍会被下一项遮挡',
    desc: '从真实内容高度、虚拟列表占位高度和 transform 布局语义，复盘一次只在 iOS 真机出现的模块遮挡问题。',
    cat: '前端与移动端',
    tags: ['虚拟列表', 'iOS', '问题排查'],
    featured: false,
    date: '2026.07.11',
    cover: null,
  },
  {
    page: 'log',
    slug: 'heart-island-multi-turn-memory',
    title: '心屿为什么需要多轮对话和轻量长期记忆',
    desc: '记录 2026 年 7 月「心屿」早期阶段关于多轮对话与轻量长期记忆的规划设想。',
    cat: '项目日志',
    tags: ['AI 应用', '多轮对话'],
    featured: false,
    date: '2026.07.10',
    cover: '../../assets/images/covers/scene-biolum.webp',
  },
];
function feed(arr, home = false) {
  return arr
    .map(
      (p) =>
        '<a href="#' +
        p.page +
        '">' +
        (home ? '<small>' + p.date.slice(5) + '　' + p.cat + '</small>' : '') +
        '<b>' +
        p.title +
        '</b><p>' +
        p.desc +
        '</p>' +
        (home ? '' : '<small>' + p.cat + '　·　' + p.date + '</small>') +
        '</a>',
    )
    .join('');
}
$('#featured').innerHTML = feed(articles.filter((p) => p.featured).slice(0, 3), true);
let field = 'cat',
  choice = '',
  oldest = false;
function findNotes() {
  const terms = $('#find').value.trim().toLowerCase().split(/\s+/);
  const filtered = articles.filter((p) =>
    terms.every((t) => [p.cat, p.title, p.desc, ...p.tags].join(' ').toLowerCase().includes(t)),
  );
  const options = new Map();
  for (const p of filtered)
    for (const f of [p[field]].flat()) options.set(f, (options.get(f) || 0) + 1);
  if (choice && !options.has(choice)) options.set(choice, 0);
  const group = $('#choices');
  const tags = $('#tagChoice');
  group.replaceChildren();
  tags.replaceChildren();
  for (const [name, count] of [
    ['', filtered.length],
    ...[...options].sort((a, b) => b[1] - a[1]),
  ]) {
    const b = document.createElement('button');
    b.textContent = name || '全部文章';
    const n = document.createElement('small');
    n.textContent = count;
    b.append(n);
    b.setAttribute('aria-pressed', String(name === choice));
    b.onclick = () => {
      choice = name;
      findNotes();
      const selected = group.querySelector('[aria-pressed=true]');
      selected.focus({ preventScroll: true });
      selected.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    group.append(b);
    if (field === 'tags') {
      const title = name ? name + ' · ' + count + ' 篇' : '全部标签（' + options.size + '）';
      tags.add(new Option(title, name, false, name === choice));
    }
  }
  let results = filtered.filter((p) => !choice || [p[field]].flat().includes(choice));
  $('#blogCount').textContent = (choice || '全部文章') + '，共 ' + results.length + ' 篇';
  const displayPick = !choice && !terms[0] && !oldest;
  $('.pick').hidden = !displayPick;
  if (displayPick) results = results.filter((p) => p.page !== 'ai-native-builder');
  if (oldest) results.reverse();
  $('#found').innerHTML = feed(results);
  $('#empty').hidden = results.length > 0;
  if (!results.length) {
    $('#empty p').textContent = (choice ? '「' + choice + '」中' : '') + '没有匹配的文章。';
    $('#clearAll').textContent = filtered.length
      ? '在全部文章中查看 ' + filtered.length + ' 篇匹配 →'
      : '清空搜索';
    $('#clearAll').onclick = () => {
      if (filtered.length) choice = '';
      else $('#find').value = '';
      findNotes();
      $('#find').focus();
    };
  }
  $('#result').textContent = choice || (terms[0] ? '搜索结果' : oldest ? '全部文章' : '最新文章');
  $('#sortBlog').textContent = oldest ? '最早在前 ↑' : '最新在前 ↓';
  $('#cats').setAttribute('aria-pressed', String(field === 'cat'));
  $('#tags').setAttribute('aria-pressed', String(field === 'tags'));
}
$('#find').oninput = findNotes;
$('#tagChoice').onchange = (e) => {
  choice = e.target.value;
  findNotes();
};
$('#sortBlog').onclick = () => {
  oldest = !oldest;
  findNotes();
};
for (const button of [$('#cats'), $('#tags')])
  button.onclick = () => {
    const next = button.id === 'cats' ? 'cat' : 'tags';
    if (field === next) return;
    choice = '';
    field = next;
    findNotes();
  };
findNotes();
const archiveHost = $('#yearbook'),
  shadow = archiveHost.attachShadow({ mode: 'open' });
let updateYear;
function mountYear() {
  if (updateYear) return;

  shadow.append($('#archive-template').content.cloneNode(true));
  const root = shadow;

  const posts = [
      [
        '2026-12-30',
        'AI-Native Builder：当项目可以自己跑，我想把时间留给谁',
        '个人随笔',
        ['AI 原生', '个人发展', 'Agent'],
        'ai-native-builder',
      ],
      [
        '2026-12-30',
        '只点了一次批准，LangGraph 为什么发了两封邮件',
        'AI 应用学习',
        ['LangGraph', 'Agent', '幂等性'],
        'langgraph-approval-replay',
      ],
      [
        '2026-12-30',
        '两个 Worker 同时取任务，SKIP LOCKED 管到哪一步',
        '工程笔记',
        ['MySQL', '并发', '任务队列'],
        'mysql-skip-locked-worker',
      ],
      [
        '2026-12-30',
        '提示词只改了一个时间戳，缓存为什么掉了',
        'AI 应用学习',
        ['Prompt Caching', '大模型', '性能优化'],
        'prompt-cache-prefix',
      ],
      [
        '2026-12-30',
        '首页已经返回 200，静态站还要验什么',
        '工程笔记',
        ['静态站', '部署', 'Nginx'],
        'static-site-release-resource-checks',
      ],
      [
        '2026-08-27',
        'Ionic 缓存页面里，URL 变化、页面显示和数据刷新为什么是三件事',
        '前端与移动端',
        ['Ionic', '状态管理', '问题排查'],
        'ionic-cached-navigation-and-refresh',
      ],
      [
        '2026-08-27',
        '修复 Bug 之后，怎样真正吃透相关代码',
        '工程笔记',
        ['问题排查', '状态管理', '工程实践'],
        'learn-after-fixing-bugs',
      ],
      [
        '2026-08-27',
        '付费页面里，入口参数为什么不能代替真实权益状态',
        '工程笔记',
        ['状态管理', '问题排查'],
        'purchase-eligibility-entitlement-orchestration',
      ],
      [
        '2026-08-27',
        '一个一直显示“生成中”的任务，为什么不能直接重新提交',
        '工程笔记',
        ['AI 应用', '异步任务', '状态管理'],
        'recoverable-async-tasks-need-server-id',
      ],
      [
        '2026-08-27',
        '为什么 object-fit: contain 仍然会让视频控制条被裁切',
        '前端与移动端',
        ['CSS', '问题排查'],
        'video-element-box-vs-object-fit',
      ],
      [
        '2026-08-04',
        '把 AI 生图与生视频迁到 Web 时，真正需要迁移的是什么',
        '前端与移动端',
        ['AI 应用', 'Vue 3', '异步任务'],
        'ai-creation-web-migration',
      ],
      [
        '2026-08-04',
        '一个聊天 TTS 按钮，为什么要拆成三层边界',
        '前端与移动端',
        ['Ionic', 'Vue 3', 'TTS'],
        'chat-tts-three-boundaries',
      ],
      [
        '2026-08-04',
        '进入第一份开发实习后，我对真实项目协作的理解',
        '实习复盘',
        ['实习', '协作', '工程实践'],
        'first-internship-collaboration',
      ],
      [
        '2026-07-17',
        '一个两行修复，为什么从 Vue 一直追到了 Android 原生插件？',
        '前端与移动端',
        ['Vue 3', 'Capacitor', 'Android', '问题排查'],
        'capacitor-android-media-save-debugging',
      ],
      [
        '2026-07-13',
        'AI 图片与视频任务异常时，怎样建立一条完整证据链',
        '工程笔记',
        ['AI 应用', '异步任务', '问题排查'],
        'ai-media-task-evidence-chain',
      ],
      [
        '2026-07-13',
        '如何整理一次实习问题，让它以后能写进简历和面试',
        '工程笔记',
        ['实习', '问题排查'],
        'internship-notes-for-resume',
      ],
      [
        '2026-07-13',
        'Ionic + Capacitor 项目中，Android 和 iOS 的返回行为有什么区别',
        '前端与移动端',
        ['Ionic', 'Android', 'iOS'],
        'ionic-capacitor-platform-back',
      ],
      [
        '2026-07-13',
        '3000 条聊天记录下，怎样保持历史消息加载后的阅读位置',
        '前端与移动端',
        ['Android', '性能优化', '问题排查'],
        'webview-chat-history-scroll-anchor',
      ],
      [
        '2026-07-11',
        '一次 Android 返回手势问题的完整排查过程',
        '前端与移动端',
        ['Android', 'Ionic', '问题排查'],
        'android-back-gesture-debugging',
      ],
      [
        '2026-07-11',
        'Ionic 缓存 Tab 中，怎样找到当前真正的滚动容器',
        '前端与移动端',
        ['Ionic', 'iOS', '问题排查'],
        'ionic-cached-tabs-scroll-container',
      ],
      [
        '2026-07-11',
        '虚拟列表中，为什么组件看得见却仍会被下一项遮挡',
        '前端与移动端',
        ['虚拟列表', 'iOS', '问题排查'],
        'virtual-list-height-and-transform',
      ],
      [
        '2026-07-10',
        '心屿为什么需要多轮对话和轻量长期记忆',
        '项目日志',
        ['AI 应用', '多轮对话'],
        'heart-island-multi-turn-memory',
      ],
    ],
    el = (id) => root.getElementById(id);
  const text = (tag, value) => {
    const n = document.createElement(tag);
    n.textContent = value;
    return n;
  };
  const q = el('query'),
    cat = el('category'),
    sort = el('order'),
    list = el('list'),
    months = el('months');
  const year = el('year'),
    years = [...new Set(posts.map((p) => p[0].slice(0, 4)))];
  for (const y of years) year.add(new Option(y + ' 年', y));
  year.hidden = years.length < 2;
  let month = '';
  function row(p, full = false) {
    const a = document.createElement('a');
    a.className = 'post';
    const note = articles.find((article) => article.slug === p[4]);
    a.href = '#' + note.page;
    a.title = p[3].join(' · ');
    const time = text('time', (full ? p[0] : p[0].slice(5)).replaceAll('-', '.'));
    time.dateTime = p[0];
    const arrow = text('span', '→');
    arrow.className = 'more';
    a.append(time, text('span', p[1]), text('small', p[2]), arrow);
    return a;
  }
  function render() {
    const terms = q.value.trim().toLowerCase().split(/\s+/);
    const scope = posts.filter((p) => p[0].startsWith(year.value));
    const allYears = years.length > 1 && !year.value;
    el('range').textContent = allYears ? '历年' : year.value || years[0];
    el('overview').textContent =
      scope.length + ' 篇文章 · ' + new Set(scope.map((p) => p[2])).size + ' 个分类';
    const label = (k) => (allYears ? k.slice(0, 4) + ' 年' : Number(k.slice(5)) + ' 月');
    const matches = scope.filter(
      (p) =>
        (!cat.value || p[2] === cat.value) &&
        terms.every((t) => [p[1], ...p[3]].join(' ').toLowerCase().includes(t)),
    );
    if (sort.value === 'asc') matches.reverse();
    const groups = new Map();
    for (const p of matches) {
      let k = p[0].slice(0, 7);
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(p);
    }
    months.replaceChildren();
    list.replaceChildren();
    function button(k, label, n) {
      let b = text('button', label);
      b.append(text('b', n));
      b.setAttribute('aria-pressed', String(k === month));
      b.onclick = () => {
        month = k;
        render();
        months.querySelector('[aria-pressed=true]').focus({ preventScroll: true });
        if (months.parentNode.getBoundingClientRect().top < 0) months.parentNode.scrollIntoView();
      };
      months.append(b);
    }
    months.setAttribute('aria-label', allYears ? '按年份筛选' : '按月份筛选');
    if (allYears) {
      button('', '全部年份', matches.length);
      for (const y of years) {
        button(y, label(y), matches.filter((p) => p[0].startsWith(y)).length);
        months.lastChild.onclick = () => {
          year.value = y;
          year.onchange();
        };
      }
    } else {
      button('', '全部月份', matches.length);
      for (const k of [...new Set(scope.map((p) => p[0].slice(0, 7)))])
        button(k, label(k), groups.get(k)?.length || 0);
    }
    const count = month ? groups.get(month)?.length || 0 : matches.length;
    el('total').textContent = (month ? Number(month.slice(5)) + ' 月 · ' : '') + count + ' 篇';
    el('reset').hidden = !(year.value || q.value || cat.value || month || sort.value === 'asc');
    if (!count) {
      list.append(text('p', '没有匹配的文章，试试重置筛选。'));
      return;
    }
    for (const [k, items] of groups) {
      if (month && month !== k) continue;
      const d = document.createElement('details');
      d.open = true;
      const head = document.createElement('summary');
      head.append(
        text('strong', (allYears ? k.slice(0, 4) + ' 年 ' : '') + Number(k.slice(5)) + ' 月'),
        text('small', items.length + ' 篇'),
      );
      d.append(head, ...items.map((p) => row(p)));
      list.append(d);
    }
  }
  for (const name of new Set(posts.map((p) => p[2]))) cat.add(new Option(name, name));
  year.onchange = () => {
    month = '';
    render();
  };
  q.oninput = render;
  cat.onchange = sort.onchange = render;
  el('reset').onclick = () => {
    year.value = cat.value = q.value = month = '';
    sort.value = 'desc';
    render();
    q.focus();
  };
  const book = {
    full: { art: 'desk', url: '#about', action: '查看近况' },
    job: {
      art: 'plane',
      url: '#jobpilot',
      action: '查看 JobPilot',
      refs: ['langgraph-approval-replay'],
      label: '相关主题 · Agent 工程',
    },
    mobile: {
      art: 'phone',
      url: '#ai-chat-app',
      action: '查看实习案例',
      refs: ['first-internship-collaboration', 'ionic-cached-navigation-and-refresh'],
      label: '实习复盘与技术笔记',
    },
    heart: {
      art: 'island',
      url: '#project',
      action: '查看心屿项目',
      refs: ['heart-island-multi-turn-memory'],
      label: '心屿开发笔记',
    },
    campus: { art: 'school', url: 'https://galilieo.cn/campus/', action: '查看在校经历' },
  };
  const events = [
    {
      id: 'full',
      date: '2026-12',
      tag: '实习',
      name: '开始做 AI 应用全栈开发',
      line: '用 React 和 FastAPI 开发企业内部应用。',
      body: '这次实习里，我同时负责前端页面和后端接口，还要把采购系统的数据以只读方式接入风险管理应用。',
    },
    {
      id: 'job',
      date: '2026-11',
      tag: '项目启动',
      name: '写下 JobPilot 的第一版',
      line: '让求职助手根据自己确认过的经历写简历。',
      body: '我想弄清楚简历草稿里的每一句话都来自哪段经历。第一版在本地运行，先把岗位要求和已有经历匹配起来，遇到缺失的信息就留给我补充。',
    },
    {
      id: 'mobile',
      date: '2026-06',
      tag: '实习 · 6 月至 9 月',
      name: '第一份开发实习',
      line: '在真机上追查侧滑返回时，页面为什么会闪一下。',
      body: '做跨平台 AI 产品时，我发现 iPhone 侧滑返回的第一帧会闪黑。页面明明还在，真正参与转场的却是更外层的容器。后来我把这些排查过程整理成了笔记。',
    },
    {
      id: 'heart',
      date: '2026-05',
      tag: '项目启动',
      name: '心屿的开始',
      line: '写下每天的心情，和陌生人匿名交流。',
      body: '我从记录心情开始做心屿。后来，我把 AI 回复放到后台生成，这样写完一条记录就可以先保存，不必停在页面上等回复。',
    },
    {
      id: 'campus',
      date: '2024-09',
      tag: '在校学习',
      name: '开始学习软件工程',
      line: '从写出一个页面，到弄懂页面里的数据从哪里来。',
      body: '从前端交互、后端接口和数据建模学起，再把这些知识用到自己的项目里。',
    },
    {
      id: 'heart',
      date: '2027-03',
      tag: '项目更新 · 示例',
      name: '心屿支持多轮对话了',
      body: '写完一条心情后，可以接着 AI 的回复继续聊。再提起同一件事时，不用从头讲一遍。',
      demo: true,
    },
  ];
  const editions = [...new Set(events.map((e) => e.date.slice(0, 4)))].sort();
  const sample = (y) => events.filter((e) => e.date.startsWith(y)).every((e) => e.demo);
  const sheet = el('sheet'),
    spreads = el('spreads'),
    refs = el('perYear');
  let chosen = '2026';
  const node = (tag, cls, value = '') => {
    const n = text(tag, value);
    n.className = cls;
    return n;
  };
  function reference(parent, e) {
    const info = book[e.id];
    const external = !info.url.startsWith('#');
    const link = node('a', 'out', info.action + (external ? ' ↗' : ' →'));
    link.href = info.url;
    if (external) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    parent.append(link);
    const other = events.filter((x) => x.id === e.id && x.date.slice(0, 4) !== e.date.slice(0, 4));
    if (other.length) {
      const history = node('div', 'references');
      history.append(text('h3', e.demo ? '往年记录' : '跨年预览'));
      for (const x of other) {
        const go = node(
          'button',
          'jump',
          x.date.replace('-', '.') + '　' + x.name + (x.demo ? '（示例）' : '') + ' →',
        );
        go.onclick = () => {
          sheet.close();
          showYear(x.date.slice(0, 4));
          el('years').querySelector('[aria-pressed=true]').focus({ preventScroll: true });
          if (!x.demo) openStory(x);
        };
        history.append(go);
      }
      parent.append(history);
    }
    if (info.refs) {
      const block = node('div', 'references');
      block.append(text('h3', info.label));
      for (const p of posts.filter((p) => info.refs.includes(p[4]))) block.append(row(p, true));
      parent.append(block);
    }
  }
  function fill(parent, e) {
    parent.replaceChildren(
      node('div', 'meta', e.date.replace('-', '.') + '　' + e.tag),
      text('h2', e.name),
      node('p', 'copy', e.body),
    );
    reference(parent, e);
  }
  function openStory(e) {
    el('cover').className = 'scene ' + book[e.id].art;
    fill(el('detail'), e);
    el('detail').querySelector('h2').id = 'storyTitle';
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  // 弹层位于 Shadow DOM 内。同步 open 属性，让页面滚动锁也跟随 Esc 和跨年切换。
  const storyState = new window.MutationObserver(() =>
    archiveHost.classList.toggle('story-open', sheet.open),
  );
  storyState.observe(sheet, { attributes: true, attributeFilter: ['open'] });
  el('close').onclick = () => sheet.close();
  sheet.onclick = (ev) => {
    if (ev.target === sheet) sheet.close();
  };
  for (const y of editions) {
    const b = text('button', y + (sample(y) ? ' 示例' : ''));
    b.dataset.year = y;
    b.onclick = () => showYear(y);
    el('years').append(b);
  }
  function showYear(y) {
    chosen = y;
    el('bigyear').textContent = y;
    for (const b of el('years').children)
      b.setAttribute('aria-pressed', String(b.dataset.year === y));
    const entries = events
      .filter((e) => e.date.startsWith(y))
      .sort((a, b) => b.date.localeCompare(a.date));
    el('edition').hidden = !sample(y);
    spreads.replaceChildren();
    refs.replaceChildren();
    for (const e of entries) {
      const card = node('article', entries.length === 1 ? 'singleton' : 'entry');
      card.dataset.story = e.id;
      card.append(node('div', 'scene ' + book[e.id].art));
      if (entries.length === 1) {
        const side = node('div', 'story');
        fill(side, e);
        card.append(side);
      } else {
        const line = node('div', 'caption'),
          stamp = text('time', e.date.replace('-', '.')),
          heading = text('h2', ''),
          action = text('button', e.name);
        stamp.dateTime = e.date;
        action.append(text('span', '→'));
        action.setAttribute('aria-haspopup', 'dialog');
        action.onclick = () => openStory(e);
        heading.append(action);
        line.append(stamp, heading);
        card.append(line, text('p', e.line));
      }
      spreads.append(card);
    }
    const count = posts.filter((p) => p[0].startsWith(y)).length;
    if (count) {
      const link = text('button', '阅读 ' + y + ' 年的 ' + count + ' 篇文章 →');
      link.onclick = () => {
        q.value = cat.value = month = '';
        year.value = y;
        sort.value = 'desc';
        render();
        location.hash = 'articles';
      };
      refs.append(
        text(
          'span',
          entries.map((e) => e.tag.startsWith('实习')).filter(Boolean).length +
            ' 段实习 · ' +
            entries.filter((e) => e.tag.startsWith('项目')).length +
            ' 个项目',
        ),
        link,
      );
    }
    window.scrollTo(0, 0);
  }
  function switchView() {
    const writing = location.hash === '#articles';
    if (writing) sheet.close();
    el('articles').hidden = !writing;
    el('personal').hidden = writing;
    el('writing').setAttribute('aria-pressed', String(writing));
    el('journey').setAttribute('aria-pressed', String(!writing));
    window.scrollTo(0, 0);
  }
  el('journey').onclick = () => (location.hash = 'personal');
  el('writing').onclick = () => (location.hash = 'articles');
  render();
  showYear(chosen);
  updateYear = switchView;
}
const setTheme = $('#theme').onclick;
$('#theme').onclick = () => {
  setTheme();
  archiveHost.classList.toggle('dark', document.body.classList.contains('dark'));
  try {
    sessionStorage.setItem(
      'atlas-demo-theme',
      document.body.classList.contains('dark') ? 'night' : 'day',
    );
  } catch {
    /* Optional session preference. */
  }
};
const menuOpen = (open) => {
  $('#submenu').hidden = !open;
  $('#drop').setAttribute('aria-expanded', String(open));
  $('#drop').setAttribute('aria-label', open ? '收起关于子目录' : '展开关于子目录');
};
$('#drop').onclick = () => menuOpen($('#submenu').hidden);
document.addEventListener('click', (e) => {
  if (!e.target.closest('.about-pair') || e.target.closest('a')) menuOpen(false);
});
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('.about-pair')) menuOpen(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('#submenu').hidden) {
    menuOpen(false);
    $('#drop').focus();
  }
});
$('#switchLayout').onclick = () => {
  const r = document.body.classList.toggle('alignRight');
  $('#switchLayout').textContent = r ? '预览居中导航' : '预览右对齐导航';
  window.scrollTo(0, 0);
};
$('#printCV').onclick = () => window.print();
try {
  if (sessionStorage.getItem('atlas-demo-theme') === 'night') $('#theme').click();
} catch {
  /* Offline file storage may be disabled. */
}
// 目录锚点和“继续阅读”沿用首次打开文章时的入口。直接打开的文章回到开发笔记。
const isNote = (page) => page?.dataset.area === 'blog';
function readingOrigin(link) {
  const id = current === archiveHost ? location.hash.slice(1) : current.id;
  const names = {
    home: '首页',
    blog: $('#find').value.trim() ? '搜索结果' : '开发笔记',
    articles: '文章归档',
    personal: '个人轨迹',
    project: '心屿项目',
    about: '关于我',
  };
  return { id, label: names[id] || current.querySelector('h1').textContent, top: scrollY, link };
}
let enteringNote, returningTo;
// 浏览器后退可能先尝试恢复滚动位置，此时列表尚未显示。等切回对应页面再恢复。
window.addEventListener('popstate', (event) => {
  if (event.state?.returnPoint) returningTo = event.state.returnPoint;
});
function route() {
  menuOpen(false);

  const token = location.hash.slice(1);
  if ($('#zoom').open) $('#zoom').close();
  const dest = document.getElementById(token);
  const archive = ['articles', 'personal'].includes(token);
  if (archive) mountYear();
  current = archive ? archiveHost : dest?.closest('main') || $('#home');
  for (const main of all('main')) main.hidden = main !== current;
  if (archive) updateYear();
  else if (updateYear) shadow.querySelector('dialog').close();
  if (isNote(current)) {
    if (enteringNote) window.history.replaceState({ origin: enteringNote }, '');
    const origin = window.history.state?.origin;
    for (const link of current.querySelectorAll('.back, .finish > a:first-child')) {
      link.href = '#' + (origin?.id || 'blog');
      link.textContent = origin ? '← 返回' + origin.label : '← 开发笔记';
    }
  }
  enteringNote = null;
  const section =
    current.dataset.area ||
    { yearbook: 'personal', project: 'works' }[current.id] ||
    current.id;
  for (const link of all('header nav .headlinks>a,header nav .about-pair>a')) {
    link.classList.toggle('active', link.hash === '#' + section);
    if (link.classList.contains('active')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const a of all('#submenu a')) {
    if (a.hash === '#' + current.id) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
  document.title =
    {
      'about/resume': '我的简历',
      yearbook: '归档',
      home: '首页',
      works: '项目',
      about: '关于我',
      project: '心屿',
      blog: '开发笔记',
    }[current.id] || current.querySelector('h1').textContent;
  document.title += ' · Galilieo Atlas';
  for (const d of all('details')) d.open = false;
  if (returningTo && (returningTo.id === token || returningTo.id === current.id)) {
    window.scrollTo(0, returningTo.top);
    const root = current.shadowRoot || current;
    const source = Array.from(root.querySelectorAll('a')).find(
      (a) => a.hash === returningTo.link && a.getClientRects().length,
    );
    source?.focus({ preventScroll: true });
  } else if (dest && dest !== current && current.contains(dest)) dest.scrollIntoView();
  else window.scrollTo(0, 0);
  returningTo = null;
  track();
}
window.onhashchange = route;
window.onscroll = track;
window.onresize = track;
document.addEventListener('click', (ev) => {
  if (ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey)
    return;
  const a = ev.composedPath().find((el) => el.tagName === 'A');
  if (!a?.getAttribute('href')?.startsWith('#')) return;
  if (a.hash === location.hash) {
    ev.preventDefault();
    route();
    return;
  }
  if (isNote(document.getElementById(a.hash.slice(1))?.closest('main'))) {
    enteringNote = isNote(current) ? window.history.state?.origin : readingOrigin(a.hash);
    if (!isNote(current)) window.history.replaceState({ returnPoint: enteringNote }, '');
  }
  if (isNote(current) && a.matches('.back, .finish > a:first-child'))
    returningTo = window.history.state?.origin;
});
route();
