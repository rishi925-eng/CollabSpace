import { create } from 'zustand';

export interface Room {
  id: string;
  workspaceId: string;
  name: string;
  description?: string;
  viewMode: 'SPLIT' | 'FOCUS_EDITOR' | 'FOCUS_CANVAS' | 'FULLSCREEN_EDITOR' | 'FULLSCREEN_CANVAS';
  document?: {
    id: string;
    content: string;
    version: number;
  };
  canvas?: {
    id: string;
    width: number;
    height: number;
    objects: any[];
  };
  permissions?: {
    canRead: boolean;
    canComment: boolean;
    canEdit: boolean;
    canDelete: boolean;
    canInvite: boolean;
  };
}

export interface UserPresence {
  userId: string;
  displayName: string;
  avatarUrl?: string;
  color: string;
  cursor?: {
    x: number;
    y: number;
    section: 'EDITOR' | 'CANVAS';
  };
  selection?: {
    start: number;
    end: number;
  };
}

interface RoomStore {
  currentRoom: Room | null;
  activeUsers: UserPresence[];
  setCurrentRoom: (room: Room | null) => void;
  updateDocument: (content: string, version: number) => void;
  updateCanvas: (objects: any[]) => void;
  setViewMode: (mode: Room['viewMode']) => void;
  setActiveUsers: (users: UserPresence[]) => void;
  addActiveUser: (user: UserPresence) => void;
  removeActiveUser: (userId: string) => void;
  updateUserPresence: (userId: string, updates: Partial<UserPresence>) => void;
}

export const useRoomStore = create<RoomStore>((set) => ({
  currentRoom: null,
  activeUsers: [],

  setCurrentRoom: (room) => set({ currentRoom: room }),

  updateDocument: (content, version) =>
    set((state) => ({
      currentRoom: state.currentRoom
        ? {
            ...state.currentRoom,
            document: {
              ...state.currentRoom.document!,
              content,
              version,
            },
          }
        : null,
    })),

  updateCanvas: (objects) =>
    set((state) => ({
      currentRoom: state.currentRoom
        ? {
            ...state.currentRoom,
            canvas: {
              ...state.currentRoom.canvas!,
              objects,
            },
          }
        : null,
    })),

  setViewMode: (mode) =>
    set((state) => ({
      currentRoom: state.currentRoom
        ? { ...state.currentRoom, viewMode: mode }
        : null,
    })),

  setActiveUsers: (users) => set({ activeUsers: users }),

  addActiveUser: (user) =>
    set((state) => ({
      activeUsers: [...state.activeUsers, user],
    })),

  removeActiveUser: (userId) =>
    set((state) => ({
      activeUsers: state.activeUsers.filter((u) => u.userId !== userId),
    })),

  updateUserPresence: (userId, updates) =>
    set((state) => ({
      activeUsers: state.activeUsers.map((u) =>
        u.userId === userId ? { ...u, ...updates } : u
      ),
    })),
}));
