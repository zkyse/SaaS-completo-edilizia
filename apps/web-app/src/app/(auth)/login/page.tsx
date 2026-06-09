'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      // 1. Autenticazione diretta con Supabase Client (Gestione Cookie Automatica)
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (authError) throw authError

      if (authData?.user) {
        // 2. Controllo del ruolo nella tabella 'profiles' per il reindirizzamento SaaS
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', authData.user.id)
          .single()

        if (profileError) throw profileError

        setMessage('🚀 Accesso autorizzato! Sincronizzazione con il nucleo...')
        
        // 3. REINDIRIZZAMENTO INTELLIGENTE IN BASE AL RUOLO
        setTimeout(() => {
          if (profile?.role === 'WORKER') {
            // L'operaio va al terminale di timbratura semplificato sul telefono
            window.location.href = '/worker'
          } else {
            // Admin e Project Manager vanno alla dashboard completa
            window.location.href = '/dashboard'
          }
        }, 1200)
      }

    } catch (error: any) {
      setMessage(`❌ Errore di Accesso: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#0B0F19] p-4 text-slate-100 overflow-hidden font-sans">
      
      {/* Sfondo con Griglia e Glow Coordinati */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f293710_1px,transparent_1px),linear-gradient(to_bottom,#1f293710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-amber-500/10 blur-[120px]"></div>
      <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-orange-600/10 blur-[120px]"></div>

      {/* Login Card */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-8 backdrop-blur-xl shadow-[0_0_50px_-12px_rgba(245,158,11,0.15)]">
        
        {/* Neon Border Line */}
        <div className="absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-amber-500 to-transparent"></div>

        {/* Header con LOGO REALE IDENTICO */}
        <div className="mb-8 text-center flex flex-col items-center">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-xl bg-slate-950/80 border border-slate-800 p-2">
            <svg className="h-full w-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="login-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#ea580c" />
                </linearGradient>
              </defs>
              <rect x="24" y="36" width="8" height="36" rx="1" fill="url(#login-logo-grad)" />
              <rect x="68" y="36" width="8" height="36" rx="1" fill="url(#login-logo-grad)" />
              <rect x="46" y="52" width="8" height="20" rx="1" fill="url(#login-logo-grad)" fillOpacity="0.7" />
              <rect x="20" y="26" width="60" height="7" rx="1.5" fill="url(#login-logo-grad)" />
              <path d="M26 21L50 12L74 21H26Z" fill="#ffffff" fillOpacity="0.9" />
            </svg>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-400 via-orange-400 to-amber-200 bg-clip-text text-transparent uppercase">
            HADRIAN OS
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
            Autenticazione Terminale
          </p>
        </div>

        {/* Form di Accesso */}
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Email di Lavoro</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              required 
              placeholder="direzione@azienda.it"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50" 
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Chiave di Sicurezza (Password)</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-800 bg-slate-950/50 p-3.5 text-sm text-slate-100 placeholder-slate-600 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 p-3.5 text-sm font-bold text-slate-950 shadow-lg shadow-orange-500/20 transition-all hover:brightness-110 disabled:opacity-50"
          >
            {loading ? 'Verifica credenziali...' : 'Accedi al Sistema'}
          </button>

          <p className="text-center text-xs text-slate-500 pt-2">
            Nuova impresa?{' '}
            <a href="/register" className="text-amber-400 font-semibold hover:underline">
              Inizializza Ecosistema ➔
            </a>
          </p>

          {message && (
            <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/40 p-3 text-center text-xs font-medium text-amber-400">
              {message}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}