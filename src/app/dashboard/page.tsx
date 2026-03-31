export default function DashboardPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-4">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <p className="text-sm text-muted-foreground font-medium">Novos Leads</p>
          <p className="text-3xl font-bold mt-2">124</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-muted-foreground font-medium">Taxa de Conversão</p>
          <p className="text-3xl font-bold mt-2">14.2%</p>
        </div>
        <div className="card p-6">
          <p className="text-sm text-muted-foreground font-medium">Propostas Fechadas</p>
          <p className="text-3xl font-bold mt-2">28</p>
        </div>
      </div>
    </div>
  );
}
