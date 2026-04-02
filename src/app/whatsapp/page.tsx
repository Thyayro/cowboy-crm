"use client"

import { useState } from "react"
import { submitWhatsAppAction } from "@/app/actions/whatsapp"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

export default function WhatsAppPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message?: string; error?: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)

    const formData = new FormData(e.currentTarget)

    try {
      const response = await submitWhatsAppAction(formData)
      setResult(response)
      if (response.success) {
        (e.target as HTMLFormElement).reset()
      }
    } catch (err: any) {
      setResult({ success: false, error: err.message || "Erro desconhecido." })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 h-full flex flex-col items-center justify-center">
      <Card className="w-full max-w-md">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Enviar WhatsApp</CardTitle>
            <CardDescription>
              Teste de envio de mensagem pela Evolution API.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result && (
              <div className={`p-3 rounded-md text-sm ${result.success ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                {result.success ? result.message : result.error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="number">Número do WhatsApp (Apenas Números)</Label>
              <div className="text-xs text-muted-foreground mb-2">
                Formato exigido: Código do País (55) + DDD + Número. Exemplo: <strong>5511999999999</strong>. <br />
                Não utilize +, espaços ou traços.
              </div>
              <Input
                id="number"
                name="number"
                placeholder="5511999999999"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="text">Mensagem</Label>
              <Input
                id="text"
                name="text"
                placeholder="Sua mensagem..."
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Enviando..." : "Enviar Mensagem"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
