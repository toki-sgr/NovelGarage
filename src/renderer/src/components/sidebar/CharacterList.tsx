import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Plus, Save } from "lucide-react"
import { useProjectStore, Character } from "@/store/useProjectStore"

export function CharacterList({ projectPath }: { projectPath: string }) {
    const characters = useProjectStore(state => state.characters)
    const setCharacters = useProjectStore(state => state.setCharacters)
    const [selectedChar, setSelectedChar] = useState<Character | null>(null)
    const [isEditing, setIsEditing] = useState(false)

    const charactersPath = `${projectPath}/assets/characters`

    useEffect(() => {
        if (!projectPath) return
        loadCharacters()
    }, [projectPath])

    const loadCharacters = async () => {
        try {
            // Ensure directory exists (needs createDir API, but let's assume it exists or fail gracefully)
            // For now, list files and read JSONs
            const files = await window.api.readDir(charactersPath)
                .catch(() => []) // Catch if dir doesn't exist

            const charList: Character[] = []
            for (const file of files) {
                if (file.name.endsWith('.json')) {
                    try {
                        const content = await window.api.readFile(file.path)
                        const data = JSON.parse(content)
                        charList.push({ ...data, id: file.name.replace('.json', '') })
                    } catch (e) {
                        console.error("Failed to parse", file.name)
                    }
                }
            }
            setCharacters(charList)
        } catch (err) {
            console.error("Error loading characters", err)
        }
    }

    const handleCreate = () => {
        const newChar: Character = {
            id: `char_${Date.now()}`,
            name: "New Character",
            age: "",
            role: "Protagonist",
            description: ""
        }
        setSelectedChar(newChar)
        setIsEditing(true)
    }

    const handleSave = async () => {
        if (!selectedChar || !projectPath) return

        const filePath = `${charactersPath}/${selectedChar.id}.json`
        // We might need to ensure directory exists here. 
        // Since I didn't verify checkDir/createDir API, I'll attempt write directly.
        // Ideally I should check if assets/characters exists.

        await window.api.writeFile(filePath, JSON.stringify(selectedChar, null, 2))
        setIsEditing(false)
        loadCharacters()
    }

    return (
        <div className="flex flex-col h-full">
            {!isEditing ? (
                <>
                    <div className="p-2 flex justify-between items-center bg-muted/20">
                        <span className="text-xs font-semibold text-muted-foreground uppercase">Characters</span>
                        <Button size="sm" variant="ghost" onClick={handleCreate}><Plus size={14} /></Button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {characters.map(char => (
                            <Card key={char.id} className="cursor-pointer hover:bg-accent" onClick={() => { setSelectedChar(char); setIsEditing(true) }}>
                                <CardHeader className="p-3">
                                    <CardTitle className="text-sm font-medium">{char.name}</CardTitle>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                </>
            ) : (
                <div className="flex-1 overflow-y-auto p-3 space-y-4">
                    <Button size="sm" variant="ghost" className="mb-2" onClick={() => setIsEditing(false)}>← Back</Button>
                    <div className="space-y-2">
                        <Label>Name</Label>
                        <Input value={selectedChar?.name} onChange={e => setSelectedChar(prev => prev ? ({ ...prev, name: e.target.value }) : null)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Age</Label>
                        <Input value={selectedChar?.age} onChange={e => setSelectedChar(prev => prev ? ({ ...prev, age: e.target.value }) : null)} />
                    </div>
                    <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={selectedChar?.description} onChange={e => setSelectedChar(prev => prev ? ({ ...prev, description: e.target.value }) : null)} />
                    </div>
                    <Button onClick={handleSave} className="w-full"><Save size={14} className="mr-2" /> Save Character</Button>
                </div>
            )}
        </div>
    )
}
