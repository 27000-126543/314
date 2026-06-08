import { create } from 'zustand';
import type { AdminDashboard, ContentType } from '@/types';
import { mockAdminDashboard } from '@/data/mockData';

type FilterPeriod = '7d' | '30d' | '90d' | '1y';

interface AdminState {
  dashboard: AdminDashboard | null;
  filterType: ContentType | null;
  filterPeriod: FilterPeriod;
  loadDashboard: () => void;
  setFilterType: (type: ContentType | null) => void;
  setFilterPeriod: (period: FilterPeriod) => void;
  exportReport: () => void;
}

export const useAdminStore = create<AdminState>()((set, get) => ({
  dashboard: null,
  filterType: null,
  filterPeriod: '30d',

  loadDashboard: () => {
    const jitter = (base: number) => Math.round(base * (0.95 + Math.random() * 0.1) * 100) / 100;
    const { filterType } = get();
    let contentByType = mockAdminDashboard.contentByType;
    if (filterType) {
      contentByType = contentByType.filter((c) => c.type === filterType);
    }
    const dashboard: AdminDashboard = {
      totalContent: Math.round(jitter(mockAdminDashboard.totalContent)),
      dailyActiveUsers: Math.round(jitter(mockAdminDashboard.dailyActiveUsers)),
      paymentConversionRate: jitter(mockAdminDashboard.paymentConversionRate),
      avgReviewTime: jitter(mockAdminDashboard.avgReviewTime),
      totalRevenue: jitter(mockAdminDashboard.totalRevenue),
      contentByType: contentByType.map((c) => ({
        ...c,
        count: Math.round(jitter(c.count)),
        revenue: jitter(c.revenue),
      })),
      revenueTrend: mockAdminDashboard.revenueTrend.map((r) => ({
        ...r,
        revenue: jitter(r.revenue),
      })),
      creatorActivity: mockAdminDashboard.creatorActivity.map((c) => ({
        ...c,
        contentCount: Math.round(jitter(c.contentCount)),
        revenue: jitter(c.revenue),
      })),
      userRetention: mockAdminDashboard.userRetention,
      reviewEfficiency: mockAdminDashboard.reviewEfficiency.map((r) => ({
        ...r,
        avgTime: jitter(r.avgTime),
        count: Math.round(jitter(r.count)),
      })),
      hotPredictions: mockAdminDashboard.hotPredictions,
    };
    set({ dashboard });
  },

  setFilterType: (type: ContentType | null) => {
    set({ filterType: type });
  },

  setFilterPeriod: (period: FilterPeriod) => {
    set({ filterPeriod: period });
  },

  exportReport: () => {
    const { dashboard } = get();
    if (!dashboard) return;
    const reportData = {
      totalContent: dashboard.totalContent,
      dailyActiveUsers: dashboard.dailyActiveUsers,
      paymentConversionRate: dashboard.paymentConversionRate,
      avgReviewTime: dashboard.avgReviewTime,
      totalRevenue: dashboard.totalRevenue,
      contentByType: dashboard.contentByType,
      revenueTrend: dashboard.revenueTrend,
      creatorActivity: dashboard.creatorActivity,
      userRetention: dashboard.userRetention,
      reviewEfficiency: dashboard.reviewEfficiency,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
}));
