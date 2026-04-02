"use client"

import { Badge } from "@/components/ui/badge"
import { X, Plus, Tag as TagIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

export type ChatTag = {
    id: string
    label: string
    color: string
}

const AVAILABLE_TAGS: ChatTag[] = [
    { id: '1', label: 'Novo Lead', color: 'bg-blue-500' },
    { id: '2', label: 'Interessado', color: 'bg-yellow-500' },
    { id: '3', label: 'Em Negociação', color: 'bg-orange-500' },
    { id: '4', label: 'Aguardando Pgto', color: 'bg-purple-500' },
    { id: '5', label: 'Vendido', color: 'bg-green-500' },
    { id: '6', label: 'Pós-Venda', color: 'bg-indigo-500' },
    { id: '7', label: 'Perdido', color: 'bg-red-500' },
]

interface ChatTagsProps {
    selectedJid: string
    currentTags: string[]
    onUpdateTags: (tags: string[]) => void
}

export function ChatTags({ selectedJid, currentTags, onUpdateTags }: ChatTagsProps) {
    const [isOpen, setIsOpen] = useState(false)

    const toggleTag = (tagId: string) => {
        if (currentTags.includes(tagId)) {
            onUpdateTags(currentTags.filter(id => id !== tagId))
        } else {
            onUpdateTags([...currentTags, tagId])
        }
    }

    const activeTags = AVAILABLE_TAGS.filter(tag => currentTags.includes(tag.id))

    return (
        <div className="relative">
            <div className="flex flex-wrap gap-1 items-center px-4 py-2 bg-black/5 dark:bg-white/5 border-b border-border/50 min-h-[40px]">
                <TagIcon size={14} className="text-muted-foreground mr-1" />
                {activeTags.length === 0 && (
                    <span className="text-[10px] text-muted-foreground italic">Sem etiquetas</span>
                )}
                {activeTags.map(tag => (
                    <Badge
                        key={tag.id}
                        variant="secondary"
                        className={`${tag.color} text-white text-[10px] py-0 px-2 flex items-center gap-1 hover:${tag.color}/80`}
                    >
                        {tag.label}
                        <X
                            size={10}
                            className="cursor-pointer hover:scale-110"
                            onClick={(e) => {
                                e.stopPropagation()
                                toggleTag(tag.id)
                            }}
                        />
                    </Badge>
                ))}
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5 ml-1 rounded-full text-muted-foreground hover:text-primary"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <Plus size={14} />
                </Button>
            </div>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-4 top-10 w-48 bg-popover border border-border shadow-xl rounded-lg p-2 z-50 animate-in fade-in zoom-in duration-150">
                        <div className="text-[10px] font-semibold text-muted-foreground px-2 py-1 mb-1 uppercase tracking-wider">
                            Gerenciar Etiquetas
                        </div>
                        <div className="space-y-1 max-h-[200px] overflow-y-auto">
                            {AVAILABLE_TAGS.map(tag => {
                                const isActive = currentTags.includes(tag.id)
                                return (
                                    <div
                                        key={tag.id}
                                        onClick={() => toggleTag(tag.id)}
                                        className={`flex items-center justify-between px-2 py-1.5 rounded cursor-pointer text-xs transition-colors
                                            ${isActive ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}
                                        `}
                                    >
                                        <div className="flex items-center gap-2">
                                            <div className={`w-2 h-2 rounded-full ${tag.color}`} />
                                            {tag.label}
                                        </div>
                                        {isActive && <div className="w-1.5 h-1.5 rounded-full bg-primary" />}
                                    </div>
                                )
                            })}
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
