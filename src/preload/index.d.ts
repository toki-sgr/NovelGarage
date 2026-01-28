import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    api: {
      readDir: (path: string) => Promise<{ name: string; isDirectory: boolean; path: string }[]>
      readFile: (path: string) => Promise<string>
      writeFile: (path: string, content: string) => Promise<void>
      openDirectory: () => Promise<string | null>
    }
  }
}
