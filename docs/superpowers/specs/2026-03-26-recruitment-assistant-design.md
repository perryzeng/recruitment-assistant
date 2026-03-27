# 智能招聘助手 — 设计文档

**日期：** 2026-03-26
**状态：** 已确认

---

## 1. 项目概述

企业级智能招聘助手 Web 应用，支持多部门、多角色协作，核心功能包括：发布招聘岗位、上传简历（PDF/Word/图片）、Claude AI 智能评估简历与岗位匹配度、面试题库生成、面试流程跟进。界面风格参照 iOS，简洁清新。

---

## 2. 技术栈

| 层次 | 技术 |
|------|------|
| 前端框架 | Next.js 15 App Router |
| UI 样式 | Tailwind CSS v4 |
| 后端 API | Next.js API Routes（Route Handlers） |
| ORM | Prisma |
| 数据库 | PostgreSQL（本地部署） |
| 文件存储 | 本地文件系统（`/uploads` 目录） |
| 认证 | NextAuth.js v5（Credentials Provider） |
| AI 分析 + OCR | Anthropic Claude API（claude-sonnet-4-6），含 Vision 接口处理图片 OCR |
| 文档解析 | pdf-parse（PDF）、mammoth（Word .docx） |
| 部署 | Docker + docker-compose |

---

## 3. 用户角色与权限

| 角色 | 权限说明 |
|------|----------|
| **Admin** | 系统管理：用户管理、部门管理、全局配置 |
| **HR 经理** | 发布/编辑/关闭岗位；查看所有岗位和简历；分配跟进人；查看 AI 分析 |
| **招聘专员** | 查看并跟进分配给自己的简历；更新面试状态；添加跟进备注 |
| **面试官** | 仅查看分配给自己面试的候选人简历和面试题库；不可修改状态 |

---

## 4. 数据模型

### User
```
id, name, email, password_hash, role(ADMIN/HR_MANAGER/RECRUITER/INTERVIEWER),
department_id, created_at
```

### Department
```
id, name, created_at
```

### Job（岗位）
```
id, title, department_id, description, requirements, status(OPEN/CLOSED/PAUSED),
created_by(user_id), created_at, updated_at
```

### Resume（简历）
```
id, job_id, candidate_name, file_path, file_type(PDF/DOCX/JPG/PNG),
extracted_text, ocr_processed(boolean), match_score(0-100), ai_summary, ai_pros(JSON), ai_cons(JSON),
status(PENDING/EVALUATING/SHORTLISTED/INTERVIEW_1/INTERVIEW_2/HR_INTERVIEW/
       OFFER/HIRED/REJECTED),
assigned_to(user_id), interviewer_id(user_id), uploaded_at, updated_at
```

### InterviewQuestion（面试题）
```
id, resume_id, job_id, question, answer, category(TECHNICAL/MANAGEMENT/BEHAVIORAL),
is_resume_related(boolean), related_resume_excerpt, sort_order, created_at
```

### ResumeNote（跟进备注）
```
id, resume_id, author_id, content, stage, created_at
```

---

## 5. 页面结构与路由

```
/login                                登录页
/dashboard                            概览：统计卡片 + 待处理列表
/jobs                                 岗位列表（含简历数、面试中数量、状态）
/jobs/new                             发布新岗位
/jobs/[id]                            岗位详情：简历列表（按匹配度排序）+ 筛选
/jobs/[id]/edit                       编辑岗位
/jobs/[id]/resumes/upload             上传简历（支持多文件批量上传）
/jobs/[id]/resumes/[resumeId]         简历详情：AI 分析 + 优缺点 + 面试题库
/interview/[token]                    候选人 AI 自动面试页（无需登录，token 鉴权）
/admin/users                          用户管理（Admin）
/admin/departments                    部门管理（Admin）
```

---

## 6. 核心功能设计

### 6.1 岗位管理
- HR 经理创建岗位，填写：职位名称、所属部门、岗位描述、任职要求、学历/经验要求
- 岗位状态：招募中 / 暂停 / 已关闭
- 岗位列表展示：职位名称、部门、发布时间、简历总数、面试中数量、状态标签

### 6.2 简历上传与解析
- 支持 PDF、Word（.docx）、图片（JPG/PNG）格式，单次可上传多份
- **PDF / Word**：服务端直接用 pdf-parse / mammoth 提取文本
- **图片（JPG/PNG）**：调用 Claude Vision API（`claude-sonnet-4-6`），将图片以 base64 传入，由 Claude 识别并返回简历文字内容（支持中英文混排、扫描件、手机拍照）
- 文本提取成功后自动触发 AI 评估（异步队列，状态显示"AI 评估中"）
- 文件保存至 `/uploads/jobs/[jobId]/[resumeId].[ext]`
- Resume 模型新增 `file_type` 枚举值：`PDF / DOCX / JPG / PNG`，以及 `ocr_processed(boolean)` 字段标记图片是否已完成 OCR
- 查看简历：点击"查看原始简历"在新标签页打开文件（`/api/resumes/[id]/file`）

### 6.3 AI 智能评估（Claude API）
调用 Claude claude-sonnet-4-6，输入：岗位要求全文 + 简历提取文本，输出结构化 JSON：

```json
{
  "match_score": 92,
  "summary": "综合评估文字...",
  "pros": ["优势1", "优势2"],
  "cons": ["待确认项1"],
  "interview_questions": [
    {
      "question": "题目",
      "answer": "参考答案",
      "category": "TECHNICAL",
      "is_resume_related": true,
      "related_resume_excerpt": "简历中对应的原文片段"
    }
  ]
}
```

