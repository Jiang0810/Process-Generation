# 智能工艺生成系统 — 完整项目文档

> 本文档合并自 `PROMPT_FOR_DEEPSEEK.md`、`技术架构与流程说明.md`、`PROJECT.md`
> 合并日期：2026-07-23

---

## 目录

- [第一部分：项目概述](#第一部分项目概述)
- [第二部分：技术架构与 RAG 流程](#第二部分技术架构与-rag-流程)
- [第三部分：uni-app 前端说明](#第三部分uniapp-前端说明)
- [第四部分：uniCloud 后端设计](#第四部分unicloud-后端设计)

---

## 第一部分：项目概述

### 1.1 项目简介

航空制造领域的智能工艺生成微信小程序，支持**钣金、机加、航电、EWIS** 四大领域的 AI 工艺步骤生成与管理。

本项目面向制造业工艺设计场景，利用大语言模型（LLM）与检索增强生成（RAG）技术，构建智能工艺过程生成系统。通过系统性实验对比不同检索策略、模型架构、模型规模等因素对工艺生成质量的影响，最终实现**输入零件信息 → 自动输出完整加工工艺步骤**的端到端能力。

### 1.2 核心数据

| 指标 | 数值 |
|------|------|
| 工艺数据总量 | 6,251 条 |
| 微调训练样本 | 5,533 条 |
| 最终平均工艺相似率 | 0.93 |
| BLEU-4 | 0.70 |
| ROUGE-L | 0.89 |

### 1.3 技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| **算法/实验** | Python 3 | 数据处理、实验框架、评估管线 |
| | LangChain | FAISS 向量存储抽象层 |
| | sentence-transformers（BGE） | 中文文本嵌入向量化 |
| | FAISS | 向量相似度检索 |
| | DashScope SDK | 阿里云百炼大模型 API 调用 |
| | Levenshtein / NLTK / Rouge | 自动化评估指标 |
| **后端** | Java 17 + Spring Boot 3 | RESTful API 服务 |
| | WebClient | 响应式 HTTP 调用 |
| | H2 Database | 内存数据库（会话持久化） |
| **uniCloud 后端** | Node.js（云对象） | 微信小程序后端 |
| | uniCloud 阿里云版 | 云函数 + JQL 数据库 |
| **前端** | uni-app (Vue 3) | 微信小程序 + H5 |
| | HBuilderX | 构建工具 |
| **模型** | Qwen 系列（7B/14B/32B/72B） | 规模对比实验 |
| | DeepSeek-V3.2（MoE） | 主力生成模型 |
| | DeepSeek-R1（推理链） | 架构对比 |
| | BAAI/bge-base-zh-v1.5 | 中文嵌入模型 |
| **平台** | 阿里云百炼（DashScope） | 模型调用 + 微调平台 |

---

## 第二部分：技术架构与 RAG 流程

### 2.1 整体系统架构（三层设计）

```
┌─────────────────────────────────────────────────────────────────┐
│                        三层架构设计                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              展示层（Presentation Layer）                  │   │
│  │  ┌──────────────────┐  ┌──────────────────────────────┐  │   │
│  │  │  Vue 3 管理后台   │  │  uni-app 跨平台小程序         │  │   │
│  │  │  · Element Plus   │  │  · 微信小程序 + H5            │  │   │
│  │  │  · 领域/模型切换  │  │  · 工艺配置/历史/知识库/设置  │  │   │
│  │  │  · 对话式交互     │  │  · Glassmorphism 毛玻璃风格   │  │   │
│  │  └──────────────────┘  └──────────────────────────────┘  │   │
│  └──────────────────────────┬───────────────────────────────┘   │
│                              │ HTTP/REST API                     │
│  ┌──────────────────────────▼───────────────────────────────┐   │
│  │              服务层（Service Layer）                       │   │
│  │  ┌──────────────────────────────────────────────────────┐│   │
│  │  │  Java Spring Boot 后端服务                            ││   │
│  │  │  · ProcessGenerationService：RAG工艺生成核心逻辑      ││   │
│  │  │  · ChatService：多轮对话管理                          ││   │
│  │  │  · DashScope API 集成：调用 Qwen/DeepSeek 多模型       ││   │
│  │  │  · 向量嵌入API：text-embedding-v3                     ││   │
│  │  │  · H2 内存数据库：会话与消息持久化                     ││   │
│  │  └──────────────────────────────────────────────────────┘│   │
│  └──────────────────────────┬───────────────────────────────┘   │
│                              │ Python SDK / HTTP API             │
│  ┌──────────────────────────▼───────────────────────────────┐   │
│  │              算法层（Algorithm Layer）                     │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐ │   │
│  │  │ 数据加载模块  │ │ RAG检索模块  │ │ 工艺生成模块      │ │   │
│  │  │ data_loader  │ │ retrieval    │ │ generator        │ │   │
│  │  └──────────────┘ └──────────────┘ └──────────────────┘ │   │
│  │  ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐ │   │
│  │  │ 评估模块      │ │ RAG缓存模块  │ │ 实验框架          │ │   │
│  │  │ evaluation   │ │ rag_cache    │ │ experiments      │ │   │
│  │  └──────────────┘ └──────────────┘ └──────────────────┘ │   │
│  └──────────────────────────────────────────────────────────┘   │
│                                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 数据层

#### 数据来源与领域分布

项目覆盖 **4 个制造专业领域**，数据源自航空制造企业的真实工艺文件：

| 领域 | 英文标识 | 数据类型 | 数据量 | 工序种类 |
|------|----------|---------|--------|---------|
| 钣金零件制造 | `sheet_metal` | Fo（制造工艺） | 2,348 条 | 251 种 |
| 机械加工 | `machining` | Fo（制造工艺） | 2,083 条 | 235 种 |
| 航空电子装配 | `avionics` | Ao（装配工艺） | 231 条 | 152 种 |
| 电气线路互联系统 | `EWIS` | Ao（装配工艺） | 871 条 | 81 种 |

#### 数据结构

**Process 文件（工艺输入-输出配对）**：

```json
{
  "fo_id": "2DDA2CC0-0B1-0013",
  "fo_name": "支架",
  "material": {
    "material_name": "包铝板",
    "material_state": "2024-O",
    "material_size": "0.063in",
    "material_stand": "AMS-QQ-A-250/5"
  },
  "manuf_info": "按1BE10-00B00铬酸阳极化...",
  "work_list": [
    {"standard_process_sent_id": "4028b881628a80bc01628a85c8b0010f"},
    {"standard_process_sent_id": "4028b881628a80bc01628a85da60010i"}
  ]
}
```

**Work Sentences 文件（工序库）**：

```json
{
  "id": "4028b881628a80bc01628a85c8b0010f",
  "sentence": "供料：【参数】mm×【参数】mm<n>0EM16-00B00<n>炉批号：【记录】",
  "description": "供料（矩形0EM16-00B00）"
}
```

| 字段 | 含义 | 用途 |
|------|------|------|
| `sentence` | 完整工序描述（含参数、编号、记录要求） | 最终输出给用户 |
| `description` | 工序简述（仅保留核心语义） | 输入给 LLM，减少噪声 |

#### 数据文件组织

```
data/
├── sheet_metal/                         # 钣金领域
│   ├── Fo_standard_process.utf8.json    # 2,348 条工艺案例
│   ├── Fo_standard_work_sentence.utf8.json  # 251 种工序定义
│   └── example_embeddings.json          # 预计算嵌入向量
├── machining/                           # 机加领域
│   ├── Fo_standard_process.utf8.json
│   └── Fo_standard_work_sentence.utf8.json
├── avionics/                            # 航电领域
│   ├── Ao_standard_process.utf8.json
│   └── Ao_standard_work_sentence.utf8.json
├── EWIS/                                # EWIS领域
│   ├── Ao_standard_process.utf8.json
│   └── Ao_standard_work_sentence.utf8.json
└── finetuning/                          # 微调数据
    └── *.jsonl                          # 阿里云百炼平台格式
```

### 2.3 RAG 核心流程

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│  1. 数据加载  │ →  │  2. 数据预处理│ →  │  3. 向量化    │ →  │  4. 检索召回  │
│  data_loader │    │  preparation │    │  embedding   │    │  retrieval   │
└──────────────┘    └──────────────┘    └──────────────┘    └──────┬───────┘
                                                                    │
┌──────────────┐    ┌──────────────┐    ┌──────────────┐            │
│  7. 评估打分  │ ←  │  6. 结果解析  │ ←  │  5. LLM生成  │ ←──────────┘
│  evaluation  │    │  parsing     │    │  generation  │
└──────────────┘    └──────────────┘    └──────────────┘
```

### 2.4 三种检索策略

#### 策略 1：精确匹配（ExactMatchRetriever）

```
原理：基于关键字段（零件名称、材料名称+状态）的精确匹配评分
评分公式：零件名称匹配 +1.0 分，材料匹配 +0.5 分
适用场景：检索结构完全一致的同类零件
```

#### 策略 2：向量检索（VectorRetriever）⭐ 默认策略

```
原理：
  1. 使用 BGE 中文嵌入模型（BAAI/bge-base-zh-v1.5）将每条工艺案例的 task_description 向量化
  2. 构建 FAISS 向量索引库
  3. 查询时计算余弦相似度，返回 Top-K 最相似案例

技术栈：sentence-transformers → FAISS → cosine similarity
缓存机制：向量库自动缓存到 .vector_cache/ 目录，避免重复计算
```

#### 策略 3：字符串匹配（StringMatchRetriever）

```
原理：基于 Levenshtein 编辑距离计算字符串相似度
适用场景：文本格式差异较大但语义相近的场景
```

### 2.5 Prompt 工程 — 五层模板结构

```
┌─────────────────────────────────────────────────────────┐
│ Layer 1: 角色定位                                        │
│ "你是{domain}专业工艺员，根据<任务>给出该任务的工艺步骤。"   │
├─────────────────────────────────────────────────────────┤
│ Layer 2: 工序词典形式化                                   │
│ 从 work_instructions 中提取所有 description，构建标准工序集  │
├─────────────────────────────────────────────────────────┤
│ Layer 3: 输出规格说明书                                    │
│ "1. 仅输出工序步骤 2. 使用编号列表 3. 从标准工序集合选择..."│
├─────────────────────────────────────────────────────────┤
│ Layer 4: 任务实体描述                                     │
│ "零件名称：支架，材料：包铝板 2024-O，..."                  │
├─────────────────────────────────────────────────────────┤
│ Layer 5: 前例参考注入（RAG）                               │
│ "【参考示例】以下是类似任务的工艺流程..."                    │
│ 注入 3 条检索到的相似案例的完整工序列表                      │
└─────────────────────────────────────────────────────────┘
```

### 2.6 信息去噪、上下文扩容与语义对齐

- **信息去噪**：工序库中 `sentence` 包含参数、编号、记录要求等冗余信息，使用 `description`（简述）替代 `sentence` 输入 LLM
- **上下文扩容**：`description` 每条仅 20-50 token，相同上下文窗口下可注入更多参考示例
- **语义对齐**：输入端注入全部标准工序名称集合约束 LLM 输出范围；输出端通过 Levenshtein 模糊匹配（相似度 > 0.85）标准化到工序库

### 2.7 评估指标

| 指标 | 含义 | 技术实现 |
|------|------|----------|
| **编辑距离**（Edit Distance） | 预测工序序列与参考工序序列的 Levenshtein 距离 | `Levenshtein.distance()` |
| **BLEU**（BLEU-1/2/3/4） | 基于 n-gram 精确匹配的评分 | `nltk.translate.bleu_score.sentence_bleu()` |
| **ROUGE-L** | 基于最长公共子序列的召回率/F1 | `rouge.Rouge()` |

### 2.8 五组实验设计

| 实验 | 研究目标 | 对比维度 |
|------|---------|---------|
| 实验1 | RAG检索策略对比 | 3种策略 × 4种示例数(0/1/3/5) = 12种配置 |
| 实验2 | 模型架构对比 | MoE（DeepSeek-V3.2）vs 推理链（DeepSeek-R1） |
| 实验3 | 模型规模对比 | 7B / 14B / 32B / 72B 参数规模 |
| 实验4 | 多专业适用性 | 钣金 / 机加 / 航电 / EWIS 四个领域 |
| 实验5 | 任务描述详细程度 | 5种信息量级别（minimal→complete） |

**核心结论**：
- 最优配置：向量检索 + 3 条参考示例（Similarity: 0.8707）
- MoE 架构（DeepSeek-V3.2）优于推理链模型（DeepSeek-R1）
- 32B 模型综合表现最优（性价比+效果）

### 2.9 核心创新点

| 创新点 | 说明 |
|--------|------|
| **RAG 替代微调** | 在 6,251 条数据条件下，无需微调即可达到工业可用精度 |
| **五层 Prompt 模板** | 角色定位 → 工序词典 → 输出规格 → 任务描述 → 参考注入 |
| **信息去噪 + 语义对齐** | description 替代 sentence 输入 LLM，模糊匹配标准化输出 |
| **RAG 缓存预计算** | 预计算检索结果，大幅提升实验与生成效率 |
| **MoE vs CoT 对比** | 实验证明 MoE 架构更适合结构化工序生成 |
| **32B 最优规模** | 发现 32B 模型综合表现最优，而非最大 72B |
| **全栈三层架构** | Python 算法层 → Java 服务层 → Vue/uni-app 展示层 |

---

## 第三部分：uni-app 前端说明

### 3.1 技术栈

- **框架**：uni-app (Vue 3 + Composition API / Options API 混合)
- **目标平台**：微信小程序 (mp-weixin) + App (app-plus)
- **语言**：JavaScript
- **状态管理**：Vue 3 ref / computed（无外部状态库）
- **构建工具**：HBuilderX 原生构建

### 3.2 文件结构

```
工艺生成/
├── App.vue                      # 全局样式、CSS 变量、动画定义、scroll-view 修复
├── main.js                      # 入口（Vue 3 SSR）
├── manifest.json                # uni-app 配置
├── pages.json                   # 11个页面路由 + tabBar 配置
├── uni.scss                     # SCSS 变量（默认）
├── PROJECT.md                   # 项目文档
│
├── common/
│   └── data.js                  # 共享数据（工艺/草稿/新闻/配置常量/自动回复）
│
├── pages/
│   ├── index/index.vue          # 首页 - Hero 介绍 + 4领域卡片 + 行业资讯
│   ├── history/history.vue      # 历史记录 - 搜索/筛选(领域/时间/状态)/分组
│   ├── profile/profile.vue      # 个人中心 - 资料卡 + 统计 + 菜单
│   ├── form/form.vue            # 工艺生成 - 零件/材料/技术要求 + AI配置 + 准确率
│   ├── detail/detail.vue        # 工艺详情 - 基本信息 + 时间线工序 + 操作栏
│   ├── draft/draft.vue          # 草稿箱 - 未生成的工艺草稿
│   ├── review/review.vue        # 提交审核 - 选工艺 + 审批人
│   ├── help/help.vue            # 帮助中心 - 4分类折叠 FAQ
│   ├── service/service.vue      # 在线客服 - 聊天 + 快捷问题 + 自动回复
│   ├── company/company.vue      # 企业认证 - 已认证标识 + 企业信息编辑
│   └── about/about.vue          # 关于我们
│
├── uniCloud-aliyun/
│   ├── database/                # 6 个 schema 文件
│   └── cloudfunctions/process/  # 云对象后端
│       ├── index.obj.js         # 核心后端逻辑（30+ 方法）
│       └── package.json
│
└── static/
    └── tab/                     # tabBar 图标
```

### 3.3 页面路由

| 路径 | 标题 | 导航 | 功能 |
|------|------|------|------|
| `/pages/index/index` | 首页 | tabBar | Hero 引导 + 4领域卡片 + 行业资讯(筛选) |
| `/pages/history/history` | 历史记录 | tabBar | 搜索 + 筛选(领域/时间/状态) + 日期分组 |
| `/pages/profile/profile` | 我的 | tabBar | 资料卡 + 统计(草稿/已完成/待审核) + 菜单 |
| `/pages/form/form?domain=` | 工艺生成 | navigateTo | 零件/材料/技术表单 + AI配置 + 准确率 |
| `/pages/detail/detail?id=` | 工艺详情 | navigateTo | 基本信息 + 技术要求 + 时间线工序 |
| `/pages/draft/draft` | 草稿箱 | navigateTo | 草稿列表(继续编辑/删除) |
| `/pages/review/review` | 提交审核 | navigateTo | 选工艺 + 审批人(工号/手机号) + 提交 |
| `/pages/help/help` | 帮助中心 | navigateTo | 4分类折叠 FAQ |
| `/pages/service/service` | 在线客服 | navigateTo | 聊天 + 快捷问题 + 自动回复 |
| `/pages/company/company` | 企业认证 | navigateTo | 已认证标识 + 企业信息表单 |
| `/pages/about/about` | 关于我们 | navigateTo | 应用简介/核心功能/技术架构/联系我们 |

### 3.4 设计系统

#### 主题色彩

- 主色渐变：`#003366` → `#0066CC` → `#0099FF`
- Tab 选中：`#003366`
- 成功：`#00875A`（绿色体系）
- 警告：`#FF8C00`（橙色体系）
- 错误：`#B40000`（红色体系）
- 背景：`#F5F8FC`

#### 领域配色

| 领域 | 色值 | 背景色 |
|------|------|--------|
| 钣金 | #0066CC | #E8F4FF |
| 机加 | #00875A | #E6F7F1 |
| 航电 | #7B61FF | #F0ECFF |
| EWIS | #FF6B35 | #FFF1EB |

#### 深色模式

- 全局 CSS 变量驱动（`--bg-page`, `--bg-card`, `--text-primary` 等 20+ 变量）
- 持久化存储（`uni.setStorageSync`，key: `app_theme_dark`）
- 切换后需重新进入页面生效

### 3.5 数据模块（`common/data.js`）

| 导出 | 用途 |
|------|------|
| `DOMAIN_CONFIG` | 4个领域定义（标签/颜色/背景/图标/描述） |
| `STATUS_MAP` | 3种状态映射（已完成/待审核/已归档） |
| `MOCK_PROCESSES` | 6条模拟工艺数据，含完整工序步骤 |
| `TECH_NEWS` | 7条行业案例与技术新闻 |
| `MOCK_DRAFTS` | 4条模拟草稿数据 |
| `MATERIALS` / `MATERIAL_STATES` | 材料名称和状态选项 |
| `AI_MODELS` / `SEARCH_STRATEGIES` | AI 配置选项 |
| `AUTO_REPLIES` | 客服自动回复（4个预设问题） |

### 3.6 预估准确率计算（form 页面）

9个维度加权计算，实时更新：

| 维度 | 权重 |
|------|------|
| 零件图号 | 20% |
| 零件名称 | 20% |
| 材料名称 | 15% |
| 材料状态 | 10% |
| 材料规格 | 10% |
| 材料标准 | 5% |
| 技术要求 | 10% |
| AI 模型 | 5% |
| 参考示例 | 5% |

颜色：≥80%绿 / ≥60%蓝 / ≥40%橙 / <40%红

### 3.7 已实现功能清单

- [x] 首页 Hero 引导 + 4领域卡片网格
- [x] 行业资讯列表（含领域标签筛选）
- [x] 历史记录搜索/筛选/日期分组
- [x] 工艺生成表单（零件/材料/技术 + AI配置）
- [x] 预估准确率动态展示
- [x] 工艺详情时间线工序展示
- [x] 个人中心（资料/统计/设置菜单）
- [x] 深色模式切换（Storage 持久化）
- [x] 企业认证页面
- [x] 帮助中心折叠 FAQ（4分类）
- [x] 在线客服聊天（含自动回复 + 快捷问题）
- [x] 草稿箱页面（继续编辑/删除）
- [x] 提交审核 UI（工号/手机号 + 备注）
- [x] 关于我们页面

---

## 第四部分：uniCloud 后端设计

### 4.1 后端技术栈

- **运行时**：Node.js（阿里云函数计算 FC，uniCloud 唯一支持）
- **模式**：云对象（`index.obj.js`）
- **数据库**：uniCloud 阿里云版 JQL
- **鉴权**：uni-id + 微信登录

### 4.2 数据库 Collection 设计

#### processes（工艺记录）— 核心 collection

```json
{
  "_id": "自动生成",
  "userId": "用户ID（uni-id uid）",
  "openid": "微信openid",
  "partNumber": "零件图号，如 FS-2024-001",
  "partName": "零件名称，如 前机身蒙皮",
  "material": "材料名称，如 包铝板",
  "materialStatus": "材料状态/牌号，如 2024-T3",
  "materialSpec": "材料规格，如 0.063in",
  "materialStd": "材料标准，如 AMS-QQ-A-250/5",
  "techRequirements": "技术要求，文本",
  "domain": "领域：sheet | machining | avionics | ewis",
  "status": "状态：completed | reviewing | archived",
  "steps": [{
    "id": 1,
    "name": "下料",
    "description": "工序详细描述（50-100字）"
  }],
  "aiModel": "使用的 AI 模型名称",
  "retrievalStrategy": "检索策略",
  "referenceCount": "参考示例数量",
  "accuracy": "预估准确率（0-100）",
  "draftId": "关联的草稿ID",
  "createdAt": "创建时间",
  "updatedAt": "更新时间"
}
```

#### drafts（草稿箱）

```json
{
  "_id": "自动生成",
  "userId": "用户ID",
  "partNumber": "零件图号",
  "partName": "零件名称",
  "material": "材料名称",
  "materialStatus": "材料状态",
  "materialSpec": "材料规格",
  "materialStd": "材料标准",
  "techRequirements": "技术要求",
  "domain": "领域",
  "aiModel": "AI模型",
  "retrievalStrategy": "检索策略",
  "referenceCount": "参考示例数",
  "createdAt": "创建时间",
  "updatedAt": "更新时间"
}
```

#### users（用户）

```json
{
  "_id": "用户ID（uni-id uid）",
  "openid": "微信 openid（唯一标识）",
  "nickName": "微信昵称",
  "avatarUrl": "微信头像",
  "company": "企业名称",
  "companyVerified": "是否已认证，boolean",
  "companyVerificationStatus": "认证审核状态",
  "stats": {
    "draftCount": 0,
    "completedCount": 0,
    "reviewingCount": 0
  },
  "createdAt": "创建时间"
}
```

#### reviews（审核记录）

```json
{
  "_id": "自动生成",
  "userId": "提交审核的用户ID",
  "processId": "关联的工艺记录ID",
  "reviewerId": "审批人工号或手机号",
  "reviewerPhone": "审批人手机号",
  "remark": "备注",
  "status": "pending | approved | rejected",
  "createdAt": "创建时间",
  "updatedAt": "更新时间"
}
```

#### chat_messages（在线客服消息）

```json
{
  "_id": "自动生成",
  "userId": "用户ID",
  "role": "user | assistant | system",
  "content": "消息内容",
  "isAutoReply": "是否为自动回复",
  "createdAt": "创建时间"
}
```

#### part_suggestions（零件名称联想）

```json
{
  "_id": "自动生成",
  "name": "零件名称",
  "number": "零件图号",
  "domain": "所属领域"
}
```

### 4.3 前端页面 → API 映射

#### 首页（index/index.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 加载行业资讯 | `process.getTechNews` | 返回预置行业资讯列表 |
| 领域卡片点击 | 前端路由 | 携带 domain 参数跳转 form |

#### 工艺生成 form 页（form/form.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 加载零件名称建议 | `process.getPartSuggestions` | 参数：domain |
| 保存草稿 | `process.saveDraft` | 保存当前表单为草稿 |
| 生成工艺 | `process.generateProcess` | **核心接口**，调用 AI 生成工艺步骤 |

#### 历史记录（history/history.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取历史列表 | `process.getHistoryList` | 分页 + 搜索 + 筛选 |
| 搜索 | `process.searchHistory` | 关键词模糊搜索 |
| 领域/时间/状态筛选 | `process.getHistoryList` | 加 domain/timeRange/status 参数 |

#### 工艺详情（detail/detail.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 加载详情 | `process.getProcessDetail` | 参数：processId |
| 编辑 | `process.updateProcess` | 修改零件信息或步骤 |
| 删除 | `process.deleteProcess` | 参数：processId |
| 归档 | `process.archiveProcess` | 将状态改为 archived |

#### 草稿箱（draft/draft.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取草稿列表 | `process.getDraftList` | 返回该用户所有草稿 |
| 删除草稿 | `process.deleteDraft` | 参数：draftId |
| 清空草稿 | `process.clearAllDrafts` | 清空所有草稿 |

#### 提交审核（review/review.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取可选工艺列表 | `process.getProcessListForReview` | status=completed |
| 提交审核 | `process.submitReview` | 创建 review 记录 + 改状态 |

#### 个人中心（profile/profile.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取用户资料 | `process.getUserProfile` | 返回资料 + 统计 |
| 退出登录 | `process.logout` | 清除登录态 |

#### 企业认证（company/company.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取认证信息 | `process.getCompanyInfo` | 返回已填写企业信息 |
| 保存企业信息 | `process.saveCompanyInfo` | 保存企业信息 |
| 提交认证 | `process.submitCompanyVerification` | 提交认证申请 |

#### 帮助中心（help/help.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取 FAQ | `process.getFAQs` | 返回分类 FAQ 数据 |

#### 在线客服（service/service.vue）

| 操作 | API | 说明 |
|------|-----|------|
| 获取聊天历史 | `process.getChatHistory` | 返回最近 N 条消息 |
| 发送消息 | `process.sendChatMessage` | 保存消息 + 自动回复 |
| 清空聊天记录 | `process.clearChatHistory` | 清空所有消息 |

### 4.4 云函数方法清单（30 个方法）

```
工艺相关：
  generateProcess(params)      - 核心：AI 生成工艺
  getProcessDetail(processId)  - 获取工艺详情
  getHistoryList(params)       - 获取历史列表（分页/搜索/筛选）
  searchHistory(params)        - 搜索历史
  updateProcess(params)        - 编辑工艺
  deleteProcess(processId)     - 删除工艺
  archiveProcess(processId)    - 归档工艺
  getProcessListForReview()    - 获取可供审核的工艺列表

草稿相关：
  saveDraft(params)            - 保存草稿
  getDraftList()               - 获取草稿列表
  deleteDraft(draftId)         - 删除单条草稿
  clearAllDrafts()             - 清空所有草稿

用户相关：
  login(wechatCode)            - 微信登录
  getUserProfile()             - 获取用户资料+统计
  getCompanyInfo()             - 获取企业认证信息
  saveCompanyInfo(params)      - 保存企业信息
  submitCompanyVerification()  - 提交企业认证
  logout()                     - 退出登录

审核相关：
  submitReview(params)         - 提交审核
  getReviews()                 - 获取审核记录列表

客服相关：
  getChatHistory()             - 获取聊天历史
  sendChatMessage(content)     - 发送消息（含自动回复）
  clearChatHistory()           - 清空聊天记录

工具/数据：
  getPartSuggestions(domain)   - 获取零件名称建议列表
  getTechNews()                - 获取行业资讯
  getFAQs()                    - 获取帮助中心 FAQ
```

### 4.5 generateProcess 核心方法详细逻辑

```
1. 接收参数：{ partNumber, partName, material, materialStatus, materialSpec,
              materialStd, techRequirements, domain, aiModel,
              retrievalStrategy, referenceCount, draftId(可选) }

2. 构建 task_description：将零件/材料信息拼接为文本

3. 调用外部 AI 服务（三种方案可选）：

   方案 A（推荐）：调用内部 Python RAG 服务
     POST http://rag-service:8000/api/generate
     Body: { task_description, domain, model, strategy, top_k }
     Response: { steps: [{name, description}], accuracy: 85 }

   方案 A-Dify：调用 Dify 平台 API
     POST https://your-dify.com/v1/chat-messages
     Dify 内部编排知识库检索 + Prompt 组装 + LLM 调用

   方案 B（默认启用）：直接调用 LLM API（OpenAI 兼容接口）
     通过 DashScope SDK 或 OpenAI 兼容接口调用 DeepSeek/千问
     构建 5 层 Prompt 模板
     解析 LLM 输出为结构化步骤列表

4. 保存到 processes collection
   - 如果提供了 draftId，删除对应的草稿
   - 设置 status = 'completed'

5. 更新用户的 stats.completedCount（加1）

6. 返回：{ success: true, data: { processId, steps, accuracy, ... } }
```

### 4.6 微信登录流程

```
1. 小程序端调用 uni.login() 获取 code
2. 调用云函数 process.login(code)
3. 云函数内部：
   a. 使用 code 换取 openid（uniCloud 内置微信登录能力）
   b. 在 users collection 中查找 openid
   c. 如果找到 → 返回用户信息 + token
   d. 如果没找到 → 创建新用户 → 返回用户信息 + token
4. 前端存储 token 到本地，后续请求通过 header 携带
```

### 4.7 权限与安全

- 所有方法需要先校验用户身份（从 `this.getClientInfo()` 获取 `uniIdToken`）
- process、draft、review 等数据按 `userId` 隔离，用户只能操作自己的数据
- schema 权限：`read/create/update/delete` 设置为 `"doc.userId == auth.uid"` 或类似规则
- 公共方法（`login`、`getTechNews`、`getFAQs`、`getPartSuggestions`）跳过鉴权

### 4.8 注意事项

1. **云对象模式**：使用 `index.obj.js`，不是云函数
2. **JQL 数据库**：使用 `db.collection('processes').where(...).get()` 语法
3. **错误处理**：每个方法 try-catch，返回统一格式 `{ errCode, errMsg }`
4. **分页**：列表接口统一支持 page 和 pageSize，默认 page=1, pageSize=20
5. **时间格式**：使用 ISO 8601 格式存储时间
6. **自动回复**：sendChatMessage 中匹配关键词，返回预设回复
7. **工序生成质量**：每个步骤含 id（序号）、name（工序名称）、description（50-100字详细描述）

### 4.9 后端文件清单

```
uniCloud-aliyun/
├── database/
│   ├── process.schema.json          # 工艺记录表
│   ├── users.schema.json            # 用户表
│   ├── drafts.schema.json           # 草稿表
│   ├── reviews.schema.json          # 审核表
│   ├── chat_messages.schema.json    # 聊天记录表
│   └── part_suggestions.schema.json # 零件名称建议表
└── cloudfunctions/
    └── process/
        ├── index.obj.js             # 云对象（30+ 方法，约 850 行）
        └── package.json             # 依赖配置
```

---

> **文档合并说明**：本文档由 `PROMPT_FOR_DEEPSEEK.md`（后端开发提示词）、`技术架构与流程说明.md`（RAG 技术架构）、`PROJECT.md`（前端项目文档）三份文件合并而成，覆盖了从算法层到展示层的全栈设计。