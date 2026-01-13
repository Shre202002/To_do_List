import React from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
  DragOverEvent,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { KanbanProvider, useKanban } from '@/context/KanbanContext';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import { ColumnId, KanbanCard as KanbanCardType } from '@/types/kanban';

function KanbanBoardContent() {
  const { columns, moveCard, reorderCards } = useKanban();
  const [activeCard, setActiveCard] = React.useState<{ card: KanbanCardType; columnId: ColumnId } | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const activeData = active.data.current;
    
    if (activeData?.type === 'card') {
      setActiveCard({
        card: activeData.card,
        columnId: activeData.columnId,
      });
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== 'card') return;

    const activeColumnId = activeData.columnId as ColumnId;
    let overColumnId: ColumnId;

    if (overData?.type === 'column') {
      overColumnId = overData.columnId as ColumnId;
    } else if (overData?.type === 'card') {
      overColumnId = overData.columnId as ColumnId;
    } else {
      return;
    }

    if (activeColumnId !== overColumnId) {
      const overColumn = columns[overColumnId];
      let newIndex = overColumn.cards.length;

      if (overData?.type === 'card') {
        const overCardIndex = overColumn.cards.findIndex(c => c.id === over.id);
        if (overCardIndex !== -1) {
          newIndex = overCardIndex;
        }
      }

      moveCard(active.id as string, activeColumnId, overColumnId, newIndex);
      
      // Update active card's column reference
      setActiveCard(prev => prev ? { ...prev, columnId: overColumnId } : null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveCard(null);

    if (!over) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    if (!activeData || activeData.type !== 'card') return;

    // Same column reordering
    if (overData?.type === 'card' && activeData.columnId === overData.columnId) {
      if (active.id !== over.id) {
        reorderCards(activeData.columnId as ColumnId, active.id as string, over.id as string);
      }
    }
  };

  const columnOrder: ColumnId[] = ['todo', 'in-progress', 'done'];

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col md:flex-row gap-4 md:gap-6 p-4 md:p-6 min-h-screen">
        {columnOrder.map((columnId) => (
          <KanbanColumn key={columnId} column={columns[columnId]} />
        ))}
      </div>

      <DragOverlay>
        {activeCard && (
          <div className="rotate-3 scale-105 shadow-lg">
            <KanbanCard card={activeCard.card} columnId={activeCard.columnId} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}

export function KanbanBoard() {
  return (
    <KanbanProvider>
      <KanbanBoardContent />
    </KanbanProvider>
  );
}
