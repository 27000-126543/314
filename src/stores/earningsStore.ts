import { create } from 'zustand';
import type { EarningsOverview, WithdrawalRecord } from '@/types';
import { mockEarningsOverview, mockWithdrawalRecords } from '@/data/mockData';
import { useTransactionStore } from '@/stores/transactionStore';

interface EarningsState {
  overview: EarningsOverview;
  withdrawals: WithdrawalRecord[];
  loadEarnings: (creatorId?: string) => void;
  requestWithdrawal: (amount: number, creatorId?: string) => boolean;
  loadWithdrawals: () => void;
}

export const useEarningsStore = create<EarningsState>()((set, get) => ({
  overview: {
    totalEarnings: 0,
    withdrawable: 0,
    frozen: 0,
    monthlyTrend: [],
    contentBreakdown: [],
  },
  withdrawals: [],

  loadEarnings: (creatorId?: string) => {
    const baseEarnings = mockEarningsOverview.totalEarnings;
    const baseWithdrawable = mockEarningsOverview.withdrawable;
    const baseFrozen = mockEarningsOverview.frozen;

    const txStore = useTransactionStore.getState();
    const allTx = txStore.getAllTransactions();

    let creatorTx = allTx;
    if (creatorId) {
      creatorTx = allTx.filter((t) => t.creatorId === creatorId);
    }

    const revenueTx = creatorTx.filter(
      (t) => t.type === 'purchase' || t.type === 'subscription' || t.type === 'reward'
    );
    const withdrawFreezeTx = creatorTx.filter((t) => t.type === 'withdraw_freeze');
    const withdrawCompleteTx = creatorTx.filter((t) => t.type === 'withdraw_complete');

    const liveCreatorShare = revenueTx.reduce((s, t) => s + t.creatorShare, 0);
    const liveWithdrawFreeze = withdrawFreezeTx.reduce((s, t) => s + t.amount, 0);
    const liveWithdrawComplete = withdrawCompleteTx.reduce((s, t) => s + t.amount, 0);

    const totalEarnings = baseEarnings + liveCreatorShare;
    const frozen = baseFrozen + liveWithdrawFreeze - liveWithdrawComplete;
    const withdrawable = baseWithdrawable + liveCreatorShare - liveWithdrawFreeze + liveWithdrawComplete;

    const contentBreakdown = mockEarningsOverview.contentBreakdown.map((c) => ({ ...c }));

    if (creatorId) {
      const typeRevenueMap: Record<string, number> = {};
      const typeCountMap: Record<string, number> = {};
      revenueTx.forEach((t) => {
        if (t.contentType) {
          typeRevenueMap[t.contentType] = (typeRevenueMap[t.contentType] || 0) + t.creatorShare;
          typeCountMap[t.contentType] = (typeCountMap[t.contentType] || 0) + 1;
        }
      });
      contentBreakdown.forEach((item) => {
        item.revenue += typeRevenueMap[item.type] || 0;
        item.count += typeCountMap[item.type] || 0;
      });
    }

    const monthlyTrend = mockEarningsOverview.monthlyTrend.map((m) => ({ ...m }));
    if (creatorId && revenueTx.length > 0) {
      const lastMonth = monthlyTrend[monthlyTrend.length - 1];
      if (lastMonth) {
        const currentMonth = new Date().toISOString().slice(0, 7);
        if (lastMonth.month === currentMonth || lastMonth.month < currentMonth) {
          lastMonth.earnings += liveCreatorShare;
        }
      }
    }

    const overview: EarningsOverview = {
      totalEarnings,
      withdrawable: Math.max(0, withdrawable),
      frozen: Math.max(0, frozen),
      monthlyTrend,
      contentBreakdown,
    };
    set({ overview });
  },

  requestWithdrawal: (amount: number, creatorId?: string) => {
    const { overview } = get();
    if (amount < 100 || amount > overview.withdrawable) {
      return false;
    }
    const record: WithdrawalRecord = {
      id: `w${Date.now()}`,
      amount,
      status: 'pending',
      createdAt: new Date().toISOString(),
      completedAt: null,
    };
    mockWithdrawalRecords.push(record);

    if (creatorId) {
      const txStore = useTransactionStore.getState();
      txStore.addTransaction({
        type: 'withdraw_freeze',
        userId: creatorId,
        creatorId,
        contentId: null,
        columnId: null,
        contentType: null,
        sourceTitle: '提现冻结',
        amount,
        creatorShare: 0,
        platformShare: 0,
        status: 'frozen',
        createdAt: new Date().toISOString(),
      });
    }

    set((state) => ({
      withdrawals: [...state.withdrawals, record],
      overview: {
        ...state.overview,
        withdrawable: Math.max(0, state.overview.withdrawable - amount),
        frozen: state.overview.frozen + amount,
      },
    }));
    return true;
  },

  loadWithdrawals: () => {
    set({ withdrawals: [...mockWithdrawalRecords] });
  },
}));
