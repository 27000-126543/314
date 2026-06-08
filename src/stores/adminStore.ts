import { create } from 'zustand';
import type { AdminDashboard, ContentType } from '@/types';
import { mockAdminDashboard, mockContents, mockUsers } from '@/data/mockData';
import { useTransactionStore } from '@/stores/transactionStore';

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

    const allTransactions = useTransactionStore.getState().getAllTransactions();
    const revenueTransactions = allTransactions.filter(
      (t) => t.type === 'purchase' || t.type === 'subscription' || t.type === 'reward'
    );

    let filteredTx = revenueTransactions;
    if (filterType) {
      filteredTx = filteredTx.filter(
        (t) => t.contentType === filterType ||
          (t.type === 'subscription' && t.columnId !== null)
      );
    }

    const baseRevenue = mockAdminDashboard.totalRevenue;
    const baseTrendSum = mockAdminDashboard.revenueTrend.reduce((s, r) => s + r.revenue, 0);
    const liveDelta = filteredTx.reduce((s, t) => s + t.amount, 0);

    const approvedContents = mockContents.filter((c) => c.status === 'approved');
    const typeFiltered = filterType
      ? approvedContents.filter((c) => c.type === filterType)
      : approvedContents;

    const totalContent = typeFiltered.length;

    let contentByType = mockAdminDashboard.contentByType;
    if (filterType) {
      contentByType = contentByType.filter((c) => c.type === filterType);
    }

    const revenueTrendBase = mockAdminDashboard.revenueTrend;
    const filteredRevenueTrend = filterByPeriod(revenueTrendBase, filterPeriod);
    if (filteredRevenueTrend.length > 0) {
      const trendDelta = liveDelta - (baseRevenue - baseTrendSum);
      if (trendDelta > 0) {
        const lastEntry = filteredRevenueTrend[filteredRevenueTrend.length - 1];
        lastEntry.revenue += trendDelta;
      }
    }

    const filteredRetention = filterByPeriod(mockAdminDashboard.userRetention, filterPeriod);
    const filteredReviewEff = filterByPeriod(mockAdminDashboard.reviewEfficiency, filterPeriod);

    let avgReviewTime = mockAdminDashboard.avgReviewTime;
    if (filteredReviewEff.length > 0) {
      avgReviewTime = Math.round((filteredReviewEff.reduce((s, r) => s + r.avgTime, 0) / filteredReviewEff.length) * 10) / 10;
    }

    let totalRevenue = baseRevenue + liveDelta;
    if (filterType) {
      const typeContentRevenue = typeFiltered.reduce((s, c) => s + c.revenue, 0);
      const typeTxRevenue = filteredTx
        .filter((t) => t.contentType === filterType)
        .reduce((s, t) => s + t.amount, 0);
      totalRevenue = typeContentRevenue + typeTxRevenue;
    }

    const creatorActivity = mockAdminDashboard.creatorActivity
      .map((c) => {
        const creatorContents = filterType
          ? mockContents.filter((mc) => mc.authorId === c.creatorId && mc.type === filterType && mc.status === 'approved')
          : mockContents.filter((mc) => mc.authorId === c.creatorId && mc.status === 'approved');
        const creatorTxRevenue = filteredTx
          .filter((t) => t.creatorId === c.creatorId)
          .reduce((s, t) => s + t.amount, 0);
        return {
          ...c,
          contentCount: creatorContents.length,
          revenue: creatorContents.reduce((s, mc) => s + mc.revenue, 0) + creatorTxRevenue,
        };
      })
      .filter((c) => c.contentCount > 0);

    const dashboard: AdminDashboard = {
      totalContent,
      dailyActiveUsers: mockAdminDashboard.dailyActiveUsers,
      paymentConversionRate: mockAdminDashboard.paymentConversionRate,
      avgReviewTime,
      totalRevenue,
      contentByType,
      revenueTrend: filteredRevenueTrend,
      creatorActivity,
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

    const allTransactions = useTransactionStore.getState().getAllTransactions();
    const revenueTransactions = allTransactions.filter(
      (t) => t.type === 'purchase' || t.type === 'subscription' || t.type === 'reward'
    );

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
      transactionSummary: {
        totalTransactions: revenueTransactions.length,
        purchaseCount: revenueTransactions.filter((t) => t.type === 'purchase').length,
        subscriptionCount: revenueTransactions.filter((t) => t.type === 'subscription').length,
        rewardCount: revenueTransactions.filter((t) => t.type === 'reward').length,
        totalCreatorShare: revenueTransactions.reduce((s, t) => s + t.creatorShare, 0),
        totalPlatformShare: revenueTransactions.reduce((s, t) => s + t.platformShare, 0),
      },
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
