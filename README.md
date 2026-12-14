# go write

一个本地优先的中文写作桌面应用：小说与随笔分组管理、章节目录、角色设定、素材库、明暗主题与主题色，数据全部保存在本机。

> Electron + Vue 3 + Tailwind CSS v4，界面为纯 Tailwind 工具类实现。

![界面预览](docs/prew-light.png)

<details>
<summary>深色主题</summary>

![深色主题](docs/prew-dark.png)

</details>

## 功能

- **书架**：中长篇小说 / 随笔两组，封面式展示，支持折叠、搜索、右键删除
- **章节目录**：按卷分组，章节名带编号，可就地重命名、新建、跳转到最新章节
- **角色**：目录栏第二个页签，独立维护每部作品的人物
- **素材库**：跨作品共享的设定 / 场景 / 名句，可一键插入当前章节末尾
- **编辑**：contenteditable 正文，支持标题、加粗、斜体、下划线、引用、列表；实时统计本章与全书字数
- **导入**：解析 `.txt` / `.md` / `.json`，按「第X章」或 Markdown 标题自动分章
- **导出**：纯文本 / Markdown，走系统保存框
- **主题**：浅色 / 深色 / 跟随系统，另有 6 套主题色，切换后按钮、标签、选中态同步变化
- **持久化**：作品、章节、角色、素材写入 `localStorage`，重启不丢

## 开发流程

从需求调研到可安装包：四个阶段、十六个步骤，每个步骤标注所用技术。

```mermaid
%%{init: {'securityLevel':'loose','flowchart':{'htmlLabels':true,'curve':'basis','nodeSpacing':40,'rankSpacing':64}}}%%
flowchart LR
  R["go write<br/>本地写作应用"]:::root

  P1["阶段 01<br/>需求与调研"]:::phase
  P2["阶段 02<br/>界面设计与原型"]:::phase
  P3["阶段 03<br/>工程实现"]:::dev
  P4["阶段 04<br/>测试与交付"]:::ship

  R --> P1 & P2 & P3 & P4

  P1 --> A1["1 模型能力调研<br/>Web 检索"]:::step
  P1 --> A2["2 本地部署可行性<br/>PowerShell"]:::step
  P1 --> A3["3 微调方案评估<br/>技术选型"]:::step

  P2 --> B1["4 三区布局原型<br/>HTML/CSS · Headless Chrome"]:::step
  P2 --> B2["5 分组书架与封面<br/>vertical-rl"]:::step
  P2 --> B3["6 主题系统<br/>CSS 变量 · prefers-color-scheme"]:::step
  P2 --> B4["7 改用真实 Tailwind<br/>Tailwind v4"]:::step

  P3 --> C1["8 脚手架适配<br/>electron-vite · Vite 8"]:::step
  P3 --> C2["9 组件拆分<br/>Vue 3 setup"]:::step
  P3 --> C3["10 状态与持久化<br/>组合式 API · localStorage"]:::step
  P3 --> C4["11 交互补齐<br/>Teleport · 事件/插槽"]:::step
  P3 --> C5["12 文件与编辑<br/>contenteditable · execCommand"]:::step

  P4 --> D1["13 构建校验<br/>electron-vite build"]:::step
  P4 --> D2["14 自动化交互测试<br/>playwright-core"]:::step
  P4 --> D3["15 仓库整理<br/>Git · GitHub"]:::step
  P4 --> D4["16 打包与验证<br/>electron-builder 26 · NSIS"]:::step

  classDef root fill:#171717,stroke:#171717,color:#ffffff,font-weight:600
  classDef phase fill:#262626,stroke:#262626,color:#ffffff
  classDef dev fill:#4f46e5,stroke:#4f46e5,color:#ffffff
  classDef ship fill:#047857,stroke:#047857,color:#ffffff
  classDef step fill:#ffffff,stroke:#d4d4d4,color:#404040
```

## 技术栈

| | |
|---|---|
| 桌面 | Electron（主进程 / preload / 渲染进程分离） |
| 构建 | electron-vite + Vite |
| 界面 | Vue 3 `<script setup>` + Tailwind CSS v4（无组件库） |
| 状态 | 组合式函数（`useLibrary` / `useTheme` / `useAccent`） |
| 通信 | `contextBridge` 暴露白名单 API，`ipcMain.handle` 处理 |

## 开始

```bash
npm install
npm run dev      # 开发（主进程改动自动重启，渲染进程 HMR）
npm run build    # 构建到 out/
npm start        # 预览构建产物
npm run build:win   # 打 Windows 安装包
```

## 目录

```
src/
├── main/index.js          # 窗口、主题同步、文件对话框、文件读取
├── preload/index.js       # contextBridge：主题 / 窗口控制 / 文件读写
└── renderer/
    ├── index.html         # 首屏主题与主题色恢复（防闪白）
    └── src/
        ├── App.vue        # 布局骨架、菜单栏、弹窗与右键菜单编排
        ├── components/    # Sidebar / Bookshelf / BookCover / ChapterList /
        │                  # CharacterList / EditorPane / MaterialDialog / 各弹窗
        ├── composables/   # useLibrary（数据）/ useTheme / useAccent
        ├── utils/import.js # 章节解析器
        └── data/works.js
app.config.json            # 窗口尺寸与默认主题（改动后自动重启）
```

## 说明

- 数据目录：开发时在 `localStorage`；打包后位于 `%APPDATA%\go write`。
- 暂不支持解析 `.docx` / `.pdf` / `.epub`，导入时会明确提示。
- 仅面向个人本地写作，未接入账号与云同步。

## License

[MIT](LICENSE) © 2026 [zsy](mailto:526384196@qq.com)