面试题数量：技术题 6-10 题、管理/行为题 3-5 题，简历相关题占比约 60%。

### 6.4 简历列表与排序
- 默认按匹配度从高到低排序
- 支持按状态筛选（标签页形式）
- 每条简历卡片显示：候选人姓名、面试状态标签、技能摘要、匹配度百分比+进度条、跟进人
- 已淘汰候选人置底且降低透明度

### 6.5 简历详情
- 左侧：基本信息卡、AI 综合评估、优势列表（绿色）、待确认项（橙色）
- 右侧：面试题库，按类别分组（技术考察、团队管理、行为面试）
- `⭐ 简历相关` 标签标注与候选人简历经验直接挂钩的题目
- 每题展示参考答案（默认折叠，点击展开）
- 状态下拉菜单 + 跟进人分配下拉菜单（HR 经理可操作）
- 跟进备注区：时间线形式展示历史备注，支持新增

### 6.6 AI 自动面试（一面）

#### 流程
1. HR 在简历详情页点击"发起 AI 面试"，系统生成唯一面试 token（48 小时有效）
2. 飞书机器人向候选人发送面试邀请消息（含链接、注意事项）
3. 候选人访问 `/interview/[token]`，无需登录，验证 token 有效性后进入面试
4. AI 逐题提问，候选人在页面内回答（文字或语音录音）
5. 面试结束后 AI 自动生成评价报告，写入系统
6. 飞书机器人通知跟进人："候选人已完成 AI 面试，请查看报告"
7. HR/招聘专员在简历详情页查看完整 AI 面试报告，决定是否推进二面

#### 面试题生成
- 题目由简历初筛时 AI 已生成的面试题库中抽取，确保题目与候选人经历相关
- 共 8–12 题，分类：技术（60%）/ 行为（25%）/ 价值观（15%）
- 每题限时 3 分钟，倒计时显示，时间到自动提交当前内容进入下一题

#### 防作弊机制
- **每题限时**：3 分钟倒计时，时间耗尽自动跳题
- **切屏检测**：`visibilitychange` 事件监听，离开页面记录次数并警告；累计 3 次自动终止面试并标注"异常终止"
- **禁止粘贴**：文字输入框拦截 `paste` 事件，仅允许手动输入
- **题目不可回退**：提交后无法返回修改上一题
- **token 一次性**：面试完成或异常终止后 token 立即失效

#### AI 面试评价报告（Claude 生成）
```json
{
  "overall_score": 82,
  "recommendation": "PROCEED",
  "dimension_scores": {
    "technical": 88,
    "communication": 72,
    "learning": 80,
    "teamwork": 75
  },
  "question_evaluations": [
    {
      "question": "题目",
      "answer_summary": "候选人回答摘要",
      "score": 85,
      "comment": "回答思路清晰，但缺少具体数据支撑"
    }
  ],
  "strengths": ["..."],
  "weaknesses": ["..."],
  "anomalies": ["切屏 1 次（第3题期间）"]
}
```

#### 数据模型新增：AiInterview
```
id, resume_id, token, status(PENDING/IN_PROGRESS/COMPLETED/TERMINATED),
started_at, completed_at, tab_switch_count,
report(JSON), created_at
```

#### 飞书集成
- 使用飞书开放平台「自定义机器人」Webhook 发送消息（无需复杂 OAuth）
- 消息模板：卡片消息，含候选人姓名、岗位、面试链接、过期时间
- 环境变量：`FEISHU_WEBHOOK_URL`

### 6.7 面试状态流转
```
待筛选 → AI评估中 → 待面试 → AI一面中 → 二面中 → 人资面试/谈薪 → Offer中 → 已录用
                                                                            ↘ 已淘汰（任意阶段可淘汰）
```

---

## 7. 界面设计规范（iOS 风格）

- **主色调：** `#007AFF`（iOS Blue）
- **背景色：** `#F2F2F7`（iOS 系统背景）
- **卡片背景：** `#FFFFFF`，圆角 `12px`
- **字体：** `-apple-system, "SF Pro Display", sans-serif`
- **状态颜色：**
  - 绿色 `#34C759`：招募中、已录用、高匹配度（>80%）
  - 橙色 `#FF9500`：面试中、中匹配度（50-79%）
  - 红色 `#FF3B30`：已淘汰
  - 蓝色 `#007AFF`：待面试、Offer 中
  - 紫色 `#5856D6`：待处理

---

## 8. 部署方案

```yaml
# docker-compose.yml
services:
  app:          # Next.js 应用
  db:           # PostgreSQL 15
  # 文件存储映射本地目录 ./uploads:/app/uploads
```

环境变量：
```
DATABASE_URL=postgresql://...
ANTHROPIC_API_KEY=...
NEXTAUTH_SECRET=...
UPLOAD_DIR=/app/uploads
FEISHU_WEBHOOK_URL=...
```

---

## 9. 权限控制实现

- NextAuth Session 携带 `role` 字段
- API Routes 中间件统一校验角色
- 页面层使用 Server Components 检查 session，未授权重定向 `/login`
- 面试官访问简历详情前校验 `resume.interviewer_id === session.user.id`

---

## 10. 不在本期范围内

- 邮件/短信通知候选人
- 简历去重检测
- 数据导出（Excel/CSV）
- 移动端 App
- 第三方招聘平台对接（Boss直聘、猎聘等）
