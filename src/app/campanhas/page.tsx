"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Play, Pause, Square, RotateCcw, Users, Clock, Send, ShieldCheck, Info, CheckCircle2, Loader2 } from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getChatsAction, sendMessageAction } from "@/app/actions/chat"
import { toast } from "sonner"

export default function CampanhasPage() {
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")
  const [status, setStatus] = useState<"draft" | "running" | "paused" | "finished">("draft")
  const [targetStatus, setTargetStatus] = useState("inbox")
  const [progress, setProgress] = useState(0)
  const [delay, setDelay] = useState(15)

  const [stats, setStats] = useState({ success: 0, fail: 0, total: 0 })
  const [targetLeads, setTargetLeads] = useState<any[]>([])
  const [selectedLeadIds, setSelectedLeadIds] = useState<Set<string>>(new Set())
  const [isFetchingLeads, setIsFetchingLeads] = useState(false)

  // Anti-ban advanced settings
  const [blockSize, setBlockSize] = useState(20)
  const [blockPause, setBlockPause] = useState(5) // in minutes
  const isRunning = useRef(false)
  const statusRef = useRef<"draft" | "running" | "paused" | "finished">("draft")

  // Sync ref with state
  useEffect(() => {
    statusRef.current = status
  }, [status])

  // Load leads based on target
  useEffect(() => {
    async function loadLeads() {
      setIsFetchingLeads(true)
      try {
        if (targetStatus === "inbox") {
          const chats = await getChatsAction()
          const mapped = chats.map((c: any) => ({
            id: c.remoteJid,
            name: c.name || c.pushName || c.remoteJid.split('@')[0],
            number: c.remoteJid
          }))
          setTargetLeads(mapped)
          // Default: select all
          setSelectedLeadIds(new Set(mapped.map((l: any) => l.id)))
          setStats(prev => ({ ...prev, total: mapped.length }))
        }
      } finally {
        setIsFetchingLeads(false)
      }
    }
    loadLeads()
  }, [targetStatus])

  const toggleLead = (id: string) => {
    const newSelected = new Set(selectedLeadIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedLeadIds(newSelected)
  }

  const toggleAll = () => {
    if (selectedLeadIds.size === targetLeads.length) {
      setSelectedLeadIds(new Set())
    } else {
      setSelectedLeadIds(new Set(targetLeads.map(l => l.id)))
    }
  }

  const startCampaign = async () => {
    const leadsToProcess = targetLeads.filter(l => selectedLeadIds.has(l.id))
    if (leadsToProcess.length === 0) return toast.error("Nenhum lead selecionado")

    setStatus("running")
    isRunning.current = true
    let success = 0
    let fail = 0

    for (let i = 0; i < leadsToProcess.length; i++) {
      if (!isRunning.current) break

      // Handle Pause state
      if (statusRef.current === "paused") {
        await new Promise(resolve => {
          const checkPause = setInterval(() => {
            if (statusRef.current !== "paused" || !isRunning.current) {
              clearInterval(checkPause)
              resolve(null)
            }
          }, 500)
        })
        if (!isRunning.current) break
      }

      const lead = leadsToProcess[i]
      const personalizedMsg = message.replace(/{nome}/g, lead.name)

      try {
        const result = await sendMessageAction(lead.number, personalizedMsg)
        if (result.success) {
          success++
        } else {
          fail++
        }
      } catch (err: any) {
        fail++
      }

      const currentProgress = Math.round(((i + 1) / leadsToProcess.length) * 100)
      setProgress(currentProgress)
      setStats({ success, fail, total: leadsToProcess.length })

      // Anti-ban logic
      if (i < leadsToProcess.length - 1 && isRunning.current) {
        const currentMsgNumber = i + 1

        // Check if we hit a block limit
        if (currentMsgNumber % blockSize === 0) {
          toast.info(`Pausa de segurança: ${blockPause} min após bloco de ${blockSize} envios.`)
          await new Promise(resolve => setTimeout(resolve, blockPause * 60 * 1000))
        } else {
          // Regular individual delay
          await new Promise(resolve => setTimeout(resolve, delay * 1000))
        }
      }
    }

    if (isRunning.current) {
      setStatus("finished")
      toast.success("Campanha finalizada com sucesso!")
    }
    isRunning.current = false
  }

  const stopCampaign = () => {
    isRunning.current = false
    setStatus("draft")
    setProgress(0)
    setStats(prev => ({ ...prev, success: 0, fail: 0 }))
    toast.info("Campanha interrompida")
  }

  return (
    <div className="p-8 h-full space-y-6 overflow-y-auto">
      <div className="flex justify-between items-end">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-3xl font-bold tracking-tight font-heading neon-gold">Campanhas de Disparo</h1>
            <Badge variant="outline" className="bg-primary/10 border-primary/30 text-primary font-black animate-pulse">FRONT-END</Badge>
          </div>
          <p className="text-muted-foreground font-medium">Crie e gerencie disparos em massa com segurança anti-ban integrada.</p>
        </div>
        <div className="flex gap-2">
          <Badge variant="outline" className="px-3 py-1 border-primary/20 bg-primary/5 text-primary">
            <ShieldCheck className="w-3 h-3 mr-1" /> Anti-Ban Ativo
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Nova Campanha</CardTitle>
              <CardDescription>Configure os detalhes do seu disparo.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nome da Campanha</label>
                <Input
                  placeholder="Ex: Campanha de Consórcio Imobiliário - Março"
                  value={name}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                  disabled={status === "running"}
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium">Mensagem do Disparo</label>
                  <span className="text-[10px] text-muted-foreground uppercase py-1 px-2 bg-muted rounded">Usa {`{nome}`} para personalizar</span>
                </div>
                <Textarea
                  placeholder="Olá {nome}, tudo bem? Notei que você se interessou pelo nosso plano de consórcio..."
                  className="min-h-[150px] resize-none"
                  value={message}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setMessage(e.target.value)}
                  disabled={status === "running"}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-primary" /> Delay Unitário (seg)
                  </label>
                  <Input
                    type="number"
                    value={delay}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setDelay(Number(e.target.value))}
                    disabled={status === "running"}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-primary" /> Tam. do Bloco
                  </label>
                  <Input
                    type="number"
                    value={blockSize}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBlockSize(Number(e.target.value))}
                    disabled={status === "running"}
                    placeholder="Ex: 20"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-primary" /> Pausa entre Blocos (min)
                  </label>
                  <Input
                    type="number"
                    value={blockPause}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setBlockPause(Number(e.target.value))}
                    disabled={status === "running"}
                    placeholder="Ex: 5"
                  />
                </div>
              </div>

              <div className="pt-4 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4" /> Seleção de Leads ({selectedLeadIds.size} selecionados)
                  </h3>
                  <Button variant="ghost" size="sm" onClick={toggleAll} className="text-[10px] uppercase tracking-wider">
                    {selectedLeadIds.size === targetLeads.length ? "Desmarcar Todos" : "Selecionar Todos"}
                  </Button>
                </div>

                <div className="max-h-[300px] overflow-y-auto border rounded-lg bg-white dark:bg-black/20 p-2 space-y-1">
                  {isFetchingLeads ? (
                    <div className="flex justify-center p-4"><Loader2 className="animate-spin" /></div>
                  ) : targetLeads.length === 0 ? (
                    <p className="text-center text-xs text-muted-foreground p-4">Nenhum contato encontrado no público selecionado.</p>
                  ) : (
                    targetLeads.map((lead) => (
                      <div key={lead.id} className="flex items-center gap-3 p-2 hover:bg-muted/50 rounded transition-colors border-b border-transparent hover:border-border">
                        <input
                          type="checkbox"
                          checked={selectedLeadIds.has(lead.id)}
                          onChange={() => toggleLead(lead.id)}
                          className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-xs font-medium truncate">{lead.name}</div>
                          <div className="text-[10px] text-muted-foreground">{lead.number}</div>
                        </div>
                        <Badge variant="outline" className="text-[9px] py-0">{targetStatus}</Badge>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="py-4">
              <CardTitle className="text-sm flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" /> Dicas de Conversão
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground space-y-2 pb-4">
              <p>• Evite links diretos na primeira mensagem para diminuir risco de SPAM.</p>
              <p>• Use variáveis de personalização para aumentar a taxa de resposta em até 40%.</p>
              <p>• Configure um delay maior (15-30s) para disparos acima de 50 contatos.</p>
            </CardContent>
          </Card>
        </div>

        {/* Status & Execution */}
        <div className="space-y-6">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Status da Execução</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="flex justify-around py-6 glass rounded-xl border-primary/10">
                <div className="text-center group overflow-hidden">
                  <div className="text-4xl font-black text-green-500 group-hover:drop-glow-green transition-all">
                    {stats.success}
                  </div>
                  <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest mt-1">Enviados</div>
                </div>
                <div className="text-center border-x border-border/50 px-8 group">
                  <div className="text-4xl font-black text-red-500 group-hover:drop-glow-red transition-all">
                    {stats.fail}
                  </div>
                  <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest mt-1">Falhas</div>
                </div>
                <div className="text-center group">
                  <div className="text-4xl font-black text-foreground group-hover:drop-glow-white transition-all">
                    {stats.total}
                  </div>
                  <div className="text-[10px] font-bold text-muted-foreground/80 uppercase tracking-widest mt-1">Total</div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  <span>Progresso da Missão</span>
                  <span className="text-primary">{progress}%</span>
                </div>
                <div className="relative h-3 w-full bg-muted/30 rounded-full overflow-hidden border border-border/50">
                  <div
                    className="h-full bg-gradient-to-r from-primary/80 to-primary neon-gold-progress-bar transition-all duration-700 ease-out"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="space-y-3 pt-6">
                {status === "draft" && (
                  <Button
                    className="w-full h-14 gap-2 text-lg font-black uppercase tracking-widest neon-gold-button transition-all transform hover:scale-[1.02] active:scale-95"
                    onClick={startCampaign}
                    disabled={isFetchingLeads}
                  >
                    <Play className="w-5 h-5" /> Iniciar Disparo
                  </Button>
                )}
                {status === "running" && (
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      className="h-14 gap-2 font-bold uppercase tracking-tighter border-primary/20 hover:border-primary/50 hover:bg-primary/5"
                      onClick={() => setStatus("paused")}
                    >
                      <Pause className="w-4 h-4" /> Pausar
                    </Button>
                    <Button
                      variant="destructive"
                      className="h-14 gap-2 font-bold uppercase tracking-tighter"
                      onClick={stopCampaign}
                    >
                      <Square className="w-4 h-4" /> Parar
                    </Button>
                    <p className="col-span-2 text-[10px] text-center text-primary/70 animate-pulse mt-4 font-bold uppercase tracking-[0.2em]">
                      &gt;&gt; TRANSMISSÃO EM CURSO...
                    </p>
                  </div>
                )}
                {status === "paused" && (
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      className="h-14 gap-2 font-black uppercase tracking-widest neon-gold-button"
                      onClick={() => setStatus("running")}
                    >
                      <Play className="w-4 h-4" /> Retomar
                    </Button>
                    <Button
                      variant="destructive"
                      className="h-14 gap-2 font-bold uppercase tracking-tighter"
                      onClick={stopCampaign}
                    >
                      <Square className="w-4 h-4" /> Parar
                    </Button>
                  </div>
                )}
                {status === "finished" && (
                  <Button
                    variant="outline"
                    className="w-full h-14 gap-2 border-green-500/50 bg-green-500/5 text-green-500 font-black uppercase tracking-widest"
                    onClick={() => {
                      setStatus("draft")
                      setProgress(0)
                      setStats({ success: 0, fail: 0, total: targetLeads.length })
                    }}
                  >
                    <CheckCircle2 className="w-5 h-5 text-green-400" /> Relatório Completo
                  </Button>
                )}

                <p className="text-[10px] text-center text-muted-foreground mt-6 italic font-medium leading-relaxed">
                  O Cowboy CRM processa os envios respeitando os limites da API do WhatsApp para segurança da sua conta.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
