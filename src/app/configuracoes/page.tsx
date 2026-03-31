export default function ConfigPage() {
  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-8">Configurações</h1>
      
      <div className="space-y-8">
        <section className="card overflow-hidden">
          <div className="p-6 border-b border-border bg-accent/20">
            <h2 className="text-lg font-semibold">Evolution API (WhatsApp)</h2>
            <p className="text-sm text-muted-foreground mt-1">Configure sua instância do WhatsApp</p>
          </div>
          <div className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">URL da API</label>
              <input type="text" className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm" value="https://evo.thyayro.com.br" readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status da Instância</label>
              <div className="flex items-center gap-3 mt-1">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
                <span className="text-sm font-medium text-green-600 dark:text-green-400">Conectado (Thyayro)</span>
              </div>
            </div>
          </div>
        </section>

        <section className="card overflow-hidden">
          <div className="p-6 border-b border-border bg-accent/20">
            <h2 className="text-lg font-semibold">Supabase</h2>
            <p className="text-sm text-muted-foreground mt-1">Integração com banco de dados</p>
          </div>
          <div className="p-6">
            <p className="text-sm">Configurado via variáveis de ambiente (.env.local).</p>
          </div>
        </section>
      </div>
    </div>
  );
}
