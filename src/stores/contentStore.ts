import { create } from 'zustand';
import type { Content, ContentType, ContentUploadPayload, CopyrightCert, ReviewItem } from '@/types';
import { mockContents, mockReviewItems, mockCopyrightCerts } from '@/data/mockData';

interface ContentState {
  contents: Content[];
  currentContent: Content | null;
  searchQuery: string;
  filterType: ContentType | null;
  filterTag: string | null;
  loadContents: () => void;
  getContentById: (id: string) => Content | undefined;
  uploadContent: (payload: ContentUploadPayload, authorId: string, authorName: string, authorAvatar: string) => string;
  likeContent: (id: string) => void;
  searchContents: (query: string) => void;
  filterByType: (type: ContentType | null) => void;
  filterByTag: (tag: string | null) => void;
  refreshContents: () => void;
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
    const newId = `c${Date.now()}`;
    const now = new Date().toISOString();
    const certId = `cc${Date.now()}`;

    const hashInput = `${payload.title}-${payload.body.slice(0, 100)}-${now}`;
    const contentHash = `sha256:${Array.from(hashInput).reduce((h, c) => ((h << 5) - h + c.charCodeAt(0)) | 0, Math.abs(0x12345678)).toString(16).padStart(8, '0')}${Array.from(hashInput).reduce((h, c) => ((h << 7) + c.charCodeAt(0)) | 0, Math.abs(0x87654321)).toString(16).padStart(8, '0')}`;

    const newContent: Content = {
      id: newId,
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
      copyrightCertId: certId,
      createdAt: now,
      publishedAt: null,
    };

    const newCert: CopyrightCert = {
      id: certId,
      contentId: newId,
      contentHash,
      certNumber: `CR-${new Date().getFullYear()}-${String(mockCopyrightCerts.length + 1).padStart(6, '0')}`,
      issuedAt: now,
    };

    const newReviewItem: ReviewItem = {
      id: `rv${Date.now()}`,
      contentId: newId,
      content: newContent,
      status: 'pending',
      reviewerId: null,
      reviewNote: '',
      violationType: null,
      reviewedAt: null,
    };

    mockContents.unshift(newContent);
    mockCopyrightCerts.push(newCert);
    mockReviewItems.unshift(newReviewItem);

    set((state) => ({ contents: [newContent, ...state.contents] }));

    return newId;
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

  refreshContents: () => {
    set({ contents: [...mockContents] });
  },
}));
