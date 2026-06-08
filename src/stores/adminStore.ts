import { create } from 'zustand';
import type { AdminDashboard, ContentType } from '@/types';
import { mockAdminDashboard, mockContents } from '@/data/mockData';

type FilterPeriod = '7d' | '30d' | '90d' | '1y';

function getDaysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

function filterByPeriod<T extends { date: string }>(data: T[], period: FilterPeriod): T[] {
  const daysMap: Record<FilterPeriod, number> = { '7d': 7, '30d': 30, '90d': 90, '1y': 365 };
  const cutoff = getDaysAgo(daysMap[period]);
  return data.filter((item) => new Date(item.date) >= cutoff);
}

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
    const { filterType, filterPeriod } = get();

    let contentByType = mockAdminDashboard.contentByType;
    if (filterType) {
      contentByType = contentByType.filter((c) => c.type === filterType);
    }

    const filteredRevenueTrend = filterByPeriod(mockAdminDashboard.revenueTrend, filterPeriod);
    const filteredRetention = filterByPeriod(mockAdminDashboard.userRetention, filterPeriod);
    const filteredReviewEff = filterByPeriod(mockAdminDashboard.reviewEfficiency, filterPeriod);

    const totalRevenueFromTrend = filteredRevenueTrend.reduce((s, r) => s + r.revenue, 0);

    let totalContent = mockContents.filter((c) => c.status === 'approved').length;
    if (filterType) {
      totalContent = mockContents.filter((c) => c.status === 'approved' && c.type === filterType).length;
    }

    let avgReviewTime = mockAdminDashboard.avgReviewTime;
    if (filteredReviewEff.length > 0) {
      avgReviewTime = Math.round((filteredReviewEff.reduce((s, r) => s + r.avgTime, 0) / filteredReviewEff.length) * 10) / 10;
    }

    const dashboard: AdminDashboard = {
      totalContent,
      dailyActiveUsers: mockAdminDashboard.dailyActiveUsers,
      paymentConversionRate: mockAdminDashboard.paymentConversionRate,
      avgReviewTime,
      totalRevenue: totalRevenueFromTrend,
      contentByType,
      revenueTrend: filteredRevenueTrend,
      creatorActivity: filterType
        ? mockAdminDashboard.creatorActivity.map((c) => ({ ...c }))
        : mockAdminDashboard.creatorActivity,
      userRetention: filteredRetention,
      reviewEfficiency: filteredReviewEff,
      hotPredictions: mockAdminDashboard.hotPredictions,
    };
    set({ dashboard });
  },

  setFilterType: (type: ContentType | null) => {
    set({ filterType: type });
    get().loadDashboard();
  },

  setFilterPeriod: (period: FilterPeriod) => {
    set({ filterPeriod: period });
    get().loadDashboard();
  },

  exportReport: () => {
    const { dashboard, filterType, filterPeriod } = get();
    if (!dashboard) return;
    const periodLabels: Record<FilterPeriod, string> = { '7d': '近7天', '30d': '近30天', '90d': '近90天', '1y': '近1年' };
    const reportData = {
      filterInfo: {
        contentType: filterType ?? '全部',
        timePeriod: periodLabels[filterPeriod],
      },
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
      hotPredictions: dashboard.hotPredictions,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin-report-${filterType ?? 'all'}-${filterPeriod}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },
}));
