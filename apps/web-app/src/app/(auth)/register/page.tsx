'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [companyName, setCompanyName] = useState('')
  const [vatNumber, setVatNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [activeStep, setActiveStep] = useState(1)

  const supabase = createClient()

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (activeStep === 1) {
      setActiveStep(2)
      return
    }
    
    setLoading(true)
    setMessage('')

    try {
      // 1. Chiamata alla nostra API protetta lato server
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password,
          companyName,
          vatNumber,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Errore durante l\'inizializzazione.')
      }

      // 2. Set della sessione attiva sul client (Auto-Login)
      // Se l'API ha restituito i dati per la sessione, impostiamo il token nel client browser
      if (result.sessionData && result.sessionData.access_token) {
        await supabase.auth.setSession({
          access_token: result.sessionData.access_token,
          refresh_token: result.sessionData.refresh_token || '',
        })
      }

      setMessage('🚀 Ecosistema configurato! Iniezione sessione e reindirizzamento...')
      
      // Ritardo di 1.5 secondi per completare l'animazione e transizione fluida
      setTimeout(() => {
        window.location.href = '/dashboard'
      }, 1500)

    } catch (error: any) {
      console.error('Registration Client Error:', error)
      setMessage(`❌ Errore Strutturale: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0B0F19] p-4 text-slate-100 overflow-hidden font-sans">
      
      {/* Sfondo con Griglia Cyber-Edilizia e Glow Animati */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px] animate-pulse duration-[6000ms]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-orange-600/10 blur-[120px] animate-pulse duration-[4000ms]"></div>

      {/* Card Principale in VetroSfumato (Glassmorphism) */}
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-8 backdrop-blur-xl shadow-[0_0_50px_-12px_rgba(245,158,11,0.15)] animate-[fadeIn_0.5s_ease-out]">
        
        {/* Decorazione Linea Neon Top */}
        <div className="absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>

        {/* Header con NUOVO LOGO ARCHITETTURALE */}
        <div className="mb-8 text-center flex flex-col items-center">
          
          {/* Contenitore Logo Monolitico */}
          <div className="mb-4 relative flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-950/90 border border-slate-800/80 shadow-[2xl] group overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/15 via-transparent to-orange-500/5 group-hover:scale-110 transition-transform duration-500"></div>
            
            {/* SVG LOGO: L'Arco Strutturale di Adriano (Hadrian Core) */}
            <svg className="h-12 w-12 transition-transform duration-500 group-hover:scale-105" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="hadrian-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" /> {/* Amber 400 */}
                  <stop offset="60%" stopColor="#f97316" />  {/* Orange 500 */}
                  <stop offset="100%" stopColor="#ea580c" /> {/* Orange 600 */}
                </linearGradient>
                <linearGradient id="glow-light" x1="0%" y1="100%" x2="0%" y2="0%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Luce di fondo del portale */}
              <path d="M35 75V45C35 36.7157 41.7157 30 50 30C58.2843 30 65 36.7157 65 45V75 H35Z" fill="url(#glow-light)" />

              {/* Fondamenta stabili (Base) */}
              <rect x="20" y="76" width="60" height="4" rx="1" fill="#475569" />

              {/* Pilastro Sinistro */}
              <rect x="24" y="36" width="8" height="36" rx="1" fill="url(#hadrian-gradient)" />
              {/* Pilastro Destro */}
              <rect x="68" y="36" width="8" height="36" rx="1" fill="url(#hadrian-gradient)" />
              {/* Pilastro Centrale Portante Tagliato */}
              <rect x="46" y="52" width="8" height="20" rx="1" fill="url(#hadrian-gradient)" fillOpacity="0.7" />

              {/* Grande Trave di Collegamento Superiore (Architrave) */}
              <rect x="20" y="26" width="60" height="7" rx="1.5" fill="url(#hadrian-gradient)" />
              
              {/* Frontone superiore geometrico / Corona sospesa */}
              <path d="M26 21L50 12L74 21H26Z" fill="#ffffff" fillOpacity="0.9" />

              {/* Dettagli di ancoraggio ingegneristici (I quadratini hi-tech) */}
              <circle cx="28" cy="30" r="1.5" fill="#0B0F19" />
              <circle cx="72" cy="30" r="1.5" fill="#0B0F19" />
              <circle cx="50" cy="30" r="1.5" fill="#0B0F19" />
            </svg>
          </div>

          <h1 className="text-3xl font-black tracking-wider bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200 bg-clip-text text-transparent uppercase">
            HADRIAN OS
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 uppercase tracking-[0.2em] font-bold">
            Il Nucleo Digitale del Cantiere
          </p>
        </div>

        {/* Indicatore di Progresso (Step Animati) */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className={`h-1.5 rounded-full transition-all duration-500 ${activeStep === 1 ? 'w-8 bg-amber-500' : 'w-4 bg-slate-700'}`}></div>
          <div className={`h-1.5 rounded-full transition-all duration-500 ${activeStep === 2 ? 'w-8 bg-amber-500' : 'w-4 bg-slate-700'}`}></div>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          {activeStep === 1 ? (
            /* STEP 1: DATI AZIENDA */
            <div className="space-y-4 animate-[slideInRight_0.3s_ease-out]">
              <h2 className="text-sm font-semibold text-amber-400/80 tracking-wide uppercase">Fase 1: Configura l'Impresa</h2>
              
              <div className="group relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-amber-400">Ragione Sociale / Nome Impresa</label>
                <input 
                  type="text" 
                  value={companyName} 
                  onChange={e => setCompanyName(e.target.value)} 
                  required 
                  placeholder="es. Costruzioni Generali S.r.l."
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 pl-4 text-sm text-slate-100 placeholder-slate-600 transition-all focus:border-amber-500 focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500/50" 
                />
              </div>

              <div className="group relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-amber-400">Partita IVA</label>
                <input 
                  type="text" 
                  value={vatNumber} 
                  onChange={e => setVatNumber(e.target.value)} 
                  required 
                  placeholder="11 cifre numeriche"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 pl-4 text-sm text-slate-100 placeholder-slate-600 transition-all focus:border-amber-500 focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500/50" 
                />
              </div>
            </div>
          ) : (
            /* STEP 2: CREDENZIALI */
            <div className="space-y-4 animate-[slideInRight_0.3s_ease-out]">
              <h2 className="text-sm font-semibold text-amber-400/80 tracking-wide uppercase">Fase 2: Account Amministratore</h2>

              <div className="group relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-amber-400">Email di Lavoro</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  required 
                  placeholder="direzione@tuaazienda.it"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 pl-4 text-sm text-slate-100 placeholder-slate-600 transition-all focus:border-amber-500 focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500/50" 
                />
              </div>

              <div className="group relative">
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5 transition-colors group-focus-within:text-amber-400">Password di Sicurezza</label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 pl-4 text-sm text-slate-100 placeholder-slate-600 transition-all focus:border-amber-500 focus:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-amber-500/50" 
                />
              </div>
            </div>
          )}

          {/* Pulsantiera Intelligente */}
          <div className="pt-4 flex gap-3">
            {activeStep === 2 && (
              <button 
                type="button" 
                onClick={() => setActiveStep(1)}
                className="w-1/3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3.5 text-sm font-bold text-slate-400 transition-all hover:bg-slate-800 hover:text-slate-200"
              >
                Indietro
              </button>
            )}
            <button 
              type="submit" 
              disabled={loading} 
              className="relative flex-1 overflow-hidden rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 p-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 transition-all duration-300 hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
            >
              <span className="relative z-10">
                {loading ? 'Iniezione dati in corso...' : activeStep === 1 ? 'Continua ➔' : 'Inizializza Ecosistema'}
              </span>
            </button>
          </div>

          {/* Messaggi di feedback */}
          {message && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-center text-xs font-medium text-amber-400">
              {message}
            </div>
          )}
        </form>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.96) translateY(10px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(20px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>
    </div>
  )
}