"use server"

import { sendWhatsAppMessage } from "@/lib/evolutionApi"

export async function submitWhatsAppAction(formData: FormData) {
    const number = formData.get("number")?.toString()
    const text = formData.get("text")?.toString()

    if (!number || !text) {
        return { success: false, error: "Número e texto são obrigatórios." }
    }

    try {
        await sendWhatsAppMessage({ number, text })
        return { success: true, message: "Mensagem enviada com sucesso!" }
    } catch (error: any) {
        return { success: false, error: error.message || "Erro ao enviar a mensagem." }
    }
}
