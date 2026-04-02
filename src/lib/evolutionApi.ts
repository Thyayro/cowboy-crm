/**
 * Client service for Evolution API
 */


interface SendMessageOptions {
    number: string
    text: string
}

export async function sendWhatsAppMessage({ number, text }: SendMessageOptions) {
    const apiUrl = process.env.EVOLUTION_API_URL
    const apiKey = process.env.EVOLUTION_API_KEY
    const instance = process.env.EVOLUTION_INSTANCE

    if (!apiUrl || !apiKey || !instance) {
        throw new Error('As variáveis de ambiente EVOLUTION_API não estão configuradas corretamente. Reinicie o servidor se você as acabou de adicionar.')
    }

    const endpoint = `${apiUrl}/message/sendText/${instance}`

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': apiKey
            },
            body: JSON.stringify({
                number,
                text // Evo v2 usa a raiz 'text'. Evo v1 usava 'textMessage: { text }'
            })
        })

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}))
            console.error('Evolution API Error Details:', JSON.stringify(errorData, null, 2))

            // Tenta pegar a mensagem de erro específica do Class Validator do NestJS (Evo API)
            let errorMessage = `Failed to send message: ${response.status}`
            if (errorData.message && Array.isArray(errorData.message)) {
                errorMessage = errorData.message.join(', ')
            } else if (errorData.message) {
                errorMessage = errorData.message
            } else if (errorData.response && Array.isArray(errorData.response.message)) {
                errorMessage = errorData.response.message.join(', ')
            }

            throw new Error(errorMessage)
        }

        return await response.json()
    } catch (error) {
        console.error('Failed to send WhatsApp message via Evolution API', error)
        throw error
    }
}

export async function getChats() {
    const apiUrl = process.env.EVOLUTION_API_URL
    const apiKey = process.env.EVOLUTION_API_KEY
    const instance = process.env.EVOLUTION_INSTANCE

    if (!apiUrl || !apiKey || !instance) {
        throw new Error('Evolution API credentials missing')
    }

    const endpoint = `${apiUrl}/chat/findChats/${instance}`

    try {
        const response = await fetch(endpoint, {
            method: 'POST', // Geralmente POST ou GET sem body
            headers: {
                'Content-Type': 'application/json',
                'apikey': apiKey
            },
            body: JSON.stringify({}) // Sem paginação complexa no início
        })

        if (!response.ok) {
            throw new Error(`Failed to get chats: ${response.status}`)
        }

        return await response.json()
    } catch (error) {
        console.error('Failed to fetch chats:', error)
        throw error
    }
}

export async function getMessages(remoteJid: string) {
    const apiUrl = process.env.EVOLUTION_API_URL
    const apiKey = process.env.EVOLUTION_API_KEY
    const instance = process.env.EVOLUTION_INSTANCE

    if (!apiUrl || !apiKey || !instance) {
        throw new Error('Evolution API credentials missing')
    }

    const endpoint = `${apiUrl}/chat/findMessages/${instance}`

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': apiKey
            },
            body: JSON.stringify({
                where: {
                    remoteJid: remoteJid
                }
            })
        })

        if (!response.ok) {
            throw new Error(`Failed to get messages: ${response.status}`)
        }

        const data = await response.json()
        // A resposta geralmente é { messages: { records: [...] } } dependendo da versão
        return data
    } catch (error) {
        console.error('Failed to fetch messages:', error)
        throw error
    }
}

export async function createInstance(instanceName: string) {
    const apiUrl = process.env.EVOLUTION_API_URL
    const apiKey = process.env.EVOLUTION_API_KEY

    if (!apiUrl || !apiKey) {
        throw new Error('Evolution API credentials missing')
    }

    const endpoint = `${apiUrl}/instance/create`

    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': apiKey
            },
            body: JSON.stringify({
                instanceName,
                token: apiKey, // Opcional: define o token da instância como a própria API Key para facilitar
                qrcode: true
            })
        })

        return await response.json()
    } catch (error) {
        console.error('Failed to create instance:', error)
        throw error
    }
}

export async function getQrCode(instanceName: string) {
    const apiUrl = process.env.EVOLUTION_API_URL
    const apiKey = process.env.EVOLUTION_API_KEY

    if (!apiUrl || !apiKey) {
        throw new Error('Evolution API credentials missing')
    }

    const endpoint = `${apiUrl}/instance/connect/${instanceName}`

    try {
        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'apikey': apiKey
            }
        })

        return await response.json()
    } catch (error) {
        console.error('Failed to get QR code:', error)
        throw error
    }
}

export async function getConnectionState(instanceName: string) {
    const apiUrl = process.env.EVOLUTION_API_URL
    const apiKey = process.env.EVOLUTION_API_KEY

    if (!apiUrl || !apiKey) {
        throw new Error('Evolution API credentials missing')
    }

    const endpoint = `${apiUrl}/instance/connectionState/${instanceName}`

    try {
        const response = await fetch(endpoint, {
            method: 'GET',
            headers: {
                'apikey': apiKey
            }
        })

        return await response.json()
    } catch (error) {
        console.error('Failed to get connection state:', error)
        throw error
    }
}
