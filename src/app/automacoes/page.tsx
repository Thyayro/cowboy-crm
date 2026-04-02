"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Clock, Plus, Trash2, Save, Play, Pause, Zap, MessageSquare } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { toast } from "sonner"

interface FollowupRule {
    id: string
    hours: number
    message: string
    active: boolean
}

export default function AutomacoesPage() {
    const [rules, setRules] = useState<FollowupRule[]>([
        { id: "1", hours: 24, message: "Olá {nome}, ainda tem interesse no consórcio? Estamos com uma taxa promocional hoje!", active: true },
        { id: "2", hours: 48, message: "Oi {nome}, não tive seu retorno. Quer que eu te ligue para tirar dúvidas?", active: false }
    ])

    const [newRule, setNewRule] = useState({ hours: 12, message: "" })

    const addRule = () => {
        if (!newRule.message) return toast.error("A mensagem não pode estar vazia")
        const rule: FollowupRule = {
            id: Date.now().toString(),
            hours: newRule.hours,
            message: newRule.message,
            active: true
        }
        setRules([...rules, rule])
        setNewRule({ hours: 12, message: "" })
        toast.success("Regra de follow-up adicionada!")
    }

    const deleteRule = (id: string) => {
        setRules(rules.filter(r => r.id !== id))
        toast.info("Regra removida")
    }

    const toggleRule = (id: string) => {
        setRules(rules.map(r => r.id === id ? { ...r, active: !r.active } : r))
    }

    return (
        <div className="p-8 h-full space-y-6 overflow-y-auto bg-gray-50/50 dark:bg-transparent">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Automações de Venda</h1>
                    <p className="text-muted-foreground">Configure réguas de relacionamento automáticas para seus leads.</p>
                </div>
                <Badge variant="outline" className="px-3 py-1 bg-primary/10 text-primary border-primary/20 flex gap-2 items-center">
                    <Zap className="w-4 h-4 fill-primary" /> Engine: Ativa
                </Badge>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Nova Régua de Follow-up</CardTitle>
                            <CardDescription>Defina quando o sistema deve enviar uma mensagem automática.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex gap-4 items-end">
                                <div className="space-y-2 flex-1">
                                    <label className="text-sm font-medium flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-primary" /> Horas sem resposta
                                    </label>
                                    <Input
                                        type="number"
                                        value={newRule.hours}
                                        onChange={e => setNewRule({ ...newRule, hours: Number(e.target.value) })}
                                        placeholder="Ex: 24"
                                    />
                                </div>
                                <Button onClick={addRule} className="gap-2">
                                    <Plus className="w-4 h-4" /> Adicionar Regra
                                </Button>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">Mensagem da Automação</label>
                                <Textarea
                                    value={newRule.message}
                                    onChange={e => setNewRule({ ...newRule, message: e.target.value })}
                                    placeholder="Olá {nome}, percebi que ainda não conversamos..."
                                    className="min-h-[100px]"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-4">
                        <h2 className="text-lg font-semibold flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-primary" /> Réguas Ativas
                        </h2>
                        {rules.length === 0 ? (
                            <p className="text-sm text-muted-foreground italic">Nenhuma régua configurada ainda.</p>
                        ) : (
                            rules.map(rule => (
                                <Card key={rule.id} className={!rule.active ? "opacity-60 bg-muted/50" : ""}>
                                    <CardContent className="p-4 flex justify-between items-center">
                                        <div className="space-y-1 flex-1">
                                            <div className="flex items-center gap-2">
                                                <Badge variant="secondary" className="font-mono">{rule.hours}h</Badge>
                                                <span className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Sem Resposta</span>
                                            </div>
                                            <p className="text-sm line-clamp-2">{rule.message}</p>
                                        </div>
                                        <div className="flex items-center gap-4 ml-6">
                                            <Switch checked={rule.active} onCheckedChange={() => toggleRule(rule.id)} />
                                            <Button variant="ghost" size="icon" onClick={() => deleteRule(rule.id)} className="text-red-500 hover:text-red-600 hover:bg-red-50/10">
                                                <Trash2 className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))
                        )}
                    </div>
                </div>

                <div className="space-y-6">
                    <Card className="bg-primary/5 border-primary/20">
                        <CardHeader>
                            <CardTitle className="text-md">Como funciona?</CardTitle>
                        </CardHeader>
                        <CardContent className="text-xs text-muted-foreground space-y-4">
                            <p>
                                1. O Cowboy CRM monitora cada conversa no WhatsApp.
                            </p>
                            <p>
                                2. Se a última mensagem for da sua empresa e o lead não responder dentro do prazo (ex: 24h), a regra é disparada.
                            </p>
                            <p>
                                3. O sistema usa a <strong>Evolution API</strong> para enviar a mensagem de forma nativa.
                            </p>
                            <p>
                                <strong>Importante:</strong> Se o lead responder, o cronômetro é zerado automaticamente.
                            </p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-md">Estatísticas (Hoje)</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex justify-between items-center text-sm">
                                <span>Leads Monitorados</span>
                                <span className="font-bold">142</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span>Mensagens Enviadas</span>
                                <span className="font-bold text-primary">12</span>
                            </div>
                            <div className="flex justify-between items-center text-sm">
                                <span>Taxa de Reativação</span>
                                <span className="font-bold text-green-500">24%</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
