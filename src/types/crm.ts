export type LeadStatus =
    | 'lead_campanha'
    | 'pre_atendimento'
    | 'responderam'
    | 'nao_responderam'
    | 'agendado'
    | 'pos_venda'

export interface Lead {
    id: string
    name: string
    phone: string
    email?: string
    status: LeadStatus
    amount?: number
    lastMessage?: string
    unreadCount?: number
    profilePicUrl?: string
    created_at: string
}

export type BoardColumn = {
    id: LeadStatus
    title: string
}
