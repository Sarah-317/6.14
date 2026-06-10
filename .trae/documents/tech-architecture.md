## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        UI["React UI 组件层"]
        Store["Zustand 状态管理"]
        Router["React Router 路由"]
    end

    subgraph "业务逻辑层"
        WorkflowEngine["工作流引擎"]
        AgentOrchestrator["Agent调度器"]
        TaskQueue["任务队列"]
    end

    subgraph "Agent层"
        MA["市场调研Agent"]
        CA["创业顾问Agent"]
        PM["产品经理Agent"]
        DA["设计创意Agent"]
        CM["内容营销Agent"]
        UA["用户运营Agent"]
        CS["客服Agent"]
        AN["数据分析Agent"]
    end

    subgraph "数据层"
        LocalStorage["LocalStorage 持久化"]
        MockData["模拟数据服务"]
    end

    UI --> Store
    UI --> Router
    Store --> WorkflowEngine
    Store --> AgentOrchestrator
    WorkflowEngine --> TaskQueue
    AgentOrchestrator --> TaskQueue
    TaskQueue --> MA
    TaskQueue --> CA
    TaskQueue --> PM
    TaskQueue --> DA
    TaskQueue --> CM
    TaskQueue --> UA
    TaskQueue --> CS
    TaskQueue --> AN
    Store --> LocalStorage
    AgentOrchestrator --> MockData
```

## 2. 技术说明
- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 后端：无（MVP阶段使用前端模拟数据）
- 数据库：无（MVP阶段使用LocalStorage持久化）
- 状态管理：Zustand
- 路由：React Router DOM v6
- 图标：lucide-react
- 动画：CSS动画 + Framer Motion

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 工作台首页，项目概览和快速入口 |
| /project/:id | 创业项目详情页，工作流执行和Agent输出 |
| /agents | AI团队工作区，Agent管理和协同 |
| /reports | 报告中心，所有产出物汇总 |
| /workflow | 工作流管理，流程配置和监控 |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
    User ||--o{ Project : "拥有"
    Project ||--|| Workflow : "包含"
    Project ||--o{ Report : "产出"
    Workflow ||--o{ WorkflowNode : "包含"
    WorkflowNode }o--|| Agent : "关联"
    Agent ||--o{ AgentTask : "执行"
    AgentTask ||--o{ Report : "生成"

    User {
        string id PK
        string name
        string email
        string avatar
    }

    Project {
        string id PK
        string userId FK
        string name
        string goal
        string industry
        string status
        string createdAt
    }

    Workflow {
        string id PK
        string projectId FK
        string currentStep
        string status
    }

    WorkflowNode {
        string id PK
        string workflowId FK
        string agentId FK
        string name
        string status
        number order
        string input
        string output
    }

    Agent {
        string id PK
        string name
        string role
        string avatar
        string description
        string[] capabilities
    }

    AgentTask {
        string id PK
        string agentId FK
        string projectId FK
        string type
        string status
        string input
        string output
        string createdAt
        string completedAt
    }

    Report {
        string id PK
        string projectId FK
        string taskId FK
        string type
        string title
        string content
        string createdAt
    }
```

### 4.2 核心类型定义

```typescript
// Agent类型
type AgentType = 'market-research' | 'startup-advisor' | 'product-manager' | 'design-creative' | 'content-marketing' | 'user-operations' | 'customer-service' | 'data-analysis';

// 工作流节点状态
type NodeStatus = 'pending' | 'running' | 'completed' | 'failed' | 'skipped';

// 项目状态
type ProjectStatus = 'draft' | 'running' | 'paused' | 'completed';

// Agent任务状态
type TaskStatus = 'queued' | 'running' | 'completed' | 'failed';
```

## 5. Agent模拟策略

MVP阶段不接入真实LLM API，采用前端模拟策略：

1. **打字机效果**：Agent输出内容以打字机效果逐字展示
2. **思考链可视化**：展示Agent的"思考过程"（预设文本）
3. **延迟模拟**：每个Agent任务执行2-5秒，模拟真实处理时间
4. **预设报告模板**：根据创业目标关键词匹配预设报告内容
5. **工作流自动推进**：节点按顺序自动执行，支持手动跳转
