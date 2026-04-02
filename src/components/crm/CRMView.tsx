"use client"

import { useState, useEffect } from "react"
import { KanbanBoard } from "./KanbanBoard"
import { ListView } from "./ListView"
import { Button as UIButton } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LayoutGrid, List, Loader2, QrCode } from "lucide-react"
import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Lead } from "@/types/crm"
import { getChatsAction } from "@/app/actions/chat"

const initialLeads: Lead[] = [
    { id: "1", name: "João Silva", phone: "11999999999", status: "lead_campanha", created_at: new Date().toISOString(), lastMessage: "Olá, tenho interesse no consórcio." },
    { id: "2", name: "Maria Santos", phone: "11988888888", status: "pre_atendimento", created_at: new Date().toISOString(), lastMessage: "Pode me enviar a tabela?" },
    { id: "3", name: "Carlos Ferreira", phone: "11977777777", status: "responderam", amount: 15000, created_at: new Date().toISOString(), lastMessage: "Sim, eu topo." },
]

export function CRMView() {
    const [view, setView] = useState<"kanban" | "list">("kanban")
    const [leads, setLeads] = useState<Lead[]>(initialLeads)
    const [loading, setLoading] = useState(true)
    const [activeFilter, setActiveFilter] = useState("all")

    const stats = {
        total: leads.length,
        unread: leads.filter(l => (l.unreadCount ?? 0) > 0).length,
        potential: leads.reduce((acc, l) => acc + (l.amount || 0), 0)
    }

    const filters = [
        { id: "all", label: "TUDO", count: leads.length },
        { id: "unread", label: "NÃO LIDAS", count: stats.unread },
        { id: "favorites", label: "FAVORITAS", count: 0 },
        { id: "groups", label: "GRUPOS", count: leads.filter(l => l.phone.includes('-') || l.id.includes('@g.us')).length },
        { id: "tags", label: "ETIQUETAS", count: 0 },
    ]

    useEffect(() => {
        const fetchWhatsAppLeads = async () => {
            try {
                const chats = await getChatsAction()
                const whatsappLeads: Lead[] = chats.map((chat: any) => {
                    const jidPrefix = chat.remoteJid?.split('@')[0] || "";

                    // Comprehensive Name Resolution
                    const isID = (str: string) =>
                        !str ||
                        (str.length > 20 && !str.includes(' ')) ||
                        /^[a-zA-Z0-9]{20,}$/.test(str);

                    let displayName = chat.pushName || chat.name || "";

                    if (isID(displayName)) {
                        // If name is an ID, try to use phone number from JID
                        const isPhone = /^\d+$/.test(jidPrefix);
                        displayName = isPhone ? jidPrefix : "Alvo Identificado";
                    }

                    // Clean up common naming artifacts
                    displayName = displayName.replace(/~/, '').trim();

                    return {
                        id: chat.remoteJid || chat.id,
                        name: displayName,
                        phone: jidPrefix,
                        status: 'lead_campanha',
                        lastMessage: chat.lastMessage?.text || (typeof chat.lastMessage === 'string' ? chat.lastMessage : ""),
                        unreadCount: chat.unreadCount || 0,
                        profilePicUrl: chat.profilePicUrl,
                        created_at: new Date().toISOString(),
                    };
                })

                // Merge initial leads with whatsapp leads (avoiding duplicates by ID)
                setLeads(prev => {
                    const existingIds = new Set(prev.map(l => l.id))
                    const filteredNew = whatsappLeads.filter(l => !existingIds.has(l.id))
                    return [...prev, ...filteredNew]
                })
            } catch (error) {
                console.error("Erro ao carregar leads do WhatsApp:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchWhatsAppLeads()
    }, [])

    const filteredLeads = leads.filter(lead => {
        if (activeFilter === "all") return true
        if (activeFilter === "unread") return (lead.unreadCount ?? 0) > 0
        if (activeFilter === "favorites") return false
        if (activeFilter === "groups") return lead.phone.includes('-') || lead.id.includes('@g.us')
        if (activeFilter === "tags") return false
        return true
    })

    return (
        <div className="flex flex-col h-full space-y-6">
            <div className="bg-card/40 backdrop-blur-xl border border-primary/10 p-6 rounded-2xl shadow-2xl relative overflow-hidden group">
                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

                <div className="relative flex justify-between items-start mb-6">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <h2 className="text-3xl font-black tracking-tight font-heading neon-gold uppercase">Central de Comando</h2>
                            <Badge className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors uppercase py-0 text-[10px] font-black tracking-widest">ESTAÇÃO-ALPHA</Badge>
                        </div>
                        <p className="text-muted-foreground text-sm font-bold uppercase tracking-tight opacity-70">Painel de Operações Táticas • Gestão de Fronteira</p>

                        <div className="flex items-center gap-6 mt-4 py-2 px-4 bg-black/40 border border-primary/5 rounded-xl w-fit">
                            <div className="flex flex-col">
                                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter">Total de Alvos</span>
                                <span className="text-lg font-black neon-gold">{stats.total}</span>
                            </div>
                            <div className="w-px h-8 bg-primary/10" />
                            <div className="flex flex-col">
                                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter">Sinal de Entrada</span>
                                <span className="text-lg font-black text-rose-500 flex items-center gap-1">
                                    {stats.unread}
                                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-pulse" />
                                </span>
                            </div>
                            <div className="w-px h-8 bg-primary/10" />
                            <div className="flex flex-col">
                                <span className="text-[9px] text-muted-foreground font-black uppercase tracking-tighter">Valor Projetado</span>
                                <span className="text-lg font-black text-emerald-500">
                                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats.potential)}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center space-x-4">
                        <Tabs value={view} onValueChange={(v) => setView(v as "kanban" | "list")} className="bg-black/20 p-1 rounded-xl border border-primary/10">
                            <TabsList className="bg-transparent">
                                <TabsTrigger value="kanban" className="data-[state=active]:bg-primary data-[state=active]:text-black font-black uppercase text-[10px] tracking-widest rounded-lg transition-all">
                                    <LayoutGrid className="h-3.5 w-3.5 mr-2" />Operação Kanban
                                </TabsTrigger>
                                <TabsTrigger value="list" className="data-[state=active]:bg-primary data-[state=active]:text-black font-black uppercase text-[10px] tracking-widest rounded-lg transition-all">
                                    <List className="h-3.5 w-3.5 mr-2" />Lista de Dados
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>
                        <Link href="/whatsapp/conectar">
                            <UIButton variant="outline" className="h-12 border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary font-black uppercase tracking-widest gap-2 rounded-xl">
                                <QrCode className="w-4 h-4" /> Escanear QR
                            </UIButton>
                        </Link>
                        <UIButton className="font-black uppercase tracking-[0.2em] neon-gold-button h-12 px-6 shadow-lg shadow-primary/20">Novo Lead</UIButton>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide pr-4 border-r border-primary/10">
                        {filters.map((f) => (
                            <button
                                key={f.id}
                                onClick={() => setActiveFilter(f.id)}
                                className={cn(
                                    "px-5 py-2.5 rounded-xl text-[10px] font-black tracking-[0.2em] transition-all uppercase border whitespace-nowrap flex items-center gap-2",
                                    activeFilter === f.id
                                        ? "bg-primary text-black border-primary neon-gold-shadow-md scale-105"
                                        : "bg-black/30 text-muted-foreground border-primary/10 hover:border-primary/40 hover:bg-black/50"
                                )}
                            >
                                {f.label}
                                {f.count > 0 && (
                                    <span className={cn(
                                        "px-1.5 py-0.5 rounded-md text-[8px] font-bold border",
                                        activeFilter === f.id ? "bg-black text-primary border-black/20" : "bg-primary/20 text-primary border-primary/20"
                                    )}>
                                        {f.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                    <div className="flex-1 min-w-[200px] ml-2 group/search relative">
                        <Input
                            placeholder="PESQUISAR NA FREQUÊNCIA..."
                            className="h-11 bg-black/40 border-primary/10 focus:border-primary/40 font-bold uppercase text-[10px] tracking-widest rounded-xl placeholder:text-muted-foreground/30 pl-4 pr-10 transition-all focus:ring-1 focus:ring-primary/20"
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary/30 group-focus-within/search:text-primary/60 transition-colors pointer-events-none">
                            <List className="w-full h-full" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex-1 overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="flex flex-col items-center gap-4">
                            <Loader2 className="h-12 w-12 animate-spin text-primary opacity-50" />
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary animate-pulse">Sincronizando Dados...</p>
                        </div>
                    </div>
                ) : view === "kanban" ? (
                    <KanbanBoard leads={filteredLeads} setLeads={setLeads} />
                ) : (
                    <ListView leads={filteredLeads} />
                )}
            </div>
        </div>
    )
}
