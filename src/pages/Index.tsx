import { KanbanBoard } from '@/components/kanban/KanbanBoard';

const Index = () => {
  return (
    <main className="min-h-screen bg-background ">
      <header className="border-b border-border bg-card px-4 md:px-6 py-4 flex flex-col justify-content-center items-center">
        <h1 className="text-xl font-bold text-foreground ">Kanban Board</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Drag and drop to organize your tasks</p>
      </header>
      <KanbanBoard />
    </main>
  );
};

export default Index;
