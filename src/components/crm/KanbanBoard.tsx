"use client"

import { Lead, BoardColumn } from "@/types/crm"
import { DragDropContext, Droppable, Draggable, DropResult } from "@hello-pangea/dnd"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MessageSquare, ExternalLink } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const COLUMNS: BoardColumn[] = [
    { id: 'lead_campanha', title: 'LEAD DE CAMPANHA' },
    { id: 'pre_atendimento', title: 'PRÉ-ATENDIMENTO' },
    { id: 'responderam', title: 'RESPONDERAM' },
    { id: 'nao_responderam', title: 'NÃO RESPONDERAM' },
    { id: 'agendado', title: 'AGENDADO' },
    { id: 'pos_venda', title: 'PÓS-VENDA' },
]

interface KanbanBoardProps {
    leads: Lead[]
    setLeads: React.Dispatch<React.SetStateAction<Lead[]>>
}

export function KanbanBoard({ leads, setLeads }: KanbanBoardProps) {
    const onDragEnd = (result: DropResult) => {
        const { destination, source, draggableId } = result

        if (!destination) return

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return
        }

        const updatedLeads = leads.map(lead => {
            if (lead.id === draggableId) {
                return { ...lead, status: destination.droppableId as Lead['status'] }
            }
            return lead
        })

        setLeads(updatedLeads)
    }

    return (
        <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex gap-4 h-full pb-4 overflow-x-auto scrollbar-hide">
                {COLUMNS.map(column => {
                    const columnLeads = leads.filter(lead => lead.status === column.id)

                    return (
                        <div key={column.id} className="flex flex-col min-w-[320px] max-w-[320px] h-full shrink-0 group/column">
                            <div className="mb-4 flex items-center justify-between px-2">
                                <h3 className="font-bold text-xs tracking-[0.2em] text-muted-foreground group-hover/column:text-primary transition-colors uppercase">{column.title}</h3>
                                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 font-black">{columnLeads.length}</Badge>
                            </div>

                            <Droppable droppableId={column.id}>
                                {(provided, snapshot) => (
                                    <div
                                        {...provided.droppableProps}
                                        ref={provided.innerRef}
                                        className={cn(
                                            "flex-1 rounded-md p-2 border transition-colors duration-300",
                                            snapshot.isDraggingOver ? "bg-primary/5 border-primary/30" : "bg-black/20 border-white/5"
                                        )}
                                    >
                                        <div className="flex flex-col gap-2 min-h-[150px]">
                                            {columnLeads.map((lead, index) => (
                                                <Draggable key={lead.id} draggableId={lead.id} index={index}>
                                                    {(provided, snapshot) => (
                                                        <Card
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            className={cn(
                                                                "group relative overflow-hidden transition-all duration-500 hover:scale-[1.02] border-primary/10",
                                                                snapshot.isDragging
                                                                    ? "z-50 neon-gold-shadow-lg border-primary bg-primary/20 rotate-1 scale-105"
                                                                    : "glass-void hover:neon-gold shadow-2xl"
                                                            )}
                                                        >
                                                            {/* Tactical Scanner Effect */}
                                                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 group-hover:top-full transition-all duration-[2000ms] pointer-events-none" />

                                                            {/* Side Accent */}
                                                            <div className={cn(
                                                                "absolute top-0 left-0 w-1 h-full transition-all duration-500",
                                                                snapshot.isDragging ? "bg-primary glow-accent" : "bg-primary/20 group-hover:bg-primary group-hover:glow-accent"
                                                            )} />

                                                            <CardHeader className="p-4 pb-2 relative z-10">
                                                                <div className="flex justify-between items-start">
                                                                    <div className="flex gap-4">
                                                                        {/* Advanced Avatar */}
                                                                        <div className="relative group/avatar">
                                                                            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/30 to-black flex items-center justify-center border border-primary/20 group-hover:border-primary/60 transition-all duration-500 overflow-hidden relative">
                                                                                {lead.profilePicUrl ? (
                                                                                    <Image src={lead.profilePicUrl} alt={lead.name} fill className="object-cover group-hover:scale-110 transition-transform duration-500" />
                                                                                ) : (
                                                                                    <span className="text-sm font-black text-primary drop-glow-gold-sm">{lead.name.substring(0, 2).toUpperCase()}</span>
                                                                                )}
                                                                                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                                            </div>

                                                                            {/* Live Status Pulse */}
                                                                            <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-black rounded-full border border-primary/20 flex items-center justify-center shadow-lg">
                                                                                <div className="h-2 w-2 bg-accent rounded-full animate-pulse glow-accent" />
                                                                            </div>
                                                                        </div>

                                                                        <div className="min-w-0 pt-0.5">
                                                                            <div className="flex items-center gap-2 mb-0.5">
                                                                                <CardTitle className="text-sm font-black truncate font-heading tracking-wide text-foreground/90 group-hover:text-primary transition-colors text-white">
                                                                                    {lead.name}
                                                                                </CardTitle>
                                                                                {lead.amount && (
                                                                                    <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                                                                                )}
                                                                            </div>
                                                                            <div className="flex items-center gap-2">
                                                                                <p className="text-[10px] uppercase font-bold text-muted-foreground/60 tracking-wider">
                                                                                    ID: {lead.phone}
                                                                                </p>
                                                                                <Badge variant="outline" className="h-3.5 px-1 text-[8px] border-primary/10 bg-primary/5 text-primary/60 font-black tracking-tighter uppercase font-mono">HQ-SIG</Badge>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                    <div className="flex gap-1 items-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-2 group-hover:translate-x-0">
                                                                        {(lead.unreadCount ?? 0) > 0 && (
                                                                            <Badge className="bg-rose-500 text-white border-none h-5 px-1.5 animate-bounce glow-rose">
                                                                                {lead.unreadCount}
                                                                            </Badge>
                                                                        )}
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                                                            title="Marcar como lida"
                                                                        >
                                                                            <MessageSquare className="h-4 w-4" />
                                                                        </Button>
                                                                        <Link href={`/chat?jid=${lead.id}`}>
                                                                            <div className="p-2 rounded-lg bg-primary/5 hover:bg-primary/20 hover:text-primary transition-all cursor-pointer border border-transparent hover:border-primary/20">
                                                                                <ExternalLink className="h-4 w-4" />
                                                                            </div>
                                                                        </Link>
                                                                    </div>
                                                                </div>

                                                                <div className="mt-3 flex gap-2">
                                                                    <div className="h-[1px] flex-1 bg-gradient-to-r from-primary/30 to-transparent" />
                                                                    <span className="text-[8px] font-black text-primary/40 uppercase tracking-[0.2em] whitespace-nowrap font-mono">MISSION DATA</span>
                                                                </div>
                                                            </CardHeader>

                                                            <CardContent className="p-4 pt-1 flex flex-col gap-4 relative z-10">
                                                                {lead.lastMessage && (
                                                                    <div className="glass-frost rounded-lg p-3 border-primary/5 group-hover:border-primary/20 transition-all relative overflow-hidden">
                                                                        <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] scanlines pointer-events-none" />
                                                                        <p className="text-[11px] line-clamp-2 text-muted-foreground/90 font-medium leading-relaxed italic">
                                                                            "{lead.lastMessage}"
                                                                        </p>
                                                                    </div>
                                                                )}

                                                                <div className="flex justify-between items-end">
                                                                    <div className="flex flex-col gap-1">
                                                                        <span className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-widest font-mono">Valor Estimado</span>
                                                                        {lead.amount ? (
                                                                            <span className="text-xs font-black text-primary tracking-wider drop-shadow-sm font-mono">
                                                                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(lead.amount)}
                                                                            </span>
                                                                        ) : (
                                                                            <span className="text-[10px] font-bold text-muted-foreground/30 uppercase font-mono">Calculando...</span>
                                                                        )}
                                                                    </div>

                                                                    <div className="flex items-center gap-3">
                                                                        <div className="flex flex-col items-end gap-1">
                                                                            <span className="text-[8px] font-black text-muted-foreground/40 uppercase tracking-widest font-mono">Sincronizado</span>
                                                                            <span className="text-[9px] font-bold text-muted-foreground/60 uppercase tracking-tighter font-mono">
                                                                                {new Date(lead.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                                            </span>
                                                                        </div>
                                                                        <Link href={`/chat?jid=${lead.id}`}>
                                                                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg bg-primary/5 hover:bg-primary hover:text-black transform active:scale-95 transition-all border border-primary/10">
                                                                                <ExternalLink className="h-3.5 w-3.5" />
                                                                            </Button>
                                                                        </Link>
                                                                    </div>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    )}
                                                </Draggable>
                                            ))}
                                            {provided.placeholder}
                                        </div>
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    )
                })}
            </div>
        </DragDropContext>
    )
}
