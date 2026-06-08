import { create } from 'zustand';
import type { EarningsOverview, WithdrawalRecord } from '@/types';
import { mockEarningsOverview, mockWithdrawalRecords } from '@/data/mockData';

interface EarningsState {
  overview: EarningsOverview;
  withdrawals: WithdrawalRecord[];
  loadEarnings: () => void;
  requestWithdrawal: (amount: number) => boolean;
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

  loadEarnings: () => {
    const jitter = (base: number) => Math.round(base * (0.95 + Math.random() * 0.1) * 100) / 100;
    const overview: EarningsOverview = {
      totalEarnings: jitter(mockEarningsOverview.totalEarnings),
      withdrawable: jitter(mockEarningsOverview.withdrawable),
      frozen: jitter(mockEarningsOverview.frozen),
      monthlyTrend: mockEarningsOverview.monthlyTrend.map((m) => ({
        ...m,
        earnings: jitter(m.earnings),
      })),
      contentBreakdown: mockEarningsOverview.contentBreakdown.map((c) => ({
        ...c,
        revenue: jitter(c.revenue),
      })),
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
}));
