import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Transaction } from '@/types';

interface TransactionState {
  transactions: Transaction[];
  addTransaction: (tx: Omit<Transaction, 'id'>) => string | null;
  getTransactionsByCreator: (creatorId: string) => Transaction[];
  getTransactionsByUser: (userId: string) => Transaction[];
  getAllTransactions: () => Transaction[];
  hasTransaction: (type: string, userId: string, contentId: string, columnId: string | null) => boolean;
}

export const useTransactionStore = create<TransactionState>()(
  persist(
    (set, get) => ({
      transactions: [],

      addTransaction: (tx: Omit<Transaction, 'id'>) => {
        const exists = get().transactions.some(
          (t) =>
            t.type === tx.type &&
            t.userId === tx.userId &&
            t.contentId === tx.contentId &&
            t.columnId === tx.columnId &&
            t.amount === tx.amount &&
            Math.abs(new Date(t.createdAt).getTime() - new Date(tx.createdAt).getTime()) < 5000
        );
        if (exists) return null;

        const id = `tx${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const newTx: Transaction = { ...tx, id };
        set((state) => ({
          transactions: [...state.transactions, newTx],
        }));
        return id;
      },

      getTransactionsByCreator: (creatorId: string) => {
        return get().transactions.filter((t) => t.creatorId === creatorId);
      },

      getTransactionsByUser: (userId: string) => {
        return get().transactions.filter((t) => t.userId === userId);
      },

      getAllTransactions: () => {
        return [...get().transactions];
      },

      hasTransaction: (type: string, userId: string, contentId: string, columnId: string | null) => {
        return get().transactions.some(
          (t) =>
            t.type === type &&
            t.userId === userId &&
            ((contentId && t.contentId === contentId) || (columnId && t.columnId === columnId))
        );
      },
    }),
    {
      name: 'transaction-storage',
    }
  )
);
