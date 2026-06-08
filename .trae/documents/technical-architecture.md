## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 18 SPA"]
        B["路由管理 (React Router)"]
        C["状态管理 (Zustand)"]
        D["UI组件库"]
    end
    subgraph "数据层"
        E["Mock数据服务"]
        F["本地状态持久化"]
    end
    A --> B
    A --> C
    A --> D
    C --> F
    B --> E
```

本项目采用纯前端SPA架构，所有数据通过Mock服务模拟，无需后端服务。核心分层如下：

- **视图层**：React组件 + TailwindCSS样式，负责页面渲染与用户交互
- **状态层**：Zustand管理全局状态（用户信息、内容数据、收益数据等），支持持久化存储
- **数据层**：Mock数据服务模拟API响应，生成真实感的测试数据
- **工具层**：图表渲染（Recharts）、富文本编辑、日期处理、数据导出

## 2. 技术说明

- **前端框架**：React@18 + TypeScript
- **样式方案**：TailwindCSS@3 + CSS Variables（主题色）
- **构建工具**：Vite
- **路由**：React Router v6
- **状态管理**：Zustand（轻量级，支持持久化中间件）
- **图表库**：Recharts（React原生图表库）
- **图标库**：Lucide React
- **字体**：Google Fonts（Playfair Display、DM Mono）+ Noto Sans SC
- **动画**：Framer Motion
- **数据导出**：jsPDF（PDF导出）+ Papa Parse（CSV导出）
- **后端**：无（纯前端Mock数据）
- **数据库**：无（使用Zustand持久化 + localStorage）

## 3. 路由定义

| 路由 | 用途 | 权限 |
|------|------|------|
| `/` | 首页，推荐信息流 | 公开 |
| `/content/:id` | 内容详情页 | 公开（付费内容需登录） |
| `/search` | 搜索结果页 | 公开 |
| `/login` | 登录页 | 未登录 |
| `/register` | 注册页 | 未登录 |
| `/creator` | 创作中心首页 | 创作者 |
| `/creator/upload` | 内容上传编辑 | 创作者 |
| `/creator/columns` | 专栏管理 | 创作者 |
| `/creator/analytics` | 数据面板 | 创作者 |
| `/creator/copyright` | 版权存证 | 创作者 |
| `/earnings` | 收益中心 | 创作者 |
| `/earnings/withdraw` | 提现管理 | 创作者 |
| `/review` | 审核中心 | 审核员/管理员 |
| `/review/:id` | 审核详情 | 审核员/管理员 |
| `/review/appeal/:id` | 申诉复议 | 审核员/管理员 |
| `/admin` | 管理看板 | 管理员 |
| `/admin/reports` | 报表管理 | 管理员 |
| `/profile` | 个人中心 | 登录用户 |
| `/profile/history` | 浏览历史 | 登录用户 |
| `/profile/purchases` | 购买记录 | 登录用户 |

## 4. API定义（Mock）

### 4.1 用户相关

```typescript
interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  avatar: string;
  role: 'user' | 'creator' | 'reviewer' | 'admin';
  bio: string;
  isCreator: boolean;
  creatorLevel: number;
  followers: number;
  following: number;
  createdAt: string;
}

interface AuthResponse {
  token: string;
  user: User;
}
```

### 4.2 内容相关

```typescript
type ContentType = 'article' | 'video' | 'audio';
type PaymentType = 'free' | 'paid' | 'column';

interface Content {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  type: ContentType;
  title: string;
  summary: string;
  body: string;
  coverImage: string;
  tags: string[];
  paymentType: PaymentType;
  price: number;
  columnId: string | null;
  status: 'pending' | 'approved' | 'rejected' | 'appealing';
  views: number;
  likes: number;
  comments: number;
  rewards: number;
  revenue: number;
  copyrightCertId: string | null;
  createdAt: string;
  publishedAt: string | null;
}

