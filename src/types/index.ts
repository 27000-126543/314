export type UserRole = 'user' | 'creator' | 'reviewer' | 'admin';

export type ContentType = 'article' | 'video' | 'audio';

export type PaymentType = 'free' | 'paid' | 'column';

export type ContentStatus = 'pending' | 'approved' | 'rejected' | 'appealing';

export type WithdrawalStatus = 'pending' | 'approved' | 'completed' | 'rejected';

export type ReviewStatus = 'pending' | 'approved' | 'rejected' | 'appealing';

export type AppealStatus = 'pending' | 'approved' | 'rejected';

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  avatar: string;
  role: UserRole;
  bio: string;
  isCreator: boolean;
  creatorLevel: number;
  followers: number;
  following: number;
  createdAt: string;
}

export interface Content {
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
  status: ContentStatus;
  views: number;
  likes: number;
  comments: number;
  rewards: number;
  revenue: number;
  copyrightCertId: string | null;
  createdAt: string;
  publishedAt: string | null;
}

export interface ContentUploadPayload {
  type: ContentType;
  title: string;
  body: string;
  coverImage: string;
  tags: string[];
  paymentType: PaymentType;
  price?: number;
  columnId?: string;
}

export interface Column {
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

export interface Comment {
  id: string;
  contentId: string;
  userId: string;
  username: string;
  userAvatar: string;
  body: string;
  createdAt: string;
}

export type TransactionType = 'purchase' | 'subscription' | 'reward' | 'withdraw_freeze' | 'withdraw_complete';

export type TransactionStatus = 'completed' | 'frozen' | 'settled';

export interface Transaction {
  id: string;
  type: TransactionType;
  userId: string;
  creatorId: string;
  contentId: string | null;
  columnId: string | null;
  contentType: ContentType | null;
  sourceTitle: string;
  amount: number;
  creatorShare: number;
  platformShare: number;
  status: TransactionStatus;
  createdAt: string;
}

export interface Purchase {
  id: string;
  userId: string;
  contentId: string;
  amount: number;
  type: 'paid' | 'column';
  createdAt: string;
}

export interface Reward {
  id: string;
  userId: string;
  contentId: string;
  amount: number;
  createdAt: string;
}

export interface CopyrightCert {
  id: string;
  contentId: string;
  contentHash: string;
  certNumber: string;
  issuedAt: string;
}

export interface EarningsOverview {
  totalEarnings: number;
  withdrawable: number;
  frozen: number;
  monthlyTrend: { month: string; earnings: number }[];
  contentBreakdown: { type: string; count: number; revenue: number }[];
}

export interface WithdrawalRecord {
  id: string;
  amount: number;
  status: WithdrawalStatus;
  createdAt: string;
  completedAt: string | null;
}

export interface ReviewItem {
  id: string;
  contentId: string;
  content: Content;
  status: ReviewStatus;
  reviewerId: string | null;
  reviewNote: string;
  violationType: string | null;
  reviewedAt: string | null;
}

export interface AppealItem {
  id: string;
  contentId: string;
  creatorId: string;
  reason: string;
  status: AppealStatus;
  reviewedAt: string | null;
  reviewNote: string | null;
}

export interface AdminDashboard {
  totalContent: number;
  dailyActiveUsers: number;
  paymentConversionRate: number;
  avgReviewTime: number;
  totalRevenue: number;
  contentByType: { type: string; count: number; revenue: number }[];
  revenueTrend: { date: string; revenue: number }[];
  creatorActivity: { creatorId: string; creatorName: string; contentCount: number; revenue: number }[];
  userRetention: { date: string; rate: number }[];
  reviewEfficiency: { date: string; avgTime: number; count: number }[];
  hotPredictions: { category: string; score: number; trend: 'up' | 'down' | 'stable' }[];
}
