import { MessageSquare } from 'lucide-react'
import { useSelector } from "react-redux"

export const Nav = () => {
    const { selectedConversation } = useSelector(state => state.conversation)
    const { messages } = useSelector(state => state.message)

    return (
        <>
            {selectedConversation && (
                <div className="h-14 flex items-center gap-2.5 pl-14 pr-32 lg:px-5 border-b border-white/[0.06] bg-[#0d0f14] min-w-0">
                    <div className="hidden sm:flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 shrink-0">
                        <MessageSquare size={13} className="text-indigo-400" />
                    </div>

                    <div className="text-[14px] font-semibold text-slate-100 tracking-tight truncate max-w-[140px] sm:max-w-[240px] md:max-w-none">
                        {selectedConversation?.title || "New Chat"}
                    </div>

                    <div className="text-[10px] font-medium text-slate-600 bg-white/[0.04] border border-white/[0.06] py-0.5 px-2 rounded-full shrink-0">
                        {messages?.length || 0} Messages   
                    </div>
                </div>
            )}
        </>
    )
}
