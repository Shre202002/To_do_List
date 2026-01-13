import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { ColumnId, KanbanCard, KanbanColumn } from '@/types/kanban';

interface KanbanContextType {
  columns: Record<ColumnId, KanbanColumn>;
  addCard: (columnId: ColumnId, title: string) => void;
  deleteCard: (cardId: string, columnId: ColumnId) => void;
  updateCardTitle: (cardId: string, columnId: ColumnId, newTitle: string) => void;
  moveCard: (cardId: string, fromColumnId: ColumnId, toColumnId: ColumnId, newIndex?: number) => void;
  reorderCards: (columnId: ColumnId, activeId: string, overId: string) => void;
}

const KanbanContext = createContext<KanbanContextType | undefined>(undefined);

const initialData: Record<ColumnId, KanbanColumn> = {
  'todo': {
    id: 'todo',
    title: 'Todo',
    cards: [
      { id: 'card-1', title: 'Create initial project plan', columnId: 'todo', order: 0 },
      { id: 'card-2', title: 'Design landing page', columnId: 'todo', order: 1 },
      { id: 'card-3', title: 'Review codebase structure', columnId: 'todo', order: 2 },
    ],
  },
  'in-progress': {
    id: 'in-progress',
    title: 'In Progress',
    cards: [
      { id: 'card-4', title: 'Implement authentication', columnId: 'in-progress', order: 0 },
      { id: 'card-5', title: 'Set up database schema', columnId: 'in-progress', order: 1 },
      { id: 'card-6', title: 'Fix navbar bugs', columnId: 'in-progress', order: 2 },
    ],
  },
  'done': {
    id: 'done',
    title: 'Done',
    cards: [
      { id: 'card-7', title: 'Organize project repository', columnId: 'done', order: 0 },
      { id: 'card-8', title: 'Write API documentation', columnId: 'done', order: 1 },
    ],
  },
};

export function KanbanProvider({ children }: { children: ReactNode }) {
  const [columns, setColumns] = useState<Record<ColumnId, KanbanColumn>>(initialData);

  const addCard = useCallback((columnId: ColumnId, title: string) => {
    const newCard: KanbanCard = {
      id: `card-${Date.now()}`,
      title,
      columnId,
      order: columns[columnId].cards.length,
    };

    setColumns(prev => ({
      ...prev,
      [columnId]: {
        ...prev[columnId],
        cards: [...prev[columnId].cards, newCard],
      },
    }));
  }, [columns]);

  const deleteCard = useCallback((cardId: string, columnId: ColumnId) => {
    setColumns(prev => ({
      ...prev,
      [columnId]: {
        ...prev[columnId],
        cards: prev[columnId].cards.filter(card => card.id !== cardId),
      },
    }));
  }, []);

  const updateCardTitle = useCallback((cardId: string, columnId: ColumnId, newTitle: string) => {
    setColumns(prev => ({
      ...prev,
      [columnId]: {
        ...prev[columnId],
        cards: prev[columnId].cards.map(card =>
          card.id === cardId ? { ...card, title: newTitle } : card
        ),
      },
    }));
  }, []);

  const moveCard = useCallback((cardId: string, fromColumnId: ColumnId, toColumnId: ColumnId, newIndex?: number) => {
    setColumns(prev => {
      const fromCards = [...prev[fromColumnId].cards];
      const cardIndex = fromCards.findIndex(c => c.id === cardId);
      
      if (cardIndex === -1) return prev;
      
      const [movedCard] = fromCards.splice(cardIndex, 1);
      const updatedCard = { ...movedCard, columnId: toColumnId };
      
      const toCards = fromColumnId === toColumnId 
        ? fromCards 
        : [...prev[toColumnId].cards];
      
      const insertIndex = newIndex ?? toCards.length;
      toCards.splice(insertIndex, 0, updatedCard);

      return {
        ...prev,
        [fromColumnId]: {
          ...prev[fromColumnId],
          cards: fromColumnId === toColumnId ? toCards : fromCards,
        },
        ...(fromColumnId !== toColumnId && {
          [toColumnId]: {
            ...prev[toColumnId],
            cards: toCards,
          },
        }),
      };
    });
  }, []);

  const reorderCards = useCallback((columnId: ColumnId, activeId: string, overId: string) => {
    setColumns(prev => {
      const cards = [...prev[columnId].cards];
      const activeIndex = cards.findIndex(c => c.id === activeId);
      const overIndex = cards.findIndex(c => c.id === overId);
      
      if (activeIndex === -1 || overIndex === -1) return prev;
      
      const [movedCard] = cards.splice(activeIndex, 1);
      cards.splice(overIndex, 0, movedCard);

      return {
        ...prev,
        [columnId]: {
          ...prev[columnId],
          cards,
        },
      };
    });
  }, []);

  return (
    <KanbanContext.Provider value={{ columns, addCard, deleteCard, updateCardTitle, moveCard, reorderCards }}>
      {children}
    </KanbanContext.Provider>
  );
}

export function useKanban() {
  const context = useContext(KanbanContext);
  if (!context) {
    throw new Error('useKanban must be used within a KanbanProvider');
  }
  return context;
}
