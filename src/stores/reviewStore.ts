import { create } from 'zustand';
import type { ReviewItem, AppealItem } from '@/types';
import { mockReviewItems, mockAppealItems, mockContents } from '@/data/mockData';

interface ReviewState {
  reviewItems: ReviewItem[];
  appeals: AppealItem[];
  loadReviewItems: () => void;
  approveContent: (id: string) => void;
  rejectContent: (id: string, reason: string) => void;
  loadAppeals: () => void;
  resolveAppeal: (id: string, approved: boolean, note: string) => void;
}

export const useReviewStore = create<ReviewState>()((set) => ({
  reviewItems: [],
  appeals: [],

  loadReviewItems: () => {
    set({ reviewItems: [...mockReviewItems] });
  },

  approveContent: (id: string) => {
    const now = new Date().toISOString();
    set((state) => ({
      reviewItems: state.reviewItems.map((r) =>
        r.id === id
          ? { ...r, status: 'approved' as const, reviewedAt: now }
          : r
      ),
    }));
    const item = mockReviewItems.find((r) => r.id === id);
    if (item) {
      item.status = 'approved';
      item.reviewedAt = now;
      const content = mockContents.find((c) => c.id === item.contentId);
      if (content) {
        content.status = 'approved';
        content.publishedAt = now;
      }
      if (item.content) {
        item.content.status = 'approved';
        item.content.publishedAt = now;
      }
    }
  },

  rejectContent: (id: string, reason: string) => {
    const now = new Date().toISOString();
    set((state) => ({
      reviewItems: state.reviewItems.map((r) =>
        r.id === id
          ? { ...r, status: 'rejected' as const, reviewNote: reason, reviewedAt: now }
          : r
      ),
    }));
    const item = mockReviewItems.find((r) => r.id === id);
    if (item) {
      item.status = 'rejected';
      item.reviewNote = reason;
      item.reviewedAt = now;
      const content = mockContents.find((c) => c.id === item.contentId);
      if (content) {
        content.status = 'rejected';
      }
      if (item.content) {
        item.content.status = 'rejected';
      }
    }
  },

  loadAppeals: () => {
    set({ appeals: [...mockAppealItems] });
  },

  resolveAppeal: (id: string, approved: boolean, note: string) => {
    const now = new Date().toISOString();
    set((state) => ({
      appeals: state.appeals.map((a) =>
        a.id === id
          ? {
              ...a,
              status: (approved ? 'approved' : 'rejected') as AppealItem['status'],
              reviewedAt: now,
              reviewNote: note,
            }
          : a
      ),
    }));
    const appeal = mockAppealItems.find((a) => a.id === id);
    if (appeal) {
      appeal.status = approved ? 'approved' : 'rejected';
      appeal.reviewedAt = now;
      appeal.reviewNote = note;
      if (approved) {
        const content = mockContents.find((c) => c.id === appeal.contentId);
        if (content) {
          content.status = 'approved';
          content.publishedAt = now;
        }
        const reviewItem = mockReviewItems.find((r) => r.contentId === appeal.contentId);
        if (reviewItem) {
          reviewItem.status = 'approved';
          reviewItem.reviewedAt = now;
          if (reviewItem.content) {
            reviewItem.content.status = 'approved';
            reviewItem.content.publishedAt = now;
          }
        }
      }
    }
  },
}));
