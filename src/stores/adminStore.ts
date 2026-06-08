import { create } from 'zustand';
import type { AdminDashboard, ContentType } from '@/types';
import { mockAdminDashboard, mockContents } from '@/data/mockData';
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

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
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

    let filteredRevenueTx = revenueTransactions;
    if (filterType) {
      filteredRevenueTx = revenueTransactions.filter((t) => t.contentType === filterType);
    }

    const liveTotal = filteredRevenueTx.reduce((s, t) => s + t.amount, 0);
    const liveCreatorShare = filteredRevenueTx.reduce((s, t) => s + t.creatorShare, 0);
    const livePlatformShare = filteredRevenueTx.reduce((s, t) => s + t.platformShare, 0);

    const approvedContents = mockContents.filter((c) => c.status === 'approved');
    const typeFiltered = filterType
      ? approvedContents.filter((c) => c.type === filterType)
      : approvedContents;

    const totalContent = typeFiltered.length;

    let contentByType = deepClone(mockAdminDashboard.contentByType);
    if (filterType) {
      contentByType = contentByType.filter((c) => c.type === filterType);
    }

    const revenueTrendBase = deepClone(mockAdminDashboard.revenueTrend);
    const filteredRevenueTrend = filterByPeriod(revenueTrendBase, filterPeriod);
    if (filteredRevenueTrend.length > 0 && liveTotal > 0) {
      const lastEntry = filteredRevenueTrend[filteredRevenueTrend.length - 1];
      lastEntry.revenue += liveTotal;
    }

    const filteredRetention = filterByPeriod(deepClone(mockAdminDashboard.userRetention), filterPeriod);
    const filteredReviewEff = filterByPeriod(deepClone(mockAdminDashboard.reviewEfficiency), filterPeriod);

    let avgReviewTime = mockAdminDashboard.avgReviewTime;
    if (filteredReviewEff.length > 0) {
      avgReviewTime = Math.round((filteredReviewEff.reduce((s, r) => s + r.avgTime, 0) / filteredReviewEff.length) * 10) / 10;
    }

    let totalRevenue = mockAdminDashboard.totalRevenue + liveTotal;
    if (filterType) {
      const typeContentRevenue = typeFiltered.reduce((s, c) => s + c.revenue, 0);
      totalRevenue = typeContentRevenue + liveTotal;
    }

    const creatorActivity = deepClone(mockAdminDashboard.creatorActivity)
      .map((c) => {
        const creatorContents = filterType
          ? mockContents.filter((mc) => mc.authorId === c.creatorId && mc.type === filterType && mc.status === 'approved')
          : mockContents.filter((mc) => mc.authorId === c.creatorId && mc.status === 'approved');
        const creatorTxRevenue = filteredRevenueTx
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
    let filteredTx = allTransactions.filter(
      (t) => t.type === 'purchase' || t.type === 'subscription' || t.type === 'reward'
    );
    if (filterType) {
      filteredTx = filteredTx.filter((t) => t.contentType === filterType);
    }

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
        totalTransactions: filteredTx.length,
        purchaseCount: filteredTx.filter((t) => t.type === 'purchase').length,
        subscriptionCount: filteredTx.filter((t) => t.type === 'subscription').length,
        rewardCount: filteredTx.filter((t) => t.type === 'reward').length,
        totalCreatorShare: filteredTx.reduce((s, t) => s + t.creatorShare, 0),
        totalPlatformShare: filteredTx.reduce((s, t) => s + t.platformShare, 0),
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
