export default function WhatsAppPage() {
  return (
    <div className="p-8 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">WhatsApp</h1>
      </div>
      <div className="flex-1 grid grid-cols-[300px_1fr] gap-6 max-h-[calc(100vh-140px)]">
        <div className="card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border font-medium">Conversas</div>
          <div className="flex-1 overflow-auto p-2">
            <div className="p-3 bg-accent/50 rounded-lg cursor-pointer">
              <p className="font-medium text-sm">João Silva</p>
              <p className="text-xs text-muted-foreground truncate">Olá, tenho interesse no consórcio</p>
            </div>
          </div>
        </div>
        <div className="card flex flex-col overflow-hidden">
          <div className="p-4 border-b border-border flex justify-between items-center bg-accent/20">
            <span className="font-medium">João Silva</span>
            <span className="text-xs badge bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">Online</span>
          </div>
          <div className="flex-1 bg-background/50 p-4 overflow-auto">
            {/* Mensagens irão aqui */}
          </div>
          <div className="p-4 border-t border-border">
            <input 
              type="text" 
              placeholder="Digite uma mensagem..." 
              className="w-full bg-background border border-border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
