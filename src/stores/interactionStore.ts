import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Purchase, Reward } from '@/types';
import { mockPurchases, mockRewards, mockContents, mockEarningsOverview, mockAdminDashboard, mockColumns } from '@/data/mockData';

const CREATOR_SHARE = 0.7;

interface InteractionState {
  purchasedContentIds: string[];
  purchasedColumnIds: string[];
  userPurchases: Purchase[];
  purchaseContent: (contentId: string, price: number, userId: string) => void;
  purchaseColumn: (columnId: string, price: number, userId: string) => void;
  hasPurchased: (contentId: string, columnId: string | null) => boolean;
  rewardContent: (contentId: string, amount: number, userId: string) => boolean;
  getUserPurchases: (userId: string) => Purchase[];
  loadPurchases: () => void;
}

export const useInteractionStore = create<InteractionState>()(
  persist(
    (set, get) => ({
      purchasedContentIds: [],
      purchasedColumnIds: [],
      userPurchases: [],

      purchaseContent: (contentId: string, price: number, userId: string) => {
        const { purchasedContentIds } = get();
        if (purchasedContentIds.includes(contentId)) return;

        const purchase: Purchase = {
          id: `p${Date.now()}`,
          userId,
          contentId,
          amount: price,
          type: 'paid',
          createdAt: new Date().toISOString(),
        };
        mockPurchases.push(purchase);

        const creatorRevenue = Math.round(price * CREATOR_SHARE * 100) / 100;
        const content = mockContents.find((c) => c.id === contentId);
        if (content) {
          content.revenue += creatorRevenue;
        }
        mockEarningsOverview.totalEarnings += creatorRevenue;
        mockEarningsOverview.withdrawable += creatorRevenue;
        mockAdminDashboard.totalRevenue += price;

        set((state) => ({
          purchasedContentIds: [...state.purchasedContentIds, contentId],
          userPurchases: [...state.userPurchases, purchase],
        }));
      },

      purchaseColumn: (columnId: string, price: number, userId: string) => {
        const { purchasedColumnIds } = get();
        if (purchasedColumnIds.includes(columnId)) return;

        const purchase: Purchase = {
          id: `p${Date.now()}`,
          userId,
          contentId: columnId,
          amount: price,
          type: 'column',
          createdAt: new Date().toISOString(),
        };
        mockPurchases.push(purchase);

        const column = mockColumns.find((c) => c.id === columnId);
        if (column) {
          const creatorRevenue = Math.round(price * CREATOR_SHARE * 100) / 100;
          column.subscriberCount += 1;
          const creatorId = column.creatorId;
          const creatorContents = mockContents.filter((c) => c.authorId === creatorId && c.columnId === columnId);
          const perContent = creatorContents.length > 0 ? creatorRevenue / creatorContents.length : 0;
          creatorContents.forEach((c) => {
            c.revenue += Math.round(perContent * 100) / 100;
          });
          mockEarningsOverview.totalEarnings += creatorRevenue;
          mockEarningsOverview.withdrawable += creatorRevenue;
          mockAdminDashboard.totalRevenue += price;
        }

        set((state) => ({
          purchasedColumnIds: [...state.purchasedColumnIds, columnId],
          userPurchases: [...state.userPurchases, purchase],
        }));
      },

      hasPurchased: (contentId: string, columnId: string | null) => {
        const { purchasedContentIds, purchasedColumnIds } = get();
        if (purchasedContentIds.includes(contentId)) return true;
        if (columnId && purchasedColumnIds.includes(columnId)) return true;
        return false;
      },

      rewardContent: (contentId: string, amount: number, userId: string) => {
        if (!amount || amount <= 0 || isNaN(amount)) return false;

        const reward: Reward = {
          id: `r${Date.now()}`,
          userId,
          contentId,
          amount,
          createdAt: new Date().toISOString(),
        };
        mockRewards.push(reward);

        const content = mockContents.find((c) => c.id === contentId);
        if (content) {
          content.rewards += 1;
          const creatorRevenue = Math.round(amount * CREATOR_SHARE * 100) / 100;
          content.revenue += creatorRevenue;
          mockEarningsOverview.totalEarnings += creatorRevenue;
          mockEarningsOverview.withdrawable += creatorRevenue;
        }

        return true;
      },

      getUserPurchases: (userId: string) => {
        return mockPurchases.filter((p) => p.userId === userId);
      },

      loadPurchases: () => {
        set({ userPurchases: [...mockPurchases] });
      },
    }),
    {
      name: 'interaction-storage',
      partialize: (state) => ({
        purchasedContentIds: state.purchasedContentIds,
        purchasedColumnIds: state.purchasedColumnIds,
      }),
    }
  )
);
