import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Placeholder from '@tiptap/extension-placeholder'

import { useProjectStore } from "@/store/useProjectStore"
import { useEffect } from "react"

const Editor = () => {
    const activeFileContent = useProjectStore(state => state.activeFileContent)
    const updateActiveFileContent = useProjectStore(state => state.updateActiveFileContent)

    const editor = useEditor({
        extensions: [
            StarterKit,
            Placeholder.configure({
                placeholder: 'Start writing your story...',
            }),
        ],
        content: '',
        onUpdate: ({ editor }) => {
            // Get Markdown content? 
            // For now passing text/html? 
            // The method readFile returns string (assuming text).
            // Tiptap works with HTML/JSON usually.
            // If I want Markdown support I need markdown extension.
            // For now, let's just use text() or html.
            // But if `readFile` returns raw text (markdown), Tiptap default expects HTML or JSON.
            // I should stick to HTML or Text for prototype.
            // Let's use HTML for internal state.
            updateActiveFileContent(editor.getHTML())
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none h-full max-w-none',
            },
        },
    })

    // Sync external content changes (e.g. file load)
    useEffect(() => {
        if (editor && activeFileContent !== editor.getHTML()) {
            // Avoid loop if content is same (diff check logic needed ideally or Tiptap handles it?)
            // Simple check:
            editor.commands.setContent(activeFileContent)
        }
    }, [activeFileContent, editor])

    return (
        <div className="flex-1 h-full overflow-y-auto p-4 cursor-text" onClick={() => editor?.commands.focus()}>
            <EditorContent editor={editor} className="h-full" />
        </div>
    )
}

export default Editor
