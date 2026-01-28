import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"
import Editor from "@/components/editor/Editor"
import { FileTree } from "@/components/sidebar/FileTree"
import { CharacterList } from "@/components/sidebar/CharacterList"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ChatInterface } from "@/components/copilot/ChatInterface"
import { FolderOpen, Plus, FilePlus } from "lucide-react"
import { useState } from "react"
import { useProjectStore } from "@/store/useProjectStore"

import { Input } from "@/components/ui/input"

export function AppLayout() {
    const projectPath = useProjectStore(state => state.projectPath)
    const setActiveFile = useProjectStore(state => state.setActiveFile)
    const setProjectPath = useProjectStore(state => state.setProjectPath)
    const [refreshKey, setRefreshKey] = useState(0)

    // File Creation State
    const [isCreatingFile, setIsCreatingFile] = useState(false)
    const [newFileName, setNewFileName] = useState("")

    const handleOpenProject = async () => {
        const path = await window.api.openDirectory()
        if (path) {
            setProjectPath(path)
            setRefreshKey(prev => prev + 1)
        }
    }

    const toggleCreateFile = () => {
        if (!projectPath) return
        setIsCreatingFile(!isCreatingFile)
        setNewFileName("")
    }

    const confirmCreateFile = async () => {
        if (!newFileName.trim() || !projectPath) return

        const fileName = newFileName.trim()
        const fullPath = `${projectPath}/${fileName.endsWith('.md') ? fileName : fileName + '.md'}`

        await window.api.writeFile(fullPath, "")

        setRefreshKey(prev => prev + 1)
        setActiveFile(fullPath, "")
        setIsCreatingFile(false)
        setNewFileName("")
    }

    const handleFileSelect = async (path: string) => {
        try {
            const content = await window.api.readFile(path)
            setActiveFile(path, content)
        } catch (err) {
            console.error("Error reading file", err)
        }
    }

    return (
        <div className="h-screen w-screen bg-background text-foreground overflow-hidden">
            <ResizablePanelGroup orientation="horizontal">
                {/* Left Pane: Garage */}
                <ResizablePanel defaultSize="20" minSize="5" maxSize="90" collapsible={true} className="border-r">
                    <div className="h-full flex flex-col">
                        <div className="p-2 border-b flex items-center justify-between">
                            <h2 className="text-sm font-semibold">Garage</h2>
                            <div className="flex gap-1">
                                <button onClick={toggleCreateFile} className={`p-1 rounded ${isCreatingFile ? 'bg-accent text-accent-foreground' : 'hover:bg-accent'}`} title="New File" disabled={!projectPath}>
                                    <FilePlus size={16} />
                                </button>
                                <button onClick={handleOpenProject} className="p-1 hover:bg-accent rounded" title="Open Project">
                                    <FolderOpen size={16} />
                                </button>
                            </div>
                        </div>

                        <Tabs defaultValue="files" className="flex-1 flex flex-col overflow-hidden">
                            <div className="px-2 pt-2">
                                <TabsList className="w-full h-8">
                                    <TabsTrigger value="files" className="flex-1 text-xs h-7">Files</TabsTrigger>
                                    <TabsTrigger value="chars" className="flex-1 text-xs h-7">Chars</TabsTrigger>
                                </TabsList>
                            </div>

                            <TabsContent value="files" className="flex-1 overflow-y-auto mt-0">
                                {isCreatingFile && (
                                    <div className="p-2 border-b">
                                        <Input
                                            autoFocus
                                            placeholder="FileName.md"
                                            value={newFileName}
                                            onChange={e => setNewFileName(e.target.value)}
                                            onKeyDown={e => {
                                                if (e.key === 'Enter') confirmCreateFile()
                                                if (e.key === 'Escape') setIsCreatingFile(false)
                                            }}
                                            className="h-7 text-xs"
                                        />
                                    </div>
                                )}
                                {projectPath ? (
                                    <FileTree key={refreshKey} rootPath={projectPath} onFileSelect={handleFileSelect} />
                                ) : (
                                    <div className="p-4 text-center text-muted-foreground text-xs">
                                        <button onClick={handleOpenProject} className="text-primary hover:underline">Open project</button>
                                    </div>
                                )}
                            </TabsContent>
                            <TabsContent value="chars" className="flex-1 overflow-y-auto mt-0 h-full">
                                {projectPath ? (
                                    <CharacterList projectPath={projectPath} />
                                ) : (
                                    <div className="p-4 text-center text-muted-foreground text-xs">Open project first</div>
                                )}
                            </TabsContent>
                        </Tabs>
                    </div>
                </ResizablePanel>

                <ResizableHandle withHandle />

                {/* Middle Pane: Workshop */}
                <ResizablePanel defaultSize="60" minSize="5">
                    <div className="h-full p-6 max-w-4xl mx-auto flex flex-col">
                        <h1 className="text-2xl font-bold mb-4">Chapter Title</h1>
                        <div className="flex-1 border rounded-md bg-muted/20 overflow-hidden">
                            <Editor />
                        </div>
                    </div>
                </ResizablePanel>

                <ResizableHandle withHandle />

                {/* Right Pane: Co-pilot */}
                <ResizablePanel defaultSize="20" minSize="5" maxSize="90" collapsible={true} className="border-l">
                    <div className="h-full bg-muted/10 flex flex-col">
                        <div className="p-3 border-b">
                            <h2 className="text-sm font-semibold">Co-pilot</h2>
                        </div>
                        <ChatInterface />
                    </div>
                </ResizablePanel>
            </ResizablePanelGroup>
        </div>
    )
}
