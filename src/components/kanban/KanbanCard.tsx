import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2 } from 'lucide-react';
import { ColumnId, KanbanCard as KanbanCardType } from '@/types/kanban';
import { useKanban } from '@/context/KanbanContext';
import { cn } from '@/lib/utils';

interface KanbanCardProps {
  card: KanbanCardType;
  columnId: ColumnId;
}

const columnColors: Record<ColumnId, string> = {
  'todo': 'bg-kanban-todo ',
  'in-progress': 'bg-kanban-progress',
  'done': 'bg-kanban-done',
};

export function KanbanCard({ card, columnId }: KanbanCardProps) {
  const { deleteCard, updateCardTitle } = useKanban();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(card.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: 'card', card, columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleSave = () => {
    if (editValue.trim()) {
      updateCardTitle(card.id, columnId, editValue.trim());
    } else {
      setEditValue(card.title);
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditValue(card.title);
      setIsEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative flex items-start gap-3 rounded-lg bg-card p-3 kanban-card-shadow transition-all duration-200',
        isDragging && 'opacity-50 kanban-card-shadow-dragging rotate-2 scale-105',
        !isDragging && 'hover:kanban-card-shadow-hover'
      )}
      {...attributes}
      {...listeners}
    >
      {/* Color indicator */}
      <div className={cn('w-1 self-stretch rounded-full flex-shrink-0', columnColors[columnId])} />

      {/* Card content */}
      <div className="flex-1 min-w-0">
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent text-sm font-medium text-foreground outline-none border-b border-primary/30 pb-0.5"
          />
        ) : (
          <p
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-foreground cursor-text leading-relaxed"
          >
            {card.title}
          </p>
        )}
        
        {/* Status indicator dot */}
        <div className={cn('mt-2 w-6 h-1.5 rounded-full opacity-40', columnColors[columnId])} />
      </div>

      {/* Delete button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          deleteCard(card.id, columnId);
        }}
        className="opacity-0 group-hover:opacity-100 p-1.5 text-destructive hover:bg-destructive/10 rounded-md transition-all duration-200 flex-shrink-0"
        aria-label="Delete card"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
