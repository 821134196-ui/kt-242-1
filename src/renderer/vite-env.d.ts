/// <reference types="vite/client" />

import type { ElectronAPI } from '@shared/electron-api'

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

declare module '*.svg' {
  const src: string
  export default src
}

declare module '*.module.css' {
  const classes: { readonly [key: string]: string }
  export default classes
}
