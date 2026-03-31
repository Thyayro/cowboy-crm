export default function CRMPage() {
  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">CRM / Leads</h1>
        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
          + Adicionar Lead
        </button>
      </div>
      <div className="flex-1 border rounded-lg border-dashed border-border flex items-center justify-center p-8 bg-card/50">
        <p className="text-muted-foreground">O Kanban será carregado aqui.</p>
      </div>
    </div>
  );
}
