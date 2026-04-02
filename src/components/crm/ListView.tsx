"use client"

import { Lead } from "@/types/crm"
import {
    Table,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
    TableBody
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface ListViewProps {
    leads: Lead[]
}

const statusMap: Record<string, string> = {
    'lead_campanha': 'Lead de Campanha',
    'pre_atendimento': 'Pré-Atendimento',
    'responderam': 'Responderam',
    'nao_responderam': 'Não Responderam',
    'agendado': 'Agendado',
    'pos_venda': 'Pós-Venda',
}

export function ListView({ leads }: ListViewProps) {
    return (
        <div className="rounded-2xl border border-primary/10 glass-void overflow-hidden h-full shadow-2xl">
            <Table>
                <TableHeader className="sticky top-0 bg-black/60 backdrop-blur-md z-10 border-b border-primary/10">
                    <TableRow className="hover:bg-transparent border-primary/10">
                        <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 py-4">Status Tático</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 py-4">Identificação do Alvo</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 py-4">Frequência (Tel)</TableHead>
                        <TableHead className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/60 py-4 text-right">Valor Estimado</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {leads.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={4} className="text-center h-48 border-none">
                                <div className="flex flex-col items-center justify-center opacity-30">
                                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Nenhum sinal detectado na frequência</span>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        leads.map((lead) => (
                            <TableRow key={lead.id} className="group hover:bg-primary/5 transition-colors border-primary/5 py-4">
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <div className={cn(
                                            "w-1.5 h-1.5 rounded-full",
                                            lead.status === 'lead_campanha' ? "bg-primary animate-pulse" : "bg-primary/30"
                                        )} />
                                        <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black text-[9px] uppercase tracking-tighter py-0">
                                            {statusMap[lead.status] || lead.status}
                                        </Badge>
                                    </div>
                                </TableCell>
                                <TableCell className="py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <div className="h-8 w-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center overflow-hidden">
                                                {lead.profilePicUrl ? (
                                                    <img src={lead.profilePicUrl} alt={lead.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <span className="text-[10px] font-black">{lead.name.substring(0, 2).toUpperCase()}</span>
                                                )}
                                            </div>
                                            {(lead.unreadCount ?? 0) > 0 && (
                                                <div className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-rose-500 rounded-full flex items-center justify-center border border-black animate-bounce shadow-lg shadow-rose-500/50">
                                                    <span className="text-[8px] font-black text-white">{lead.unreadCount}</span>
                                                </div>
                                            )}
                                        </div>
                                        <span className="font-bold text-sm tracking-tight group-hover:text-primary transition-colors">{lead.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell className="text-muted-foreground/60 font-mono text-xs uppercase">{lead.phone}</TableCell>
                                <TableCell className="text-right py-4">
                                    {lead.amount ? (
                                        <span className="font-black text-primary font-mono text-xs">
                                            {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lead.amount)}
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-bold text-muted-foreground/20 uppercase font-mono">---</span>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    )
}