interface ContentUploadPayload {
  type: ContentType;
  title: string;
  body: string;
  coverImage: string;
  tags: string[];
  paymentType: PaymentType;
  price?: number;
  columnId?: string;
}
```

### 4.3 专栏相关

```typescript
interface Column {
  id: string;
  creatorId: string;
  title: string;
  description: string;
  coverImage: string;
  price: number;
  contentCount: number;
  subscriberCount: number;
  contents: string[];
  createdAt: string;
}
```

### 4.4 收益相关

```typescript
interface EarningsOverview {
  totalEarnings: number;
  withdrawable: number;
  frozen: number;
  monthlyTrend: { month: string; amount: number }[];
  contentBreakdown: { contentId: string; title: string; revenue: number }[];
}

interface WithdrawalRecord {
  id: string;
  amount: number;
  status: 'pending' | 'approved' | 'completed' | 'rejected';
  createdAt: string;
  completedAt: string | null;
}
```

### 4.5 审核相关

```typescript
interface ReviewItem {
  id: string;
  contentId: string;
  content: Content;
  status: 'pending' | 'approved' | 'rejected';
  reviewerId: string | null;
  reviewNote: string;
  violationType: string | null;
  reviewedAt: string | null;
}

interface AppealItem {
  id: string;
  contentId: string;
  creatorId: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewedAt: string | null;
  reviewNote: string | null;
}
```

### 4.6 管理看板相关

```typescript
interface AdminDashboard {
  totalContent: number;
  dailyActiveUsers: number;
  paymentConversionRate: number;
  avgReviewTime: number;
  totalRevenue: number;
  contentByType: { type: string; count: number; revenue: number }[];
  revenueTrend: { date: string; revenue: number }[];
  creatorActivity: { date: string; activeCreators: number }[];
  userRetention: { period: string; rate: number }[];
  reviewEfficiency: { date: string; avgHours: number }[];
  hotPredictions: { category: string; score: number; suggestion: string }[];
}
```

## 5. 服务端架构

本项目为纯前端应用，不包含后端服务。所有数据交互通过Mock服务模拟。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    "User" ||--o{ "Content" : "creates"
    "User" ||--o{ "Comment" : "writes"
    "User" ||--o{ "Like" : "gives"
    "User" ||--o{ "Reward" : "sends"
    "User" ||--o{ "Purchase" : "makes"
    "User" ||--o{ "Withdrawal" : "requests"
    "Content" ||--o{ "Comment" : "has"
    "Content" ||--o{ "Like" : "receives"
    "Content" ||--o{ "Reward" : "receives"
    "Content" ||--o{ "Purchase" : "has"
    "Content" }o--o| "Column" : "belongs_to"
    "Column" ||--o{ "Subscription" : "has"
    "Content" ||--o| "ReviewItem" : "reviewed_as"
    "ReviewItem" ||--o| "AppealItem" : "appealed_as"
    "Content" ||--o| "CopyrightCert" : "certified_with"

    "User" {
        string id PK
        string username
        string email
        string phone
        string avatar
        enum role
        string bio
        boolean isCreator
        number followers
        number following
    }

    "Content" {
        string id PK
        string authorId FK
        enum type
        string title
        string body
        string coverImage
        array tags
        enum paymentType
        number price
        string columnId FK
        enum status
        number views
        number likes
        number comments
        number revenue
        string copyrightCertId
    }

    "Column" {
        string id PK
        string creatorId FK
        string title
        string description
        number price
        number contentCount
        number subscriberCount
    }

    "Purchase" {
        string id PK
        string userId FK
        string contentId FK
        number amount
        enum type
        string createdAt
    }

    "Reward" {
        string id PK
        string userId FK
        string contentId FK
        number amount
        string createdAt
    }

    "ReviewItem" {
        string id PK
        string contentId FK
        enum status
        string reviewerId FK
        string reviewNote
        string violationType
    }

    "CopyrightCert" {
        string id PK
        string contentId FK
        string contentHash
        string certNumber
        string issuedAt
    }
```

### 6.2 数据定义

所有数据存储在Zustand状态管理中，使用localStorage持久化。Mock数据在应用初始化时生成，包含：

- 50+条模拟内容（图文/视频/音频混合）
- 20+位模拟用户（含创作者）
- 完整的收益、审核、版权存证数据
- 管理看板所需的聚合统计数据
