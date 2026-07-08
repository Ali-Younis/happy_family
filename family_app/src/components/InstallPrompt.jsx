import { useState, useEffect } from 'react'
import { X, Download } from 'lucide-react'

export default function InstallPrompt() {
  const [prompt, setPrompt] = useState(null)
  const [show,   setShow]   = useState(false)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setPrompt(e)
      setShow(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!show) return null

  const handleInstall = async () => {
    if (!prompt) return
    prompt.prompt()
    const { outcome } = await prompt.userChoice
    if (outcome === 'accepted') setShow(false)
  }

  return (
    <div className="fixed bottom-24 left-4 right-4 max-w-lg mx-auto z-30">
      <div className="bg-indigo-600 text-white rounded-2xl p-4 shadow-xl flex items-center gap-3">
        <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center shrink-0">
          <Download size={20} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm">Add Family Hub to your home screen</p>
          <p className="text-xs text-white/70 mt-0.5">Works offline, feels like a real app</p>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={handleInstall}
            className="bg-white text-indigo-600 font-bold text-xs px-3 py-2 rounded-xl active:scale-95 transition-transform"
          >
            Install
          </button>
          <button
            onClick={() => setShow(false)}
            className="p-2 hover:bg-white/20 rounded-xl transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
