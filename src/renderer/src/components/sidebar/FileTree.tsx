import { useState, useEffect } from 'react'
import { Folder, File, ChevronRight, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FileNode {
    name: string
    isDirectory: boolean
    path: string
    children?: FileNode[]
}

const FileTreeNode = ({ node, level, onSelect }: { node: FileNode; level: number; onSelect: (node: FileNode) => void }) => {
    const [isOpen, setIsOpen] = useState(false)
    const [children, setChildren] = useState<FileNode[]>([])

    const handleToggle = async (e: React.MouseEvent) => {
        e.stopPropagation()
        if (node.isDirectory) {
            if (!isOpen && children.length === 0) {
                const files = await window.api.readDir(node.path)
                setChildren(files.sort((a, b) => (a.isDirectory === b.isDirectory ? 0 : a.isDirectory ? -1 : 1)))
            }
            setIsOpen(!isOpen)
        } else {
            onSelect(node)
        }
    }

    return (
        <div>
            <div
                className={cn(
                    "flex items-center py-1 px-2 hover:bg-accent hover:text-accent-foreground cursor-pointer text-sm select-none",
                    level > 0 && "ml-4"
                )}
                onClick={handleToggle}
            >
                {node.isDirectory ? (
                    <span className="mr-1 h-4 w-4 shrink-0">
                        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </span>
                ) : <span className="mr-1 w-4" />}

                {node.isDirectory ? (
                    <Folder className="mr-2 h-4 w-4 text-blue-500" />
                ) : (
                    <File className="mr-2 h-4 w-4 text-gray-500" />
                )}
                <span className="truncate">{node.name}</span>
            </div>
            {isOpen && (
                <div className="border-l border-border ml-3">
                    {children.map((child) => (
                        <FileTreeNode key={child.path} node={child} level={level + 1} onSelect={onSelect} />
                    ))}
                </div>
            )}
        </div>
    )
}

export function FileTree({ rootPath, onFileSelect }: { rootPath: string; onFileSelect: (path: string) => void }) {
    const [root, setRoot] = useState<FileNode | null>(null)

    useEffect(() => {
        // Initial load for the root directory simulation or just list current dir
        // For now, let's assume rootPath is passed and we load its children
        // But since we can only read specific paths, maybe we need a "Open Project" button first.
        // For this prototype, I'll simulate a root node that immediately expands if rootPath is valid.

        if (rootPath) {
            window.api.readDir(rootPath).then(files => {
                setRoot({
                    name: 'Project Root',
                    path: rootPath,
                    isDirectory: true,
                    children: files.sort((a, b) => (a.isDirectory === b.isDirectory ? 0 : a.isDirectory ? -1 : 1))
                })
            })
        }
    }, [rootPath])

    if (!root) return <div className="p-4 text-sm text-muted-foreground">Select a folder to start (Mock: Defaulting to Repos)</div>

    return (
        <div className="flex flex-col">
            {/* Manually render root children effectively skipping the root folder display if desired, 
           Override: Just rendering children of the root path directly for cleaner view */}
            {root.children?.map(child => (
                <FileTreeNode key={child.path} node={child} level={0} onSelect={(node) => onFileSelect(node.path)} />
            ))}
        </div>
    )
}
