"use server"

import { getChats, getMessages, sendWhatsAppMessage } from "@/lib/evolutionApi"
import { createClient } from "@/lib/supabase/server"

export async function renameContactAction(remoteJid: string, newName: string) {
    try {
        const supabase = await createClient()
        const number = remoteJid.split('@')[0]

        // Upsert based on id_whatsapp
        const { error } = await supabase
            .from('clientes')
            .upsert({
                id_whatsapp: number,
                nome: newName
            }, {
                onConflict: 'id_whatsapp'
            })

        if (error) throw error
        return { success: true }
    } catch (error: any) {
        console.error("Erro ao renomear contato:", error)
        return { success: false, error: error.message }
    }
}

export async function getChatsAction() {
    try {
        const data = await getChats()
        const chats = Array.isArray(data) ? data : (data.records || [])

        const supabase = await createClient()
        const { data: dbClients } = await supabase
            .from('clientes')
            .select('id_whatsapp, nome')

        const nameMap = new Map(dbClients?.map(c => [c.id_whatsapp, c.nome]) || [])

        return chats.map((c: any) => {
            const remoteJid = c.id || c.remoteJid;
            const number = remoteJid?.split('@')[0] || '';

            // Priority:
            // 1. CRM/Supabase Name (Saved by user)
            // 2. Evolution 'name' (Usually contact name or group name)
            // 3. Evolution 'pushName' (WhatsApp profile name)
            // 4. Formatted Number (Last resort)

            let displayName = nameMap.get(number) || c.name || c.pushName;

            // If displayName is just a JID or too long without spaces, fallback to number
            if (!displayName || displayName === remoteJid || /^[a-z0-9]{20,}/.test(displayName)) {
                displayName = number;
            }

            return {
                remoteJid,
                pushName: displayName,
                profilePicUrl: c.profilePicUrl || c.profilePictureUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=7b61ff&color=fff`,
                conversationTimestamp: c.updatedAt ? Math.floor(new Date(c.updatedAt).getTime() / 1000) : (c.conversationTimestamp || 0),
                unreadCount: c.unreadCount || 0,
                isGroup: remoteJid?.endsWith('@g.us'),
                lastMessage: c.lastMessage?.message?.conversation || c.lastMessage?.message?.extendedTextMessage?.text || ""
            };
        })
    } catch (error) {
        console.error("Erro ao buscar conversas:", error)
        return []
    }
}

export async function fetchMessagesAction(remoteJid: string) {
    if (!remoteJid) return { success: false, error: "JID inválido" }

    try {
        const data = await getMessages(remoteJid)
        // Evolution API geralmente retorna { messages: { records: [] } } ou um Array direto 
        const records = data?.messages?.records || data?.records || (Array.isArray(data) ? data : [])
        let messages = Array.isArray(records) ? records : []

        // Filtro rigoroso local para resolver o problema de chat "geral" (evitar mistura de mensagens)
        messages = messages.filter(msg => {
            const msgJid = msg.key?.remoteJid || msg.remoteJid
            return msgJid === remoteJid || msg.key?.remoteJid?.includes(remoteJid)
        })

        messages = messages.reverse() // Mais antigas primeiro

        return { success: true, data: messages }
    } catch (error: any) {
        return { success: false, error: error.message || "Erro ao buscar mensagens" }
    }
}

export async function sendMessageAction(remoteJid: string, text: string) {
    try {
        const response = await sendWhatsAppMessage({ number: remoteJid, text })
        return { success: true, data: response }
    } catch (error: any) {
        return { success: false, error: error.message || "Erro ao enviar mensagem" }
    }
}

export async function sendBulkMessageAction(numbers: string[], message: string, delaySeconds: number) {
    const results = { success: 0, fail: 0, total: numbers.length }

    for (const number of numbers) {
        try {
            await sendWhatsAppMessage({ number, text: message })
            results.success++

            // Wait for delay
            if (numbers.indexOf(number) < numbers.length - 1) {
                await new Promise(resolve => setTimeout(resolve, delaySeconds * 1000))
            }
        } catch (error) {
            results.fail++
        }
    }

    return results
}
