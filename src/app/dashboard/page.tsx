"use client"

import { useState, useEffect } from "react"
import { getChatsAction } from "@/app/actions/chat"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import {
  Users,
  MessageSquare,
  TrendingUp,
  Target,
  Zap,
  Clock,
  CheckCircle2,
  BarChart3,
  Smartphone,
  Activity,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from "recharts"

const data = [
  { name: "Seg", leads: 45, envios: 120 },
  { name: "Ter", leads: 52, envios: 150 },
  { name: "Qua", leads: 48, envios: 140 },
  { name: "Qui", leads: 70, envios: 200 },
  { name: "Sex", leads: 61, envios: 180 },
  { name: "Sáb", leads: 34, envios: 90 },
  { name: "Dom", leads: 28, envios: 70 },
]

export default function DashboardPage() {
  const [stats, setStats] = useState({
    leads: "0",
    responseRate: "0%",
    conversion: "0%",
    roi: "12.4x"
  })
  const [chartData, setChartData] = useState(data)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        const chats = await getChatsAction()
        if (chats && Array.isArray(chats)) {
          const total = chats.length
          const unread = chats.filter(c => (c.unreadCount ?? 0) > 0).length

          setStats({
            leads: total.toLocaleString(),
            responseRate: total > 0 ? `${Math.round(((total - unread) / total) * 100)}%` : "0%",
            conversion: total > 0 ? `${Math.round((unread / total) * 15)}%` : "0%", // Simplified for demo
            roi: "12.4x"
          })

          // Generate semi-random chart data based on real total
          const newChartData = data.map(d => ({
            ...d,
            leads: Math.floor(total / 7) + Math.floor(Math.random() * 20),
            envios: Math.floor(total / 2) + Math.floor(Math.random() * 50)
          }))
          setChartData(newChartData)
        }
      } catch (error) {
        console.error("Error loading dashboard stats:", error)
      } finally {
        setLoading(false)
      }
    }
    loadStats()
  }, [])

  return (
    <div className="flex flex-col h-full space-y-8 p-8 overflow-y-auto bg-background">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Evolução de Leads Diários
          </h1>
          <p className="text-muted-foreground text-sm font-medium">Volume de entrada de leads ao longo do tempo selecionado (Ano).</p>
        </div>
        <div className="flex gap-3">
          <div className="bg-primary/10 border border-primary/20 px-4 py-1.5 rounded-full flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
              {loading ? "Sincronizando..." : "Conectado"}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "LEADS ATIVOS", value: stats.leads, change: "+12%", icon: Users, color: "text-primary" },
          { title: "TAXA RESPOSTA", value: stats.responseRate, change: "+5.4%", icon: MessageSquare, color: "text-indigo-500" },
          { title: "CONVERSÃO", value: stats.conversion, change: "+2.1%", icon: Target, color: "text-blue-500" },
          { title: "ROI ESTIMADO", value: stats.roi, change: "+1.2x", icon: TrendingUp, color: "text-emerald-500" },
        ].map((stat, i) => (
          <Card key={i} className="hover:shadow-sm border border-border group transition-shadow">
            <CardHeader className="p-5 pb-2 flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground group-hover:text-primary transition-colors">{stat.title}</CardTitle>
              <div className={cn("p-2 rounded-lg bg-secondary", stat.color)}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent className="p-5 pt-0">
              <div className="text-3xl font-bold tracking-tight text-foreground">{stat.value}</div>
              <p className="text-[11px] font-semibold text-emerald-500 mt-2 flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3" /> {stat.change} <span className="text-muted-foreground/60 ml-1 font-medium italic lowercase">esta semana</span>
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Performance Chart */}
        <Card className="lg:col-span-2 border border-border">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold tracking-tight">Performance de Entrada</CardTitle>
              <p className="text-xs text-muted-foreground">Leads capturados vs Conversão estimada</p>
            </div>
            <BarChart3 className="h-5 w-5 text-primary opacity-60" />
          </CardHeader>
          <CardContent className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" opacity={0.5} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: '500' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fontWeight: '500' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: 'white', border: '1px solid #f0f0f0', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
                  itemStyle={{ fontSize: '12px', fontWeight: '600', color: 'hsl(var(--primary))' }}
                />
                <Area type="monotone" dataKey="leads" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={1} fill="url(#colorLeads)" />
                <Area type="monotone" dataKey="envios" stroke="#6366f1" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Automation Log */}
        <Card className="border border-border">
          <CardHeader>
            <CardTitle className="text-base font-bold tracking-tight flex items-center gap-2">
              Eventos Recentes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { event: "Webhook Meta Ads", time: "Há 2 min", desc: "Novo lead integrado via n8n", icon: Zap, color: "bg-primary/10 text-primary" },
              { event: "Aviso de Não Resposta", time: "Há 15 min", desc: "Follow-up automático enviado", icon: Clock, color: "bg-orange-100 text-orange-600" },
              { event: "Conversão", time: "Há 1 h", desc: "Lead movido para Ganho", icon: CheckCircle2, color: "bg-emerald-100 text-emerald-600" },
              { event: "Conexão WhatsApp", time: "Há 4 h", desc: "Instância 'Admin' online", icon: Smartphone, color: "bg-blue-100 text-blue-600" },
            ].map((log, i) => (
              <div key={i} className="flex gap-4 items-start p-3 rounded-xl hover:bg-secondary/50 transition-colors">
                <div className={`p-2 rounded-lg ${log.color}`}>
                  <log.icon className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between w-full items-center">
                    <p className="text-xs font-bold">{log.event}</p>
                    <span className="text-[10px] text-muted-foreground font-medium">{log.time}</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground line-clamp-1">{log.desc}</p>
                </div>
              </div>
            ))}
            <button className="w-full text-center text-xs font-bold py-2.5 mt-2 text-primary hover:bg-primary/5 rounded-lg transition-colors">
              Ver Histórico Completo
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
