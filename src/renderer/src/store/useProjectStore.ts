import { create } from 'zustand'

export interface Character {
  name: string
  role: string
  description: string
  [key: string]: any
}

interface ProjectState {
  projectPath: string | null
  activeFilePath: string | null
  activeFileContent: string // Markdown content from editor
  characters: Character[]
  
  setProjectPath: (path: string) => void
  setActiveFile: (path: string, content: string) => void
  updateActiveFileContent: (content: string) => void
  setCharacters: (chars: Character[]) => void
}

export const useProjectStore = create<ProjectState>((set) => ({
  projectPath: null,
  activeFilePath: null,
  activeFileContent: "",
  characters: [],
  
  setProjectPath: (path) => set({ projectPath: path }),
  setActiveFile: (path, content) => set({ activeFilePath: path, activeFileContent: content }),
  updateActiveFileContent: (content) => set({ activeFileContent: content }),
  setCharacters: (chars) => set({ characters: chars })
}))
