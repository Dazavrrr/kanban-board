import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Card = {
  _id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'done';
  order: number;
};

type Board = {
  _id: string;
  publicId: string;
  name: string;
  cards: Card[];
};

type BoardStore = {
  board: Board | null;
  boardId: string;
  setBoard: (board: Board | null) => void;
  setBoardId: (boardId: string) => void;
};

export const useBoardStore = create<BoardStore>()(
  persist(
    (set) => ({
      board: null,
      boardId: '',
      setBoard: (board) => set({ board }),
      setBoardId: (boardId) => set({ boardId }),
    }),
    {
      name: 'kanban-board-storage',
      partialize: (state) => ({
        boardId: state.boardId,
      }),
    },
  ),
);
