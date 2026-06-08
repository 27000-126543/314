import { create } from 'zustand';
import type { Content, ContentType, ContentUploadPayload } from '@/types';
import { mockContents } from '@/data/mockData';

interface ContentState {
  contents: Content[];
  currentContent: Content | null;
  searchQuery: string;
  filterType: ContentType | null;
  filterTag: string | null;
  loadContents: () => void;
  getContentById: (id: string) => Content | undefined;
  uploadContent: (payload: ContentUploadPayload, authorId: string, authorName: string, authorAvatar: string) => void;
  likeContent: (id: string) => void;
  searchContents: (query: string) => void;
  filterByType: (type: ContentType | null) => void;
  filterByTag: (tag: string | null) => void;
}

export const useContentStore = create<ContentState>()((set, get) => ({
  contents: [],
  currentContent: null,
  searchQuery: '',
  filterType: null,
  filterTag: null,

  loadContents: () => {
    set({ contents: [...mockContents] });
  },

  getContentById: (id: string) => {
    return get().contents.find((c) => c.id === id);
  },

  uploadContent: (payload: ContentUploadPayload, authorId: string, authorName: string, authorAvatar: string) => {
    const newContent: Content = {
      id: `c${Date.now()}`,
      authorId,
      authorName,
      authorAvatar,
      type: payload.type,
      title: payload.title,
      summary: payload.body.slice(0, 80),
      body: payload.body,
      coverImage: payload.coverImage,
      tags: payload.tags,
      paymentType: payload.paymentType,
      price: payload.price ?? 0,
      columnId: payload.columnId ?? null,
      status: 'pending',
      views: 0,
      likes: 0,
      comments: 0,
      rewards: 0,
      revenue: 0,
      copyrightCertId: null,
      createdAt: new Date().toISOString(),
      publishedAt: null,
    };
    mockContents.unshift(newContent);
    set((state) => ({ contents: [newContent, ...state.contents] }));
  },

  likeContent: (id: string) => {
    set((state) => ({
      contents: state.contents.map((c) =>
        c.id === id ? { ...c, likes: c.likes + 1 } : c
      ),
    }));
    const idx = mockContents.findIndex((c) => c.id === id);
    if (idx !== -1) mockContents[idx].likes += 1;
  },

  searchContents: (query: string) => {
    set({ searchQuery: query });
  },

  filterByType: (type: ContentType | null) => {
    set({ filterType: type });
  },

  filterByTag: (tag: string | null) => {
    set({ filterTag: tag });
  },
}));
