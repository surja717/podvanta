/// <reference types="vite/client" />

interface KlibonSDK {
  signup?: (email: string) => void
  referral?: () => string | null | undefined
}

interface Window {
  Klibon?: KlibonSDK
}
