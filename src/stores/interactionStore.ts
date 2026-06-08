import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Purchase } from '@/types';
import { mockContents, mockEarningsOverview, mockAdminDashboard, mockColumns } from '@/data/mockData';
import { useTransactionStore } from '@/stores/transactionStore';

const CREATOR_SHARE = 0.7;
const PLATFORM_SHARE = 0.3;

interface UserPurchaseData {
  purchasedContentIds: string[];
  purchasedColumnIds: string[];
  purchases: Purchase[];
  rewardCounts: Record<string, number>;
}

interface InteractionState {
  allUserData: Record<string, UserPurchaseData>;
  currentUserId: string | null;
  setCurrentUser: (userId: string | null) => void;
  purchaseContent: (contentId: string, price: number, userId: string) => void;
  purchaseColumn: (columnId: string, price: number, userId: string) => void;
  hasPurchased: (contentId: string, columnId: string | null) => boolean;
  rewardContent: (contentId: string, amount: number, userId: string) => boolean;
  getUserPurchases: (userId: string) => Purchase[];
  getRewardCount: (contentId: string) => number;
}

function getUserData(state: InteractionState, userId: string): UserPurchaseData {
  return state.allUserData[userId] || { purchasedContentIds: [], purchasedColumnIds: [], purchases: [], rewardCounts: {} };
}

export const useInteractionStore = create<InteractionState>()(
  persist(
    (set, get) => ({
      allUserData: {},
      currentUserId: null,

      setCurrentUser: (userId: string | null) => {
        set({ currentUserId: userId });
      },

      purchaseContent: (contentId: string, price: number, userId: string) => {
        const userData = getUserData(get(), userId);
        if (userData.purchasedContentIds.includes(contentId)) return;

        const content = mockContents.find((c) => c.id === contentId);
        if (!content) return;

        const txStore = useTransactionStore.getState();
        if (txStore.hasTransaction('purchase', userId, contentId, null)) return;

        const purchase: Purchase = {
          id: `p${Date.now()}`,
          userId,
          contentId,
          amount: price,
          type: 'paid',
          createdAt: new Date().toISOString(),
        };

        const creatorRevenue = Math.round(price * CREATOR_SHARE * 100) / 100;
        const platformRevenue = Math.round(price * PLATFORM_SHARE * 100) / 100;

        content.revenue += creatorRevenue;
        mockEarningsOverview.totalEarnings += creatorRevenue;
        mockEarningsOverview.withdrawable += creatorRevenue;
        mockAdminDashboard.totalRevenue += price;

        txStore.addTransaction({
          type: 'purchase',
          userId,
          creatorId: content.authorId,
          contentId,
          columnId: content.columnId,
          contentType: content.type,
          sourceTitle: content.title,
          amount: price,
          creatorShare: creatorRevenue,
          platformShare: platformRevenue,
          status: 'completed',
          createdAt: new Date().toISOString(),
        });

        set((state) => ({
          allUserData: {
            ...state.allUserData,
            [userId]: {
              purchasedContentIds: [...userData.purchasedContentIds, contentId],
              purchasedColumnIds: userData.purchasedColumnIds,
              purchases: [...userData.purchases, purchase],
              rewardCounts: userData.rewardCounts,
            },
          },
        }));
      },

      purchaseColumn: (columnId: string, price: number, userId: string) => {
        const userData = getUserData(get(), userId);
        if (userData.purchasedColumnIds.includes(columnId)) return;

        const column = mockColumns.find((c) => c.id === columnId);
        if (!column) return;

        const txStore = useTransactionStore.getState();
        if (txStore.hasTransaction('subscription', userId, null, columnId)) return;

        const purchase: Purchase = {
          id: `p${Date.now()}`,
          userId,
          contentId: columnId,
          amount: price,
          type: 'column',
          createdAt: new Date().toISOString(),
        };

        const creatorRevenue = Math.round(price * CREATOR_SHARE * 100) / 100;
        const platformRevenue = Math.round(price * PLATFORM_SHARE * 100) / 100;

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

        txStore.addTransaction({
          type: 'subscription',
          userId,
          creatorId: column.creatorId,
          contentId: null,
          columnId,
          contentType: null,
          sourceTitle: column.title,
          amount: price,
          creatorShare: creatorRevenue,
          platformShare: platformRevenue,
          status: 'completed',
          createdAt: new Date().toISOString(),
        });

        set((state) => ({
          allUserData: {
            ...state.allUserData,
            [userId]: {
              purchasedContentIds: userData.purchasedContentIds,
              purchasedColumnIds: [...userData.purchasedColumnIds, columnId],
              purchases: [...userData.purchases, purchase],
              rewardCounts: userData.rewardCounts,
            },
          },
        }));
      },

      hasPurchased: (contentId: string, columnId: string | null) => {
        const { currentUserId, allUserData } = get();
        if (!currentUserId) return false;
        const userData = allUserData[currentUserId];
        if (!userData) return false;
        if (userData.purchasedContentIds.includes(contentId)) return true;
        if (columnId && userData.purchasedColumnIds.includes(columnId)) return true;
        return false;
      },

      rewardContent: (contentId: string, amount: number, userId: string) => {
        if (!amount || amount <= 0 || isNaN(amount)) return false;

        const content = mockContents.find((c) => c.id === contentId);
        if (!content) return false;

        const creatorRevenue = Math.round(amount * CREATOR_SHARE * 100) / 100;
        const platformRevenue = Math.round(amount * PLATFORM_SHARE * 100) / 100;

        content.revenue += creatorRevenue;
        mockEarningsOverview.totalEarnings += creatorRevenue;
        mockEarningsOverview.withdrawable += creatorRevenue;

        const txStore = useTransactionStore.getState();
        txStore.addTransaction({
          type: 'reward',
          userId,
          creatorId: content.authorId,
          contentId,
          columnId: content.columnId,
          contentType: content.type,
          sourceTitle: content.title,
          amount,
          creatorShare: creatorRevenue,
          platformShare: platformRevenue,
          status: 'completed',
          createdAt: new Date().toISOString(),
        });

        set((state) => {
          const userData = getUserData(state, userId);
          const currentCount = userData.rewardCounts[contentId] || 0;
          return {
            allUserData: {
              ...state.allUserData,
              [userId]: {
                ...userData,
                rewardCounts: {
                  ...userData.rewardCounts,
                  [contentId]: currentCount + 1,
                },
              },
            },
          };
        });

        return true;
      },

      getUserPurchases: (userId: string) => {
        const { allUserData } = get();
        const userData = allUserData[userId];
        if (!userData) return [];
        return userData.purchases;
      },

      getRewardCount: (contentId: string) => {
        const { allUserData } = get();
        let total = 0;
        for (const userId of Object.keys(allUserData)) {
          const count = allUserData[userId].rewardCounts[contentId] || 0;
          total += count;
        }
        return total;
      },
    }),
    {
      name: 'interaction-storage',
      partialize: (state) => ({
        allUserData: state.allUserData,
      }),
    }
  )
);
