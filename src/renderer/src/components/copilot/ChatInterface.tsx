import { useState, useRef, useEffect } from "react"
import { geminiService } from "@/services/GeminiService"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Send } from "lucide-react"
import { useProjectStore } from "@/store/useProjectStore"

interface Message {
    role: 'user' | 'model'
    content: string
}

export function ChatInterface() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    // Context Data from Global Store
    const characters = useProjectStore(state => state.characters)
    const activeFileContent = useProjectStore(state => state.activeFileContent)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async () => {
        if (!input.trim() || isLoading) return

        const userMsg: Message = { role: 'user', content: input }
        setMessages(prev => [...prev, userMsg])
        setInput("")
        setIsLoading(true)

        try {
            // Debug logs to verify context availability
            console.log("Debug - Active Content Length:", activeFileContent?.length)
            console.log("Debug - Characters Count:", characters?.length)

            // Build Dynamic Context
            const charSummary = characters.map(c => `- ${c.name} (${c.role}): ${c.description || ''}`).join('\n')

            // Content Summary (Strip HTML tags slightly for cleaner prompt)
            const contentSummary = activeFileContent
                ? `Current Chapter Content:\n${activeFileContent.replace(/<[^>]*>?/gm, '')}`
                : "No active chapter content.";

            const context = `
You are an AI writing assistant called NovelGarage Co-pilot.
Project Context:
${contentSummary}

Characters:
${charSummary || "No characters defined yet."}

Answer the user's request based on this context.
`

            setMessages(prev => [...prev, { role: 'model', content: '' }])

            const stream = await geminiService.streamChat(input, context)

            let fullText = ""
            for await (const chunk of stream) {
                const chunkText = chunk.text()
                fullText += chunkText
                setMessages(prev => {
                    const newArr = [...prev]
                    newArr[newArr.length - 1].content = fullText
                    return newArr
                })
            }
        } catch (error: any) {
            console.error("Gemini Error:", error)
            const errorMessage = error.message || "Unknown error";
            setMessages(prev => [...prev, { role: 'model', content: `Error: ${errorMessage}` }])
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] rounded-lg p-3 text-sm ${msg.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-foreground'
                            }`}>
                            {msg.content}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t flex gap-2">
                <Input
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                    placeholder="Ask Co-pilot..."
                    disabled={isLoading}
                    className="flex-1"
                />
                <Button onClick={handleSend} disabled={isLoading} size="icon">
                    <Send size={18} />
                </Button>
            </div>
        </div>
    )
}
