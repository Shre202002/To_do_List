export type ColumnId = 'todo' | 'in-progress' | 'done';

export interface KanbanCard {
  id: string;
  title: string;
  columnId: ColumnId;
  order: number;
}

export interface KanbanColumn {
  id: ColumnId;
  title: string;
  cards: KanbanCard[];
}

export interface KanbanState {
  columns: Record<ColumnId, KanbanColumn>;
  cardOrder: Record<ColumnId, string[]>;
}
