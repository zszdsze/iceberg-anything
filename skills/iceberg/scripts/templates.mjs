// Starter icebergs for `iceberg new <kind>`. Each one passes `iceberg check` with no warnings.

const ai = `# The LLM Iceberg
> From what everyone has heard of to what only researchers know

footnote: Papers and years are given in the explanations. Click an item on the HTML page to read it.

## Everyone knows | The surface
- ChatGPT | OpenAI's chatbot. Its launch in November 2022 brought LLMs to the public.
- Prompts | The text you type to tell the model what you want.
- Hallucinations | Confident answers that are simply false.
- Tokens | Models read and write text in chunks of words, not letters.
- Context window | How much text the model can see at once.
- Temperature | A setting that makes the output more or less random.

## Regular users | Just below
- System prompt | Hidden instructions that set the model's role before the conversation starts.
- RAG | Retrieval-augmented generation: look up relevant documents first, then answer from them.
- Fine-tuning | Training an existing model further on your own examples.
- Embeddings | Text turned into vectors, so that similar meanings end up close together.
- Chain of thought | Asking for step-by-step reasoning makes answers better (Wei et al., 2022).
- Jailbreaks | Prompts that talk a model out of its own rules.

## Builders | Deeper
- Transformer | The architecture behind nearly every LLM, from "Attention Is All You Need" (2017).
- RLHF | Reinforcement learning from human feedback: how chat models learn to follow instructions.
- LoRA | Fine-tuning by training small low-rank matrices instead of every weight (Hu et al., 2021).
- Quantization | Storing weights in fewer bits so big models fit on small hardware.
- KV cache | Keeping each token's attention keys and values, so generating the next token is cheap.
- Prompt injection | Instructions hidden in a web page or file that the model then obeys.

## Researchers | Deep
- Scaling laws | Loss falls predictably as parameters, data and compute grow (Kaplan et al., 2020).
- Chinchilla | For a fixed compute budget, train on about 20 tokens per parameter (Hoffmann et al., 2022).
- Lost in the middle | Models use facts at the start or end of a long context better than in the middle (Liu et al., 2023).
- The reversal curse | Trained on "A is B", models often cannot answer "B is A" (Berglund et al., 2023).
- Induction heads | Attention heads that complete repeated patterns, studied by Anthropic in 2022.
- Mixture of experts | Only a few expert sub-networks run for each token, so huge models stay cheap to run.

## The abyss | Almost nobody
- SolidGoldMagikarp | A glitch token that GPT-3 could not repeat back (Rumbelow and Watkins, 2023).
- Superposition | Networks store more features than they have neurons ("Toy Models of Superposition", 2022).
- Attention sinks | Models park attention on the first token; keeping it makes streaming work (Xiao et al., 2023).
- Grokking | A small network that suddenly generalizes long after it memorized its training set (Power et al., 2022).
- Double descent | Test error falls, rises and falls again as models get bigger (Belkin et al., 2019).
- The Waluigi effect | Training a model to be X makes the opposite of X easier to bring out (2023 essay).
`;

const git = `# The Git Iceberg
> From the commands everyone types to the ones almost nobody has heard of

footnote: Click an item on the HTML page to read what it does.

## Everyone knows | Day one
- git commit | Save a snapshot of the staged changes.
- git push | Send your commits to the remote.
- git pull | Fetch the remote branch and merge it into yours.
- git clone | Copy a whole repository, history included.
- git status | What changed, and what is staged.
- git add | Stage changes for the next commit.

## Daily users | Branches and history
- Branches | Cheap, movable pointers to commits.
- git merge | Join two lines of history.
- git stash | Put unfinished changes aside for later.
- .gitignore | Files Git should never track.
- Merge conflicts | Both sides changed the same lines; you choose.
- git diff --staged | Exactly what the next commit will contain.

## Power users | Rewriting and finding
- Interactive rebase | Reorder, squash, reword and drop commits.
- git reflog | Where HEAD has been; it brings back "lost" commits.
- git bisect | Binary search through history for the commit that broke things.
- git cherry-pick | Copy one commit onto another branch.
- Detached HEAD | HEAD points at a commit instead of a branch.
- git log -S | The pickaxe: find the commit that added or removed a string.

## Deep | Rare and very useful
- git worktree | Check out several branches at once, in separate folders.
- git rerere | Reuse recorded resolution: Git remembers how you fixed a conflict.
- Sparse checkout | Check out only part of a huge repository.
- git notes | Attach notes to commits without changing their hashes.
- git bisect run | Let a test script do the bisecting for you.
- git commit --fixup | Mark a commit to be squashed into an earlier one by rebase --autosquash.

## The abyss | Plumbing and history
- Commits are snapshots | Every commit points to a full tree of files, not to a diff.
- Packfiles | Objects are compressed and stored as deltas inside pack files.
- git cat-file -p | Print any object in the repository by its hash.
- The empty tree | A tree with no entries always has the hash 4b825dc6…, in every repository.
- SHA-256 repositories | git init --object-format=sha256 uses SHA-256 instead of SHA-1.
- "the information manager from hell" | From the message of Git's first commit, April 2005.
`;

