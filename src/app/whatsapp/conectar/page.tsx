"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Loader2, QrCode, RefreshCw, CheckCircle2, Smartphone, ShieldCheck, Zap, Globe } from "lucide-react"
import { createInstanceAction, getQrCodeAction, getConnectionStateAction } from "@/app/actions/whatsapp-connection"
import { toast } from "sonner"

export default function ConectarPage() {
    const [instanceName, setInstanceName] = useState(process.env.NEXT_PUBLIC_EVOLUTION_INSTANCE || "Thyayro")
    const [qrCode, setQrCode] = useState<string | null>(null)
    const [status, setStatus] = useState<"idle" | "loading" | "connecting" | "connected" | "error">("idle")
    const [countdown, setCountdown] = useState(0)

    const startConnection = async () => {
        if (!instanceName) {
            toast.error("Insira o nome da instância, Comandante!")
            return
        }

        setStatus("loading")
        try {
            await createInstanceAction(instanceName)
            const qrRes = await getQrCodeAction(instanceName)

            if (qrRes.success && qrRes.data?.base64) {
                setQrCode(qrRes.data.base64)
                setStatus("connecting")
                setCountdown(40)
            } else {
                const stateRes = await getConnectionStateAction(instanceName)
                if (stateRes.success && stateRes.data?.instance?.state === "open") {
                    setStatus("connected")
                } else {
                    setStatus("error")
                    toast.error("Falha na varredura do QR Code. Tente reiniciar.")
                }
            }
        } catch (error) {
            console.error(error)
            setStatus("error")
        }
    }

    useEffect(() => {
        let timer: NodeJS.Timeout
        if (status === "connecting" && countdown > 0) {
            timer = setTimeout(() => setCountdown(prev => prev - 1), 1000)
        } else if (countdown === 0 && status === "connecting") {
            startConnection()
        }
        return () => clearTimeout(timer)
    }, [countdown, status])

    useEffect(() => {
        let interval: NodeJS.Timeout
        if (status === "connecting") {
            interval = setInterval(async () => {
                const res = await getConnectionStateAction(instanceName)
                if (res.success && res.data?.instance?.state === "open") {
                    setStatus("connected")
                    setQrCode(null)
                    clearInterval(interval)
                    toast.success("Hiperespaço conectado!")
                }
            }, 5000)
        }
        return () => clearInterval(interval)
    }, [status, instanceName])

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 relative">
            {/* Background Accent */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

            <div className="w-full max-w-lg space-y-10 relative z-10">
                <div className="text-center space-y-4">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl glass neon-gold mb-2 rotate-3 hover:rotate-0 transition-transform duration-500">
                        <Smartphone className="h-10 w-10 text-primary" />
                    </div>
                    <h1 className="text-4xl font-black tracking-[0.1em] text-foreground uppercase font-heading italic">
                        PONTE DE COMANDO
                    </h1>
                    <p className="text-muted-foreground text-sm font-bold uppercase tracking-widest max-w-sm mx-auto opacity-70">
                        Sincronize sua frequência de WhatsApp para iniciar o disparo.
                    </p>
                </div>

                <Card className="glass neon-gold shadow-2xl overflow-hidden relative border-primary/20">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

                    <CardHeader className="text-center pb-2">
                        <CardTitle className="text-lg font-black uppercase tracking-widest text-primary/90">Sincronização de Instância</CardTitle>
                        <CardDescription className="text-[10px] font-bold uppercase tracking-tighter opacity-50">Autenticação via Evolution API</CardDescription>
                    </CardHeader>

                    <CardContent className="space-y-8 p-8">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary/70 ml-1">Identificador da Nave</label>
                            <Input
                                placeholder="Ex: CowboyAdmin"
                                value={instanceName}
                                onChange={(e) => setInstanceName(e.target.value)}
                                disabled={status === "loading" || status === "connecting"}
                                className="h-12 bg-background/20 border-primary/10 focus:border-primary/50 text-base font-bold tracking-tight rounded-xl"
                            />
                        </div>

                        {status === "idle" || status === "error" || status === "connected" || status === "loading" ? (
                            <div className="flex flex-col items-center py-6 space-y-6">
                                {status === "connected" ? (
                                    <div className="flex flex-col items-center space-y-4 animate-in zoom-in duration-500">
                                        <div className="relative">
                                            <div className="absolute -inset-4 bg-green-500/20 rounded-full blur-xl animate-pulse" />
                                            <CheckCircle2 className="h-20 w-20 text-green-500 relative" />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-xl font-black uppercase tracking-widest text-green-500">CONECTADO</p>
                                            <p className="text-[10px] font-bold uppercase opacity-50 mt-1">Sinal estável no hiperespaço</p>
                                        </div>
                                        <Button
                                            variant="outline"
                                            onClick={() => setStatus("idle")}
                                            className="mt-4 border-primary/20 hover:bg-primary/10 text-[10px] font-black uppercase tracking-widest h-10 px-6"
                                        >
                                            Trocar Instância
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        className="w-full h-14 text-sm font-black uppercase tracking-[0.2em] neon-gold-shadow-md hover:neon-gold-shadow-lg transition-all rounded-xl relative group overflow-hidden"
                                        onClick={startConnection}
                                        disabled={status === "loading"}
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 to-primary group-hover:scale-105 transition-transform" />
                                        <div className="relative flex items-center justify-center">
                                            {status === "loading" ? (
                                                <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                                            ) : (
                                                <QrCode className="mr-3 h-5 w-5" />
                                            )}
                                            {status === "loading" ? "INICIALIZANDO..." : "ABRIR PORTAL QR"}
                                        </div>
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center space-y-8 pt-2 animate-in fade-in zoom-in duration-700">
                                {qrCode ? (
                                    <div className="relative p-6 bg-white rounded-2xl white-glow group">
                                        <div className="absolute -inset-2 bg-gradient-to-r from-primary to-accent rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                                        <img
                                            src={qrCode}
                                            alt="WhatsApp QR Code"
                                            className="relative w-64 h-64 rounded-lg object-contain"
                                        />
                                        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 bg-primary text-black text-[10px] font-black px-4 py-1.5 rounded-full shadow-2xl border-2 border-black tracking-widest">
                                            VÁLIDO POR: {countdown}S
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center w-64 h-64 glass rounded-2xl gap-4">
                                        <Loader2 className="h-10 w-10 animate-spin text-primary" />
                                        <p className="text-[10px] font-black uppercase tracking-widest text-primary/60">Gerando Código...</p>
                                    </div>
                                )}

                                <div className="text-center space-y-3">
                                    <p className="text-xs font-black uppercase tracking-[0.1em]">Escaneie o código no WhatsApp</p>
                                    <div className="flex justify-center gap-6 opacity-60">
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="h-1 w-1 rounded-full bg-primary" />
                                            <span className="text-[8px] font-bold uppercase">Configurações</span>
                                        </div>
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="h-1 w-1 rounded-full bg-primary" />
                                            <span className="text-[8px] font-bold uppercase">Aparelhos</span>
                                        </div>
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="h-1 w-1 rounded-full bg-primary" />
                                            <span className="text-[8px] font-bold uppercase">Conectar</span>
                                        </div>
                                    </div>
                                </div>

                                <Button
                                    variant="ghost"
                                    onClick={() => setStatus("idle")}
                                    className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-destructive transition-colors group"
                                >
                                    <RefreshCw className="mr-2 h-3 w-3 group-hover:rotate-180 transition-transform duration-500" />
                                    Reiniciar Varredura
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>

                <div className="grid grid-cols-3 gap-6">
                    {[
                        { label: "SEGURANÇA", desc: "END-TO-END", icon: ShieldCheck },
                        { label: "VELOCIDADE", desc: "REAL-TIME", icon: Zap },
                        { label: "ALCANCE", desc: "GALÁCTICO", icon: Globe }
                    ].map((item, i) => (
                        <div key={i} className="flex flex-col items-center text-center space-y-1 group">
                            <div className="p-2 rounded-lg bg-primary/5 group-hover:bg-primary/20 transition-colors">
                                <item.icon className="h-4 w-4 text-primary" />
                            </div>
                            <p className="text-[9px] font-black text-foreground tracking-widest uppercase">{item.label}</p>
                            <p className="text-[8px] font-bold text-muted-foreground uppercase opacity-60">{item.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
