"use client"

import { useState, useEffect, useRef } from "react"
import { useSearchParams } from "next/navigation"
import { getChatsAction, fetchMessagesAction, sendMessageAction, renameContactAction } from "@/app/actions/chat"
import { ChatItem, ChatMessage } from "@/types/chat"
import { Search, MoreVertical, Paperclip, Smile, Send, User, Users, MessageSquare, Tag, Loader2, Mic, Square, Play, Pause, RefreshCw, UserPlus, Pencil } from "lucide-react"
import { ChatTags } from "@/components/chat/ChatTags"
import { cn } from "@/lib/utils"

export default function ClientChat() {
    const [chats, setChats] = useState<ChatItem[]>([])
    const [selectedChat, setSelectedChat] = useState<ChatItem | null>(null)
    const searchParams = useSearchParams()
    const jidParam = searchParams.get('jid')
    const [messages, setMessages] = useState<ChatMessage[]>([])
    const [inputText, setInputText] = useState("")
    const [loading, setLoading] = useState(true)
    const [showTags, setShowTags] = useState(false)
    const [contactTags, setContactTags] = useState<Record<string, string[]>>({})
    const [sending, setSending] = useState(false)
    const [isRecording, setIsRecording] = useState(false)
    const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null)
    const [audioChunks, setAudioChunks] = useState<Blob[]>([])
    const [filter, setFilter] = useState<"all" | "unread" | "favorites" | "groups" | "labels">("all")
    const [showAttachments, setShowAttachments] = useState(false)
    const [attachmentType, setAttachmentType] = useState<"image" | "document" | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (!selectedChat && chats.length > 0 && jidParam) {
            const chat = chats.find(c => c.remoteJid === jidParam)
            if (chat) setSelectedChat(chat)
        }
    }, [chats, jidParam, selectedChat])

    useEffect(() => {
        loadChats()
        const interval = setInterval(loadChats, 30000) // Poll chats every 30s
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (selectedChat) {
            loadMessages(selectedChat.remoteJid)
            const interval = setInterval(() => loadMessages(selectedChat.remoteJid), 15000) // Poll messages every 15s
            return () => clearInterval(interval)
        }
    }, [selectedChat])

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    async function loadChats() {
        const res = await getChatsAction()
        if (res && Array.isArray(res)) {
            setChats(res)
        }
        setLoading(false)
    }

    async function loadMessages(jid: string) {
        const res = await fetchMessagesAction(jid)
        if (res.success && res.data) {
            setMessages(res.data)
        }
    }

    async function handleRenameContact(jid: string, currentName: string) {
        const newName = prompt("Digite o novo nome para este contato:", currentName)
        if (newName && newName.trim() && newName !== currentName) {
            const res = await renameContactAction(jid, newName.trim())
            if (res.success) {
                loadChats() // Refresh list to show new name
            } else {
                alert("Erro ao renomear: " + res.error)
            }
        }
    }

    async function handleSendMessage(e?: React.FormEvent) {
        if (e) e.preventDefault()
        if (!inputText.trim() || !selectedChat) return

        const currentInput = inputText
        setInputText("")

        // Optimistic UI update
        const tempMsg: ChatMessage = {
            key: { fromMe: true, id: Date.now().toString() },
            message: { conversation: currentInput },
            messageTimestamp: Math.floor(Date.now() / 1000),
            pushName: "Você",
            status: "PENDING"
        }
        setMessages((prev) => [...prev, tempMsg])

        const res = await sendMessageAction(selectedChat.remoteJid, currentInput)
        if (res.success) {
            loadMessages(selectedChat.remoteJid)
        } else {
            alert("Falha ao enviar: " + res.error)
        }
    }

    // Audio Recording Functions
    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
            const recorder = new MediaRecorder(stream)
            const chunks: Blob[] = []

            recorder.ondataavailable = (e) => chunks.push(e.data)
            recorder.onstop = async () => {
                const audioBlob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' })
                console.log("Audio recording stopped, blob size:", audioBlob.size)
                // In a real scenario, convert to base64 and send via Evolution API
                alert("Gravação finalizada! (Envio de áudio será implementado na próxima etapa)")
            }

            recorder.start()
            setMediaRecorder(recorder)
            setIsRecording(true)
        } catch (err) {
            console.error("Erro ao acessar microfone:", err)
            alert("Não foi possível acessar o microfone.")
        }
    }

    const stopRecording = () => {
        if (mediaRecorder && isRecording) {
            mediaRecorder.stop()
            setIsRecording(false)
            mediaRecorder.stream.getTracks().forEach(track => track.stop())
        }
    }

    const toggleRecording = () => {
        if (isRecording) stopRecording()
        else startRecording()
    }

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            alert(`Arquivo selecionado: ${file.name}. (Envio de mídia será implementado na próxima etapa)`)
            setShowAttachments(false)
        }
    }

    function formatTime(timestamp?: number) {
        if (!timestamp) return ""
        const date = new Date(timestamp * 1000)
        const now = new Date()

        if (date.toDateString() === now.toDateString()) {
            return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        }

        const yesterday = new Date()
        yesterday.setDate(now.getDate() - 1)
        if (date.toDateString() === yesterday.toDateString()) {
            return "ontem"
        }

        return date.toLocaleDateString([], { day: "2-digit", month: "2-digit" })
    }

    const filteredChats = chats.filter(chat => {
        if (filter === "unread") return chat.unreadCount && chat.unreadCount > 0 || chat.isUnreadManual
        if (filter === "groups") return chat.isGroup
        if (filter === "favorites") return chat.isFavorite
        if (filter === "labels") return contactTags[chat.remoteJid]?.length > 0
        return true
    })

    const toggleUnreadManual = (jid: string, e: React.MouseEvent) => {
        e.stopPropagation()
        setChats(prev => prev.map(c =>
            c.remoteJid === jid ? { ...c, isUnreadManual: !c.isUnreadManual } : c
        ))
    }

    const MessageContent = ({ msg }: { msg: ChatMessage }) => {
        if (!msg.message) return <span>[Mensagem vazia]</span>

        const { conversation, extendedTextMessage, imageMessage, videoMessage, audioMessage, documentMessage } = msg.message

        const text = conversation || extendedTextMessage?.text

        return (
            <div className="flex flex-col gap-1">
                {imageMessage && (
                    <div className="relative w-full max-w-[250px] rounded-lg overflow-hidden mb-1">
                        {imageMessage.base64 ? (
                            <img src={`data:${imageMessage.mimetype || 'image/jpeg'};base64,${imageMessage.base64}`} alt="Imagem" className="w-full h-auto rounded-lg object-contain" />
                        ) : (
                            <div className="w-full h-32 bg-gray-200 dark:bg-gray-700 flex items-center justify-center rounded-lg text-gray-500">
                                📷 Imagem
                            </div>
                        )}
                    </div>
                )}

                {videoMessage && (
                    <div className="relative w-full max-w-[250px] rounded-lg overflow-hidden mb-1 bg-black">
                        {videoMessage.base64 ? (
                            <video controls src={`data:${videoMessage.mimetype || 'video/mp4'};base64,${videoMessage.base64}`} className="w-full h-auto rounded-lg" />
                        ) : (
                            <div className="w-full h-32 bg-gray-300 dark:bg-gray-800 flex items-center justify-center rounded-lg text-gray-500">
                                🎥 Vídeo
                            </div>
                        )}
                    </div>
                )}

                {audioMessage && (
                    <div className="w-full min-w-[200px] mb-1">
                        {audioMessage.base64 ? (
                            <audio controls src={`data:${audioMessage.mimetype || 'audio/ogg'};base64,${audioMessage.base64}`} className="w-full h-10" />
                        ) : (
                            <div className="flex items-center gap-2 p-2 bg-black/5 dark:bg-white/5 rounded-lg text-gray-600 dark:text-gray-300">
                                🎤 Áudio Encaminhado
                            </div>
                        )}
                    </div>
                )}

                {documentMessage && (
                    <div className="flex items-center gap-3 p-3 bg-black/5 dark:bg-white/5 rounded-lg mb-1">
                        <div className="p-2 bg-blue-500 text-white rounded">📎</div>
                        <div className="flex flex-col overflow-hidden">
                            <span className="text-sm font-medium truncate">{documentMessage.title || documentMessage.fileName || "Documento"}</span>
                            <span className="text-xs opacity-70">
                                {documentMessage.mimetype?.split('/')[1]?.toUpperCase() || "ARQUIVO"}
                                {documentMessage.fileLength ? ` - ${(Number(documentMessage.fileLength) / 1024).toFixed(1)} KB` : ""}
                            </span>
                        </div>
                    </div>
                )}

                {text && <span className="break-words whitespace-pre-wrap">{text}</span>}
                {!text && !imageMessage && !videoMessage && !documentMessage && !audioMessage && (
                    <span className="break-words italic opacity-70">[Mensagem de sistema ou formato não suportado]</span>
                )}
            </div>
        )
    }

    return (
        <div className="flex w-full h-full bg-background">
            {/* Sidebar Section */}
            <div className="w-[30%] min-w-[320px] border-r border-border flex flex-col bg-sidebar-bg overflow-hidden shadow-sm">
                <div className="h-[72px] bg-background border-b border-border flex items-center justify-between px-6 shrink-0">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                            <MessageSquare size={20} />
                        </div>
                        <h2 className="font-bold text-foreground tracking-tight">Conversas</h2>
                    </div>
                    <div className="flex gap-4 text-muted-foreground items-center">
                        <button onClick={() => loadChats()} title="Atualizar">
                            <RefreshCw size={18} className={cn("hover:text-primary transition-colors", loading && "animate-spin")} />
                        </button>
                    </div>
                </div>

                <div className="px-2 py-2 bg-white dark:bg-[#111b21] border-b border-gray-100 dark:border-[#2a3942] flex flex-wrap gap-2">
                    <button
                        onClick={() => setFilter("all")}
                        className={`text-xs px-3 py-1.5 rounded-full transition-all ${filter === "all" ? "bg-primary text-white" : "bg-[#f0f2f5] dark:bg-[#202c33] text-gray-600 dark:text-[#aebac1] hover:bg-gray-200 dark:hover:bg-[#374045]"}`}
                    >
                        Tudo
                    </button>
                    <button
                        onClick={() => setFilter("unread")}
                        className={`text-xs px-3 py-1.5 rounded-full transition-all ${filter === "unread" ? "bg-primary text-white" : "bg-[#f0f2f5] dark:bg-[#202c33] text-gray-600 dark:text-[#aebac1] hover:bg-gray-200 dark:hover:bg-[#374045]"}`}
                    >
                        Não lidas
                    </button>
                    <button
                        onClick={() => setFilter("favorites")}
                        className={`text-xs px-3 py-1.5 rounded-full transition-all ${filter === "favorites" ? "bg-primary text-white" : "bg-[#f0f2f5] dark:bg-[#202c33] text-gray-600 dark:text-[#aebac1] hover:bg-gray-200 dark:hover:bg-[#374045]"}`}
                    >
                        Favoritas
                    </button>
                    <button
                        onClick={() => setFilter("groups")}
                        className={`text-xs px-3 py-1.5 rounded-full transition-all ${filter === "groups" ? "bg-primary text-white" : "bg-[#f0f2f5] dark:bg-[#202c33] text-gray-600 dark:text-[#aebac1] hover:bg-gray-200 dark:hover:bg-[#374045]"}`}
                    >
                        Grupos
                    </button>
                    <div className="relative group">
                        <button
                            onClick={() => setFilter("labels")}
                            className={`text-xs px-3 py-1.5 rounded-full transition-all flex items-center gap-1 ${filter === "labels" ? "bg-primary text-white" : "bg-[#f0f2f5] dark:bg-[#202c33] text-gray-600 dark:text-[#aebac1] hover:bg-gray-200 dark:hover:bg-[#374045]"}`}
                        >
                            Etiquetas <Tag size={12} />
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
                    {loading ? (
                        <div className="p-4 text-center text-gray-500 text-sm">Carregando conversas...</div>
                    ) : filteredChats.length === 0 ? (
                        <div className="p-10 text-center text-gray-500 text-sm flex flex-col items-center gap-2">
                            <MessageSquare className="opacity-20" size={48} />
                            Nenhuma conversa encontrada neste filtro.
                        </div>
                    ) : (
                        filteredChats.map((chat) => (
                            <div
                                key={chat.remoteJid}
                                onClick={() => {
                                    setSelectedChat(chat)
                                    if (chat.isUnreadManual) {
                                        setChats(prev => prev.map(c =>
                                            c.remoteJid === chat.remoteJid ? { ...c, isUnreadManual: false, unreadCount: 0 } : c
                                        ))
                                    }
                                }}
                                className={`flex items-center px-4 py-3 cursor-pointer hover:bg-[#f5f6f6] dark:hover:bg-[#202c33] transition-colors group/item
                  ${selectedChat?.remoteJid === chat.remoteJid ? "bg-[#f0f2f5] dark:bg-[#2a3942]" : ""}
                `}
                            >
                                <div className="w-12 h-12 rounded-full bg-[#dfe5e7] dark:bg-gray-700 flex-shrink-0 flex items-center justify-center mr-3 overflow-hidden border border-border/50">
                                    {chat.profilePicUrl ? (
                                        <img src={chat.profilePicUrl} alt={chat.pushName || "Contato"} className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={24} className="text-gray-500" />
                                    )}
                                </div>
                                <div className="flex-1 border-b border-gray-100 dark:border-[#202c33]/50 py-3 pr-2">
                                    <div className="flex justify-between items-center mb-0.5">
                                        <span className={`font-medium truncate flex items-center gap-1.5 ${chat.unreadCount && chat.unreadCount > 0 || chat.isUnreadManual ? "text-gray-900 dark:text-white" : "text-gray-700 dark:text-[#e9edef]"}`}>
                                            {chat.isGroup && <Users size={14} className="text-[#8696a0]" />}
                                            {chat.pushName || chat.remoteJid.split("@")[0]}
                                        </span>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className={`text-[11px] ${(chat.unreadCount && chat.unreadCount > 0) || chat.isUnreadManual ? "text-primary font-bold" : "text-gray-400 dark:text-[#8696a0]"}`}>
                                                {formatTime(chat.conversationTimestamp)}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex justify-between items-center w-full overflow-hidden">
                                        <div className="text-[13px] text-gray-500 dark:text-[#8696a0] truncate flex-1 min-w-0 pr-2">
                                            {chat.isGroup ? <span className="text-primary/70 text-xs mr-1">Grupo:</span> : null}
                                            {chat.lastMessage || 'Toque para conversar'}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {chat.unreadCount && chat.unreadCount > 0 ? (
                                                <div className="min-w-[18px] h-[18px] bg-primary rounded-full flex items-center justify-center px-1">
                                                    <span className="text-[10px] text-white font-bold">{chat.unreadCount}</span>
                                                </div>
                                            ) : chat.isUnreadManual ? (
                                                <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>
                                            ) : null}

                                            <div
                                                className="opacity-0 group-hover/item:opacity-100 transition-opacity flex items-center gap-1"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); handleRenameContact(chat.remoteJid, chat.pushName || ""); }}
                                                    className="p-1 hover:bg-primary/10 rounded-full text-muted-foreground hover:text-primary transition-colors"
                                                    title="Renomear Contato"
                                                >
                                                    <Pencil size={12} />
                                                </button>
                                                <button
                                                    onClick={(e) => toggleUnreadManual(chat.remoteJid, e)}
                                                    className="p-1 hover:bg-primary/10 rounded-full text-muted-foreground hover:text-primary transition-colors"
                                                    title="Marcar não lida"
                                                >
                                                    <MoreVertical size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <div className="flex-1 flex flex-col bg-[#efeae2] dark:bg-[#0b141a] relative">
                <div className="absolute inset-0 opacity-40 dark:opacity-10 pointer-events-none" style={{ backgroundImage: "url('https://i.pinimg.com/736x/8c/98/99/8c98994518b575bfd8c949e91d20548b.jpg')", backgroundSize: "400px" }}></div>

                {selectedChat ? (
                    <>
                        <div className="h-[72px] bg-white dark:bg-[#111b21] border-b border-border flex items-center justify-between px-6 z-10 w-full shrink-0 shadow-sm">
                            <div className="flex items-center">
                                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mr-4 overflow-hidden border border-border">
                                    {selectedChat.profilePicUrl ? (
                                        <img src={selectedChat.profilePicUrl} alt={selectedChat.pushName} className="w-full h-full object-cover" />
                                    ) : (
                                        <User size={20} className="text-gray-400" />
                                    )}
                                </div>
                                <div className="flex flex-col">
                                    <div className="font-bold text-foreground text-sm truncate max-w-[250px]">
                                        {selectedChat.pushName || selectedChat.remoteJid.split("@")[0]}
                                    </div>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <div className="w-2 h-2 rounded-full bg-green-500" />
                                        <span className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Online</span>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 text-muted-foreground items-center">
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors" onClick={() => loadMessages(selectedChat.remoteJid)} title="Atualizar mensagens">
                                    <RefreshCw size={18} className={loading ? "animate-spin text-primary" : ""} />
                                </button>
                                <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors" onClick={() => handleRenameContact(selectedChat.remoteJid, selectedChat.pushName || "")} title="Renomear">
                                    <Pencil size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="z-10 w-full shrink-0 bg-white dark:bg-[#111b21] border-b border-border">
                            <ChatTags
                                selectedJid={selectedChat.remoteJid}
                                currentTags={contactTags[selectedChat.remoteJid] || []}
                                onUpdateTags={(tags) => setContactTags(prev => ({ ...prev, [selectedChat.remoteJid]: tags }))}
                            />
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 z-10 flex flex-col space-y-2 relative scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-[#374045]">
                            {messages.length === 0 ? (
                                <div className="text-center text-sm text-gray-500 dark:text-[#8696a0] bg-white/50 dark:bg-black/20 self-center py-2 px-4 rounded-lg">
                                    Carregando ou sem mensagens...
                                </div>
                            ) : (
                                messages.map((msg, idx) => {
                                    const isMe = msg.key?.fromMe
                                    return (
                                        <div key={msg.key?.id || idx} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                            <div
                                                className={`relative max-w-[85%] sm:max-w-[65%] px-3 py-1.5 rounded-lg shadow-sm text-sm ${isMe
                                                    ? "bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef] rounded-tr-none"
                                                    : "bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] rounded-tl-none"
                                                    }`}
                                            >
                                                <MessageContent msg={msg} />
                                                <div className="flex justify-end items-center gap-1 mt-1">
                                                    <span className={`text-[10px] ${isMe ? "text-gray-500 dark:text-[#8696a0]" : "text-gray-500 dark:text-[#8696a0]"}`}>
                                                        {formatTime(msg.messageTimestamp)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <div className="bg-[#f0f2f5] dark:bg-[#202c33] px-4 py-3 flex items-center gap-3 z-10 relative">
                            <Smile size={24} className="text-gray-500 dark:text-[#8696a0] cursor-pointer" />
                            <div className="relative">
                                <Paperclip size={24} className="text-gray-500 dark:text-[#8696a0] cursor-pointer" onClick={() => setShowAttachments(!showAttachments)} />
                                {showAttachments && (
                                    <div className="absolute bottom-12 left-0 bg-white dark:bg-[#233138] rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-2 w-40 z-20">
                                        <button className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-[#2a3942]" onClick={() => { setAttachmentType("image"); fileInputRef.current?.click(); }}>Fotos/Vídeos</button>
                                        <button className="block w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-[#2a3942]" onClick={() => { setAttachmentType("document"); fileInputRef.current?.click(); }}>Documento</button>
                                    </div>
                                )}
                                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
                            </div>

                            <form onSubmit={handleSendMessage} className="flex-1">
                                <textarea
                                    value={inputText}
                                    onChange={(e) => setInputText(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) {
                                            e.preventDefault();
                                            handleSendMessage(e as any);
                                        }
                                    }}
                                    placeholder="Mensagem"
                                    className="w-full bg-white dark:bg-[#2a3942] rounded-lg px-4 py-3 border-none outline-none text-sm text-[#111b21] dark:text-[#e9edef] resize-none overflow-hidden"
                                    rows={1}
                                    style={{ minHeight: '44px', maxHeight: '120px' }}
                                    ref={(el) => {
                                        if (el) {
                                            el.style.height = 'auto';
                                            el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
                                        }
                                    }}
                                />
                            </form>

                            {inputText.trim() ? (
                                <button onClick={() => handleSendMessage()} className="text-gray-500 dark:text-[#8696a0] hover:text-[#00a884] transition-colors">
                                    <Send size={24} />
                                </button>
                            ) : (
                                <button
                                    onClick={toggleRecording}
                                    className={`text-gray-500 dark:text-[#8696a0] hover:text-[#00a884] transition-colors ${isRecording ? 'text-red-500 animate-pulse' : ''}`}
                                >
                                    <svg viewBox="0 0 24 24" width="24" height="24" className="fill-current"><path d="M11.999 14.942c2.001 0 3.531-1.53 3.531-3.531V4.35c0-2.001-1.53-3.531-3.531-3.531S8.468 2.349 8.468 4.35v7.061c0 2.001 1.53 3.531 3.531 3.531zM8.968 4.35c0-1.636 1.395-2.931 3.031-2.931 1.636 0 3.031 1.295 3.031 2.931v7.061c0 1.636-1.395 2.931-3.031 2.931-1.636 0-3.031-1.295-3.031-2.931V4.35zM16.92 11.411H18c0 3.018-2.28 5.568-5.132 5.962v2.096h1.233c.331 0 .6.269.6.6s-.269.6-.6.6H9.897c-.331 0-.6-.269-.6-.6s.269-.6.6-.6h1.233v-2.096c-2.852-.394-5.132-2.944-5.132-5.962H7.08c0 2.766 2.228 5.011 4.965 5.011s4.875-2.245 4.875-5.011z"></path></svg>
                                </button>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center z-10 px-10">
                        <div className="w-48 h-48 mb-8 flex items-center justify-center bg-gray-100 dark:bg-gray-800 rounded-full border border-border">
                            <MessageSquare className="text-gray-300 dark:text-gray-700" size={80} />
                        </div>
                        <h1 className="text-2xl font-bold text-foreground mb-2">Cowboy CRM</h1>
                        <p className="text-sm text-muted-foreground max-w-xs">
                            Selecione uma conversa para começar a vender. Rápido, simples e eficiente.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
