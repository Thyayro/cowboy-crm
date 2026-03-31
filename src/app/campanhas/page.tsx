export default function CampanhasPage() {
  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Campanhas</h1>
        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
          Nova Campanha
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="card p-6">
          <h3 className="font-semibold text-lg">Retargeting Abandonos</h3>
          <p className="text-sm text-muted-foreground mt-1">Ativa • 1.2k leads</p>
          <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
            <span className="text-sm font-medium">85 aberturas</span>
            <span className="text-sm text-primary font-medium">12 cliques</span>
          </div>
        </div>
      </div>
    </div>
  );
}
