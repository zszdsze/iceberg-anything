<p align="center">
  <a href="examples/llm.zh.svg">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/llm-zh-night.webp">
      <img src="examples/llm.zh.webp" alt="大模型冰山：6 层共 44 条。水面上是 ChatGPT、幻觉和「strawberry 有几个 r」，往下依次是 RAG、LoRA、RLHF、缩放定律、反转诅咒，深渊里是 SolidGoldMagikarp、金门大桥 Claude 和对齐伪装。">
    </picture>
  </a>
</p>

<h3 align="center">万物皆可画成冰山图。</h3>

<p align="center">
给 <b>Claude Code</b>、<b>Codex</b>、<b>Cursor</b>、<b>Gemini CLI</b>、<b>OpenCode</b> 以及所有支持 Agent Skills 的 AI 助手用的技能。<br>
让 AI 把一个话题挖到底，按「有多少人知道」从水面一路排到深渊，每一条都附带解释。
</p>

<p align="center">
  <a href="https://agentskills.io"><img src="https://img.shields.io/badge/Agent_Skill-iceberg-0B2540?style=flat-square" alt="Agent Skill"></a>
  <a href="#安装"><img src="https://img.shields.io/badge/Claude_Code-plugin-D97757?style=flat-square" alt="Claude Code plugin"></a>
  <img src="https://img.shields.io/badge/dependencies-0-0B2540?style=flat-square" alt="零依赖">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0B2540?style=flat-square" alt="MIT license"></a>
  <a href="https://github.com/zszdsze/iceberg-anything/actions/workflows/ci.yml"><img src="https://github.com/zszdsze/iceberg-anything/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
</p>

<p align="center">
  <a href="https://zszdsze.github.io/iceberg-anything/?lang=zh"><b>在线试玩</b></a> ·
  <a href="#作品集">作品集</a> ·
  <a href="#安装">安装</a> ·
  <a href="#能画什么">灵感</a> ·
  <a href="#iceberg-格式">格式</a> ·
  <a href="#原理">原理</a> ·
  <a href="README.md">English</a>
</p>

---

让你的 AI 助手画出任何东西的冰山图：一门语言、一个工具、一个领域、一款游戏、一本书、一家公司，甚至你自己的代码库。它会先查资料，收集 30 到 70 个值得知道的东西，按**知道的人有多少**分层排好，给每一条写一句解释，越冷门的越要给出处。排版交给内置的渲染器：水面上露出冰山一角，水越往下越深越暗，水下的冰山主体透过每一层隐约可见。打开 HTML 页面，点任何一条都能读到它的解释。

<p align="center">
  <img src="assets/demo.gif" width="760" alt="动图：一个 .iceberg 文本文件被逐行输入（Python 冰山：顶层是 print 和 pip，往下是列表推导式和 f-string、装饰器和 GIL，深渊里是 import this、import antigravity 和 from __future__ import braces），下方的冰山每多一个标题就往下深一层。">
  <br><sub>AI 只写几行文字，iceberg-anything 负责画冰山。</sub>
</p>

```text
/iceberg 大模型冰山，深层的每一条都要注明论文
```

