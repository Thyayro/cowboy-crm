export interface EvoChat {
    id: string
    remoteJid: string
    name?: string
    pushName?: string
    lastMessage?: string
    lastMessageTimestamp?: number
    unreadCount?: number
    profilePicUrl?: string
}

export interface EvoMessage {
    id: string
    remoteJid: string
    fromMe: boolean
    pushName?: string
    messageType?: string
    text?: string
    timestamp: number
}

export interface ChatItem {
    remoteJid: string
    pushName?: string
    profilePicUrl?: string
    conversationTimestamp?: number
    unreadCount?: number
    isGroup?: boolean
    isFavorite?: boolean
    isUnreadManual?: boolean
    lastMessage?: string
}

export interface ChatMessage {
    key: {
        fromMe: boolean
        id: string
    }
    message?: {
        conversation?: string
        extendedTextMessage?: { text: string }
        imageMessage?: { mimetype: string; base64?: string; caption?: string }
        videoMessage?: { mimetype: string; base64?: string; caption?: string }
        audioMessage?: { mimetype: string; base64?: string; ptt?: boolean }
        documentMessage?: { mimetype: string; base64?: string; title?: string; fileName?: string; fileLength?: string }
    }
    messageTimestamp?: number
    pushName?: string
    status?: string
    messageType?: string
}
