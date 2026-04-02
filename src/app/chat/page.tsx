import ClientChat from "./ClientChat"

export const metadata = {
    title: "Chat - Cowboy CRM",
    description: "WhatsApp Web Clone for Cowboy CRM",
}

export default function ChatPage() {
    return (
        <div className="flex h-[calc(100vh-4rem)] w-full overflow-hidden bg-[#e0e0e0] dark:bg-[#111b21]">
            <div className="flex w-full h-full max-w-[1600px] mx-auto xl:py-4 xl:px-4">
                <div className="flex w-full h-full xl:rounded-lg overflow-hidden shadow-sm bg-white dark:bg-[#202c33]">
                    <ClientChat />
                </div>
            </div>
        </div>
    )
}