上面这张图就是 [`examples/llm.zh.iceberg`](examples/llm.zh.iceberg)：44 条，每一条都带解释和出处论文。点击可以看大图 SVG，或者在[在线试玩](https://zszdsze.github.io/iceberg-anything/?lang=zh)里打开，一条一条点着看。深色模式下看到的是 `night` 主题。

## 快速开始

```bash
npx skills add zszdsze/iceberg-anything
```

然后在 Claude Code 里（Codex 里用 `$iceberg`）：

```text
/iceberg 西游记冷知识冰山，深层的要注明第几回
/iceberg Git 冰山
/iceberg 把这个仓库从 README 到最深的 hack 画成冰山
```

不需要 API Key，不需要 `npm install`。渲染器是一个零依赖的 JavaScript 文件，Node 18+ 和浏览器里都能跑。

## 作品集

<table>
  <tr>
    <td><a href="examples/xiyouji.svg"><img src="examples/xiyouji.webp" alt="西游记冷知识冰山：从人人都知道的情节，到只有细读原著才会注意到的细节，每一条都注明回目。"></a></td>
  </tr>
  <tr>
    <td><sub><b>任何故事。</b>西游记冷知识冰山：从人人都知道的情节，一直到只有细读原著才会注意到的细节，每一条都注明出自第几回。<a href="examples/xiyouji.iceberg">源文件</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/xiyouji-explained.webp"><img src="assets/xiyouji-explained-preview.webp" alt="加了 --explain 的西游记冰山：上面是冰山，每一条都编了号，下面分两栏印出每一条的解释和回目。"></a></td>
  </tr>
  <tr>
    <td><sub><b>自带解释。</b>加上 <code>--explain</code>，每一条都会编号，解释和出处（这里是第几回）分两栏印在冰山下面，一张图就能讲完整个故事，适合直接发到社交平台。<code>--aspect 3:4</code> 还能把冰山拉成小红书的竖图比例。<a href="examples/xiyouji-explained.webp">完整海报</a></sub></td>
  </tr>
  <tr>
    <td><a href="examples/claude-code.svg"><img src="examples/claude-code.webp" alt="Claude Code 冰山。"></a></td>
  </tr>
  <tr>
    <td><sub><b>你的工具。</b>Claude Code 冰山，每一条都对照过命令行帮助和官方文档。<a href="examples/claude-code.iceberg">源文件</a></sub></td>
  </tr>
</table>

每张冰山图同时也是一个可交互的网页：点一条就能看到解释和出处，用方向键逐条浏览，还能下载 PNG 或 SVG。网页底部还会列出全部解释，手机上也能看。去[在线试玩](https://zszdsze.github.io/iceberg-anything/?lang=zh)看看。

## 能画什么

只要一件事里有人人皆知的部分，也有少有人知的部分，就能画成冰山：

| 冰山 | 水面附近 | 深渊里 | 试试 |
| --- | --- | --- | --- |
| 一门语言 | 人人都写的语法 | 解释器内部、彩蛋、历史 | `/iceberg Python 冰山` |
| 一个工具 | 每天都用的命令 | 冷门参数、内部原理、第一次提交 | `/iceberg Git 冰山` |
| 你的代码库 | README 里写的 | 只有提交历史才说得清的 hack | `/iceberg 把这个仓库画成冰山` |
| 一个领域 | 热门名词 | 只有研究者才读的论文 | `/iceberg 大模型冰山` |
| 一款游戏 | 主线剧情 | 速通技巧、删减内容 | `/iceberg 原神冷知识冰山` |
| 一本书或一部剧 | 剧情 | 原著里的细节 | `/iceberg 红楼梦冷知识冰山` |
| 一家公司 | 发布会 | 创业往事、重大事故 | `/iceberg 任天堂的历史冰山` |
| 新人入职 | 每个新人都会学的 | 只在老员工之间口口相传的 | `/iceberg 新同学需要知道的基础设施冷知识` |

## 安装

**Claude Code（插件）**

```bash
claude plugin marketplace add zszdsze/iceberg-anything
claude plugin install iceberg@iceberg-anything
```

**任意 AI 助手（Claude Code、Codex、Cursor、Gemini CLI、OpenCode……），用 skills CLI**

```bash
npx skills add zszdsze/iceberg-anything
```

**让 AI 自己装。** 把这句话发给任意编程助手：

> Install the iceberg skill: read https://raw.githubusercontent.com/zszdsze/iceberg-anything/main/INSTALL.md and follow it.

**手动安装。** 把 [`skills/iceberg`](skills/iceberg) 复制到 AI 助手的技能目录，比如 Claude Code 是 `~/.claude/skills/iceberg`，Codex 是 `~/.agents/skills/iceberg`。

**只用渲染器**，不用 AI：

```bash
npx github:zszdsze/iceberg-anything render topic.iceberg --png
```

导出 PNG 会以无头模式调用本机的 Chrome、Edge、Brave 或 Chromium。没有浏览器也能得到 SVG 和可交互 HTML（HTML 页面里自带 PNG 下载按钮）。

## .iceberg 格式

一座冰山就是一个类似 Markdown 的短文件。`##` 标题是从水面往下的每一层，列表项是每一条。

```markdown
# Python 冰山
> 从 print() 到彩蛋

theme: classic
footnote: 对照 docs.python.org 核对

## 人人都知道 | 水面
- print("Hello, world!") | 大多数人写下的第一行代码。
- 缩进很重要 | 代码块靠缩进划分，不用花括号。

## 老手才知道 | 更深
- 装饰器 | 包装其他函数的函数。
- GIL | CPython 里同一时刻只有一个线程在执行 Python 字节码。 | https://docs.python.org/3/glossary.html#term-global-interpreter-lock

## 深渊 | 几乎没人知道
- import antigravity | 会在浏览器里打开 xkcd 第 353 期漫画。
- from __future__ import braces | SyntaxError: not a chance
```

- `- 标签 | 解释 | 出处`。冰山上只画标签；点击时显示解释，用 `--explain` 时解释会印在冰山下方。出处是网址的话会变成链接。条目下面缩进的行会接在解释后面。文字里本身要出现 `|` 时写成 `\|`，或者放进反引号里。
- `## 谁知道这些 | 说明`。第一层在水面上（`waterline: 2` 让前两层都在水面上），之后每一层都更深一级、颜色更暗一档。
- `theme:`（`classic`、`night`、`paper`）、`footnote:`、`explain: on`、`aspect: 3:4`（拉成 3:4 竖图，适合小红书）、`levels: off`、`width: 1600`、`lang: zh`、`credit: off`。
- 中文输入法打出的全角 `｜` 和 `：` 也能用；出处可以写成带标题的链接：`[李天飞《好冏的弼马温》](https://…)`。

完整说明：[skills/iceberg/references/syntax.md](skills/iceberg/references/syntax.md)。不同类型冰山的做法：[recipes.md](skills/iceberg/references/recipes.md)。

## 命令行

```text
iceberg render <file.iceberg> [-o out.svg|out.html|out.png] [--theme NAME] [--png] [--explain] [--aspect 3:4] [--scale N] [--open]
iceberg check  <file.iceberg> [--json] [--strict]
iceberg png    <file.iceberg> [-o out.png] [--scale N] [--theme NAME] [--explain] [--aspect 3:4]
iceberg new    <ai|git> [--lang zh] [-o file.iceberg]
iceberg themes
```

`iceberg check` 是给 AI 用的反馈回路：重复的条目、会被截断的标签、空的或太挤的层、没有解释的条目，它都会指出来，并附上改法。

## 原理

1. **解析。** `.iceberg` 文件变成若干层和条目，每一条带着自己的解释和出处。
2. **排标签。** 稍长的标签会略微缩小；很长的标签会在最均匀的位置拆成两行（在空格处，或者两个汉字之间）。还放不下的会被截断，`check` 会提醒。
3. **填满每一层。** 每一层是一条色带。条目按你写的顺序排成均衡的几行，铺满整个宽度，并且错落摆放，看起来像散落在水里，而不是一张表格。每条色带的高度正好容下它的几行。
4. **给海水上色。** 第一层在天空里；水面以下每一层是一条海水色带，从水面的浅蓝一路过渡到深渊，层数少的冰山也会沉到深色的水里。水色变深的地方，文字自动变成浅色。
5. **画冰山。** 露出水面的是有棱角、带阴影面的冰山尖；水下的主体比尖顶宽得多，边缘参差，越往深处越窄。形状由标题和各层的名字决定，所以同一个文件永远画出同一张图。
6. **避开轮廓线。** 压在冰山边缘上的标签会沿着所在的那一行挪开：对每一行做一次小搜索，在不碰轮廓线的前提下找离原定位置最近的摆法，相邻的条目一起挪，不会挤成一团。落在白色冰山尖上的标签用深色字，夜间主题也一样。
7. **解释。** HTML 页面里点一条就显示它的解释和出处，页面底部还会列出全部解释；`--explain` 给每一条编号，把所有解释和出处分两栏印在冰山下方，冰山上的位置一点不变。
8. **检查、再看一眼。** `check` 把问题变成一句句能照着改的建议；技能会要求 AI 逐条核实事实、渲染 PNG、亲眼看一遍、再迭代。

## 运行了什么

全部在你的电脑上运行。技能用你本机的 Node.js 运行 [`skills/iceberg/scripts`](skills/iceberg/scripts) 里可读、未压缩、零依赖的脚本：

- `iceberg.mjs`（命令行）读取你指定的 `.iceberg` 文件，把 `.svg`、`.html`、`.png` 写在它旁边，或写到 `-o` 指定的位置。
- `png.mjs` 生成 PNG 的方式是：用临时目录里的一次性配置，以无头模式启动你已安装的 Chrome、Edge、Brave 或 Chromium，给本地页面截图，然后删掉临时目录。设置 `ICEBERG_CHROME` 可以指定浏览器。
- `--open` 会请操作系统打开生成的结果。

不会下载、上传或发送任何东西，生成的 HTML 页面不发任何网络请求。解释里的出处链接只有你点击时才会打开。

## 常见问题

**AI 会编造内容吗？**技能要求它核实每一条，越深的层查得越严，令人意外的说法要给出处，查不实的就不放。AI 仍然可能出错，所以发布之前请读一遍解释，解释正是为此而写的。

**会像很多冰山梗图那样放阴谋论吗？**不会当成事实放。讲某个传言的条目必须在解释里说清楚它是传言；道听途说的内容和涉及普通人隐私的内容一律不放。

**一座冰山能放多少条？**从几条到大约 150 条。5 到 8 层、30 到 70 条最好看，每一层会自动长高来容纳它的条目。

**生成的图能编辑吗？**能。SVG 结构干净，Figma、Illustrator、Inkscape、Keynote 都能打开；原始的 `.iceberg` 源码也嵌在 SVG 里。

**用什么字体？**系统字体（Helvetica Neue、Arial、苹方、微软雅黑、Noto Sans CJK），`paper` 主题的标题用衬线体。中文、日文、韩文都没问题。

## 同一作者的其他项目

整个系列和全部作品都在 **[zszdsze.github.io](https://zszdsze.github.io/?lang=zh)**。

<table>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/metro-anything"><img src="https://raw.githubusercontent.com/zszdsze/metro-anything/main/examples/journey-to-the-west.zh.png" alt="用 metro-anything 绘制的西游记取经线路图。"></a></td>
    <td><b><a href="https://github.com/zszdsze/metro-anything">metro-anything</a></b>：万物皆可画成地铁图。学习路线、代码库、产品路线图、历史和故事都能画成地铁线路图。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/periodic-anything"><img src="https://raw.githubusercontent.com/zszdsze/periodic-anything/main/examples/xiyouji.webp" alt="用 periodic-anything 绘制的西游记人物元素周期表。"></a></td>
    <td><b><a href="https://github.com/zszdsze/periodic-anything">periodic-anything</a></b>：万物皆可做成元素周期表。任何主题的核心概念都能排成一张经典元素周期表海报。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/tierlist-anything"><img src="https://raw.githubusercontent.com/zszdsze/tierlist-anything/main/examples/xiyouji.webp" alt="用 tierlist-anything 画的西游记妖怪从夯到拉。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tierlist-anything">tierlist-anything</a></b>：万物皆可排成从夯到拉。从 S 排到 D，每一项都有理由；不服的人可以在网页上拖格子重新排名，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/alignment-chart-anything"><img src="https://raw.githubusercontent.com/zszdsze/alignment-chart-anything/main/examples/xiyouji.webp" alt="用 alignment-chart-anything 画的原著《西游记》阵营九宫格。"></a></td>
    <td><b><a href="https://github.com/zszdsze/alignment-chart-anything">alignment-chart-anything</a></b>：万物皆可阵营九宫格。从守序善良到混乱邪恶，也可以自定义坐标轴，每一格都有理由和出处；不服的人可以在网页上把两格拖着互换，再把链接发回去。</td>
  </tr>
  <tr>
    <td width="40%"><a href="https://github.com/zszdsze/tech-radar-anything"><img src="https://raw.githubusercontent.com/zszdsze/tech-radar-anything/main/examples/ai-coding.zh.webp" alt="用 tech-radar-anything 画的 AI 编程技术雷达。"></a></td>
    <td><b><a href="https://github.com/zszdsze/tech-radar-anything">tech-radar-anything</a></b>：万物皆可技术雷达。采纳、试验、评估、暂缓，每个圆点都有理由和出处；不同意的人可以在网页上把圆点拖到别的环，再把链接发回去。</td>
  </tr>
</table>

## 参与贡献

欢迎提 Issue 和 PR，尤其是新的示例冰山（请附出处）、主题和排版改进。提交前请运行 `npm test` 和 `npm run check`，用 `npm run examples` 重新渲染作品集。

如果 iceberg-anything 帮你画出了喜欢的东西，点个 Star 能让更多人发现它。

## 许可证

[MIT](LICENSE) © zszdsze
