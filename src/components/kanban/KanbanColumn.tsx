import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus } from 'lucide-react';
import { ColumnId, KanbanColumn as KanbanColumnType } from '@/types/kanban';
import { useKanban } from '@/context/KanbanContext';
import { KanbanCard } from './KanbanCard';
import { cn } from '@/lib/utils';

interface KanbanColumnProps {
  column: KanbanColumnType;
}

const columnStyles: Record<ColumnId, { header: string; badge: string }> = {
  'todo': {
    header: 'bg-kanban-todo',
    badge: 'bg-kanban-todo-light text-kanban-todo',
  },
  'in-progress': {
    header: 'bg-kanban-progress',
    badge: 'bg-kanban-progress-light text-kanban-progress',
  },
  'done': {
    header: 'bg-kanban-done',
    badge: 'bg-kanban-done-light text-kanban-done',
  },
};

export function KanbanColumn({ column }: KanbanColumnProps) {
  const { addCard } = useKanban();
  const [isAdding, setIsAdding] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', columnId: column.id },
  });

  const handleAddCard = () => {
    if (newCardTitle.trim()) {
      addCard(column.id, newCardTitle.trim());
      setNewCardTitle('');
      setIsAdding(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddCard();
    } else if (e.key === 'Escape') {
      setNewCardTitle('');
      setIsAdding(false);
    }
  };

  const styles = columnStyles[column.id];

  return (
    <div className="flex flex-col w-full md:w-80 flex-shrink-0">
      {/* Column Header */}
      <div className={cn('rounded-t-xl p-4 flex items-center justify-between', styles.header)}>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-primary-foreground">{column.title}</h3>
          <span className={cn(
            'px-2 py-0.5 text-xs font-bold rounded-md',
            styles.badge
          )}>
            {column.cards.length}
          </span>
        </div>
        <button
          onClick={() => setIsAdding(true)}
          className="p-1 rounded-md bg-primary-foreground/20 hover:bg-primary-foreground/30 text-primary-foreground transition-colors"
          aria-label="Add card"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Column Content */}
      <div
        ref={setNodeRef}
        className={cn(
          'flex-1 p-3 bg-muted/50 rounded-b-xl min-h-[200px] space-y-3 transition-colors duration-200',
          isOver && 'bg-primary/5 ring-2 ring-primary/20 ring-inset'
        )}
      >
        {/* Add Card Button */}
        {isAdding ? (
          <div className="rounded-lg bg-card p-3 kanban-card-shadow animate-scale-in">
            <input
              type="text"
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              onBlur={() => {
                if (!newCardTitle.trim()) {
                  setIsAdding(false);
                }
              }}
              placeholder="Enter card title..."
              className="w-full text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
              autoFocus
            />
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleAddCard}
                className="px-3 py-1.5 text-xs font-medium bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
              >
                Add Card
              </button>
              <button
                onClick={() => {
                  setNewCardTitle('');
                  setIsAdding(false);
                }}
                className="px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-card rounded-lg border border-dashed border-border hover:border-primary/30 transition-all duration-200"
          >
            <Plus className="w-4 h-4" />
            Add Card
          </button>
        )}

        {/* Cards */}
        <SortableContext
          items={column.cards.map(c => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.map((card) => (
            <KanbanCard key={card.id} card={card} columnId={column.id} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
