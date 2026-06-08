import { create } from 'zustand';
import type { EarningsOverview, WithdrawalRecord } from '@/types';
import { mockEarningsOverview, mockWithdrawalRecords } from '@/data/mockData';

interface EarningsState {
  overview: EarningsOverview;
  withdrawals: WithdrawalRecord[];
  loadEarnings: () => void;
  requestWithdrawal: (amount: number) => boolean;
  loadWithdrawals: () => void;
  addRevenue: (amount: number) => void;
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

  loadEarnings: () => {
    const overview: EarningsOverview = {
      totalEarnings: mockEarningsOverview.totalEarnings,
      withdrawable: mockEarningsOverview.withdrawable,
      frozen: mockEarningsOverview.frozen,
      monthlyTrend: mockEarningsOverview.monthlyTrend.map((m) => ({ ...m })),
      contentBreakdown: mockEarningsOverview.contentBreakdown.map((c) => ({ ...c })),
    };
    set({ overview });
  },

  requestWithdrawal: (amount: number) => {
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
    set((state) => ({
      withdrawals: [...state.withdrawals, record],
      overview: {
        ...state.overview,
        withdrawable: state.overview.withdrawable - amount,
        frozen: state.overview.frozen + amount,
      },
    }));
    return true;
  },

  loadWithdrawals: () => {
    set({ withdrawals: [...mockWithdrawalRecords] });
  },

  addRevenue: (amount: number) => {
    mockEarningsOverview.totalEarnings += amount;
    mockEarningsOverview.withdrawable += amount;
    set((state) => ({
      overview: {
        ...state.overview,
        totalEarnings: state.overview.totalEarnings + amount,
        withdrawable: state.overview.withdrawable + amount,
      },
    }));
  },
}));