const aiZh = `# 大模型冰山
> 从人人都听过的，到只有研究者才知道的

footnote: 论文和年份写在解释里。在网页版里点任意一条就能看到。

## 人人都知道 | 水面
- ChatGPT | OpenAI 的聊天机器人，2022 年 11 月上线，让大模型走进大众视野。
- 提示词 | 你输入给模型、告诉它要做什么的文字。
- 幻觉 | 模型一本正经地胡说八道。
- Token | 模型按词元读写文字，而不是一个字母一个字母地读。
- 上下文窗口 | 模型一次能看到多少文字。
- 温度 | 让输出更随机或更稳定的参数。

## 常用的人知道 | 水面之下
- 系统提示词 | 对话开始前设定模型角色的隐藏指令。
- RAG | 检索增强生成：先查相关资料，再根据资料回答。
- 微调 | 用自己的数据在现有模型上继续训练。
- 向量嵌入 | 把文字变成向量，意思相近的文字向量也相近。
- 思维链 | 让模型一步一步推理，答案会更好（Wei 等，2022）。
- 越狱 | 想办法让模型绕过它自己的规则。

## 开发者知道 | 更深
- Transformer | 几乎所有大模型的底层架构，出自 2017 年的《Attention Is All You Need》。
- RLHF | 基于人类反馈的强化学习，聊天模型靠它学会听指令。
- LoRA | 只训练很小的低秩矩阵来微调，不动全部权重（Hu 等，2021）。
- 量化 | 用更少的比特存权重，让大模型跑在小设备上。
- KV 缓存 | 存下每个 token 的注意力键和值，生成下一个 token 就很便宜。
- 提示注入 | 藏在网页或文件里的指令，模型读到后照做。

## 研究者知道 | 深处
- 缩放定律 | 参数、数据、算力增长时，损失按可预测的规律下降（Kaplan 等，2020）。
- Chinchilla | 算力固定时，每个参数大约配 20 个训练 token（Hoffmann 等，2022）。
- 迷失在中间 | 长上下文里，模型更会用开头和结尾的信息，中间的容易忽略（Liu 等，2023）。
- 反转诅咒 | 学过“A 是 B”，模型却常常答不出“B 是 A”（Berglund 等，2023）。
- 归纳头 | 能补全重复模式的注意力头，Anthropic 在 2022 年研究过。
- 混合专家 | 每个 token 只激活少数几个专家子网络，超大模型也能便宜地跑。

## 深渊 | 几乎没人知道
- SolidGoldMagikarp | GPT-3 没法复述的“故障 token”（Rumbelow 和 Watkins，2023）。
- 叠加 | 网络存储的特征比神经元还多（《Toy Models of Superposition》，2022）。
- 注意力汇聚点 | 模型把多余的注意力放在第一个 token 上，留住它流式生成才稳定（Xiao 等，2023）。
- 顿悟 | 小网络早就背下训练集，很久之后才突然学会泛化（Power 等，2022）。
- 双下降 | 模型变大时，测试误差先降、再升、又降（Belkin 等，2019）。
- 瓦路易吉效应 | 把模型训练成 X，反而更容易引出它“反 X”的一面（2023 年的一篇文章）。
`;

const gitZh = `# Git 冰山
> 从人人都敲过的命令，到几乎没人听说过的

footnote: 在网页版里点任意一条，就能看到它是做什么的。

## 人人都知道 | 第一天就会
- git commit | 把暂存的改动存成一个快照。
- git push | 把提交推到远程仓库。
- git pull | 拉取远程分支并合并到当前分支。
- git clone | 复制整个仓库，连同历史。
- git status | 改了什么，暂存了什么。
- git add | 把改动放进暂存区。

## 天天用的人知道 | 分支与历史
- 分支 | 指向提交的、可移动的轻量指针。
- git merge | 合并两条历史线。
- git stash | 把没做完的改动先收起来。
- .gitignore | Git 永远不该跟踪的文件。
- 合并冲突 | 两边改了同几行，需要你来选。
- git diff --staged | 下一次提交到底包含什么。

## 高手知道 | 改写与查找
- 交互式变基 | 重排、合并、改写、删除提交。
- git reflog | HEAD 去过哪里，能找回“丢掉”的提交。
- git bisect | 在历史里二分查找引入问题的那次提交。
- git cherry-pick | 把一个提交复制到另一个分支。
- 游离 HEAD | HEAD 指向某个提交，而不是某个分支。
- git log -S | “镐子”搜索：找到加入或删掉某段字符串的提交。

## 更深 | 少见但好用
- git worktree | 在不同文件夹里同时检出多个分支。
- git rerere | 复用已记录的冲突解决方式：Git 记得你上次怎么解的。
- 稀疏检出 | 只检出巨型仓库的一部分。
- git notes | 给提交附加备注，不改变它的哈希。
- git bisect run | 让测试脚本自动完成二分查找。
- git commit --fixup | 标记一个提交，让 rebase --autosquash 把它并进之前的提交。

## 深渊 | 底层与历史
- 提交是快照 | 每个提交都指向一整棵文件树，而不是一份差异。
- 打包文件 | 对象被压缩，并以增量形式存进 pack 文件。
- git cat-file -p | 按哈希打印仓库里的任意对象。
- 空树 | 没有任何条目的树，哈希永远是 4b825dc6…，在任何仓库里都一样。
- SHA-256 仓库 | git init --object-format=sha256 用 SHA-256 代替 SHA-1。
- “the information manager from hell” | 出自 Git 第一个提交的提交信息，2005 年 4 月。
`;

export const TEMPLATES = {
  en: { ai, git },
  zh: { ai: aiZh, git: gitZh },
};
