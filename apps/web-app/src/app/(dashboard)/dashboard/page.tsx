'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface TenantData {
  company_name: string
  vat_number: string
}

interface ProfileData {
  full_name: string
  role: string
}

interface ProjectData {
  id: string
  name: string
  location: string
  progress: number
  budget: number
  status: string
}

interface FleetStats {
  totali: number
  disponibili: number
  inUso: number
}

interface WorkerStats {
  totali: number
  assegnati: number
  disponibili: number
}

export default function DashboardPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [tenant, setTenant] = useState<TenantData | null>(null)
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [cantieri, setCantieri] = useState<ProjectData[]>([])
  
  // STATISTICHE AVANZATE REALI
  const [statsMezzi, setStatsMezzi] = useState<FleetStats>({ totali: 0, disponibili: 0, inUso: 0 })
  const [statsOperai, setStatsOperai] = useState<WorkerStats>({ totali: 0, assegnati: 0, disponibili: 0 })

  // Calcoli derivati dai dati reali dei cantieri
  const cantieriAttiviCount = cantieri.filter(c => c.status === 'In Corso').length
  const budgetTotaleGlobale = cantieri.reduce((acc, curr) => acc + Number(curr.budget), 0)

  // Formattatore valuta
  const formatBudget = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(2)}M €`
    }
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)
  }

  useEffect(() => {
    const fetchEcosistemaData = async () => {
      try {
        setLoading(true)
        
        // 1. Verifica sessione utente
        const { data: { session }, error: authError } = await supabase.auth.getSession()
        if (authError || !session || !session.user) {
          window.location.href = '/login'
          return
        }

        const user = session.user

        // 2. Recupera Profilo
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('full_name, role, tenant_id')
          .eq('id', user.id)
          .maybeSingle()

        if (profileError || !profileData) {
          console.error('Profilo non trovato:', profileError)
          setProfile({ full_name: user.email?.split('@')[0] || 'Utente', role: 'USER' })
          setTenant({ company_name: 'Impresa Edile (Senza Profilo)', vat_number: '-' })
          return
        }

        setProfile({ full_name: profileData.full_name, role: profileData.role })

        // 3. Recupera Tenant (Azienda)
        const { data: tenantData, error: tenantError } = await supabase
          .from('tenants')
          .select('company_name, vat_number')
          .eq('id', profileData.tenant_id)
          .maybeSingle()

        if (!tenantError && tenantData) {
          setTenant(tenantData)
        } else {
          setTenant({ company_name: 'Impresa Edile (In attesa)', vat_number: '-' })
        }

        // 4. Query sulla tabella PROJECTS
        const { data: projectsData, error: projectsError } = await supabase
          .from('projects')
          .select('id, name, location, progress, budget, status')
          .order('created_at', { ascending: false })

        if (!projectsError && projectsData) {
          setCantieri(projectsData)
        }

        // 5. QUERY E CALCOLO STATISTICHE REALI OPERAI
        const { data: employeesData, error: empError } = await supabase
          .from('employees')
          .select('id, project_id')

        if (!empError && employeesData) {
          const totali = employeesData.length
          const assegnati = employeesData.filter(e => e.project_id !== null).length
          const disponibili = totali - assegnati
          setStatsOperai({ totali, assegnati, disponibili })
        }

        // 6. QUERY E CALCOLO STATISTICHE REALI FLOTTA
        const { data: fleetData, error: fleetError } = await supabase
          .from('fleet')
          .select('id, status')

        if (!fleetError && fleetData) {
          const totali = fleetData.length
          const disponibili = fleetData.filter(f => f.status === 'Disponibile').length
          const inUso = totali - disponibili // Comprende 'In Uso' e 'In Manutenzione'
          setStatsMezzi({ totali, disponibili, inUso })
        }

      } catch (error) {
        console.error('Errore critico caricamento dashboard:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchEcosistemaData()
  }, [supabase])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A13] text-slate-100 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Aggiornamento metriche di cantiere...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans flex">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-slate-800 bg-[#0B0F19]/80 backdrop-blur-xl p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          <div className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center p-1.5 shadow-inner">
              <svg className="h-full w-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="dash-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" />
                    <stop offset="60%" stopColor="#f97316" />
                    <stop offset="100%" stopColor="#ea580c" />
                  </linearGradient>
                </defs>
                <rect x="24" y="36" width="8" height="36" rx="1" fill="url(#dash-logo-grad)" />
                <rect x="68" y="36" width="8" height="36" rx="1" fill="url(#dash-logo-grad)" />
                <rect x="46" y="52" width="8" height="20" rx="1" fill="url(#dash-logo-grad)" fillOpacity="0.7" />
                <rect x="20" y="26" width="60" height="7" rx="1.5" fill="url(#dash-logo-grad)" />
                <path d="M26 21L50 12L74 21H26Z" fill="#ffffff" fillOpacity="0.9" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-black tracking-wider text-white">HADRIAN OS</h2>
              <p className="text-[10px] text-amber-500 tracking-widest font-bold">CORE v1.0</p>
            </div>
          </div>

<nav className="space-y-1">
  <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">📊 Plancia di Comando</a>
  <a href="/dashboard/cantieri" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🏗️ Gestione Cantieri</a>
  <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">👷 Forza Lavoro</a>
  <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🚚 Flotta & Mezzi</a>
  <a href="/dashboard/giornale" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📋 Giornale Lavori</a>
  <a href="/dashboard/contabilita" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">💸 Contabilità & MOL</a>
  <a href="/dashboard/timbrature" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🕒 Presenze GPS</a>
  <a href="/dashboard/fornitori" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🤝 Subappalti & Foto</a>
</nav>
        </div>

        <div className="border-t border-slate-800 pt-4 flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-amber-400 uppercase">
            {profile?.full_name?.substring(0, 2) || 'AD'}
          </div>
          <div className="truncate max-w-[150px]">
            <p className="text-xs font-bold text-slate-200 truncate">{profile?.full_name}</p>
            <p className="text-[10px] text-slate-500 truncate">{tenant?.company_name}</p>
          </div>
        </div>
      </aside>

      {/* CONTENUTO PRINCIPALE */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              PANORAMICA STRUTTURALE
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Area riservata a <strong className="text-slate-400">{tenant?.company_name}</strong> {tenant?.vat_number && tenant.vat_number !== '-' && `(P.IVA: ${tenant.vat_number})`}
            </p>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-emerald-400 flex items-center gap-2 shadow-[0_0_15px_-3px_rgba(16,185,129,0.2)]">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
            Dati Real-Time
          </div>
        </div>

        {/* METRICHE GENERALI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-5 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md relative overflow-hidden group">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cantieri Attivi</p>
            <p className="text-3xl font-black text-white mt-2">
              {cantieri.length} <span className="text-xs text-amber-500 font-medium">totali ({cantieriAttiviCount} in corso)</span>
            </p>
            <div className="absolute right-4 bottom-4 h-10 w-10 text-slate-800 font-bold text-2xl flex items-center justify-center opacity-20">🏗️</div>
          </div>
          
          <div className="p-5 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md relative overflow-hidden group">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Maestranze Associate</p>
            <p className="text-3xl font-black text-white mt-2">
              {statsOperai.totali} <span className="text-xs text-emerald-500 font-medium">risorse totali</span>
            </p>
            <div className="absolute right-4 bottom-4 h-10 w-10 text-slate-800 font-bold text-2xl flex items-center justify-center opacity-20">👷</div>
          </div>

          <div className="p-5 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md relative overflow-hidden group">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Allocazione Budget Globale</p>
            <p className="text-3xl font-black text-white mt-2">{formatBudget(budgetTotaleGlobale)}</p>
            <div className="absolute right-4 bottom-4 h-10 w-10 text-slate-800 font-bold text-2xl flex items-center justify-center opacity-20">💳</div>
          </div>
        </div>

        {/* ================= SEZIONE NUOVA: STATISTICHE LOGISTICHE AVANZATE ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* STATS MEZZI */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-[#0B0F19]/60 backdrop-blur-md space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">🚚 Monitoraggio Risorse Flotta</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-900">
                <p className="text-slate-500 text-[10px] uppercase font-bold">Parco Totale</p>
                <p className="text-xl font-black text-slate-100 mt-1">{statsMezzi.totali}</p>
              </div>
              <div className="p-3 bg-emerald-950/20 rounded-xl border border-emerald-900/30">
                <p className="text-emerald-500 text-[10px] uppercase font-bold">In Deposito</p>
                <p className="text-xl font-black text-emerald-400 mt-1">{statsMezzi.disponibili}</p>
              </div>
              <div className="p-3 bg-amber-950/20 rounded-xl border border-amber-900/30">
                <p className="text-amber-500 text-[10px] uppercase font-bold">In Cantiere</p>
                <p className="text-xl font-black text-amber-400 mt-1">{statsMezzi.inUso}</p>
              </div>
            </div>
          </div>

          {/* STATS DISLOCAZIONE FORZA LAVORO */}
          <div className="p-6 rounded-2xl border border-slate-800 bg-[#0B0F19]/60 backdrop-blur-md space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">👷 Stato Impiego Operai</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-slate-950/60 rounded-xl border border-slate-900">
                <p className="text-slate-500 text-[10px] uppercase font-bold">Assunti</p>
                <p className="text-xl font-black text-slate-100 mt-1">{statsOperai.totali}</p>
              </div>
              <div className="p-3 bg-amber-950/20 rounded-xl border border-amber-900/30">
                <p className="text-amber-500 text-[10px] uppercase font-bold">Attivi Operativi</p>
                <p className="text-xl font-black text-amber-400 mt-1">{statsOperai.assegnati}</p>
              </div>
              <div className="p-3 bg-indigo-950/20 rounded-xl border border-indigo-900/30">
                <p className="text-indigo-500 text-[10px] uppercase font-bold">Disponibili</p>
                <p className="text-xl font-black text-indigo-400 mt-1">{statsOperai.disponibili}</p>
              </div>
            </div>
          </div>

        </div>

        {/* LISTA CANTIERI REALI DA SUPABASE */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-amber-500/80 tracking-wider uppercase">Tracciamento Progetti Reali</h3>
          
          {cantieri.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 text-sm">
              Nessun cantiere registrato per questa impresa. Inizia aggiungendo il tuo primo progetto su Supabase!
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {cantieri.map((cantiere) => (
                <div key={cantiere.id} className="p-6 rounded-2xl border border-slate-800 bg-slate-900/40 hover:border-slate-700 transition-all duration-300 flex flex-col justify-between space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-lg text-slate-100">{cantiere.name}</h4>
                      <p className="text-xs text-slate-500">📍 {cantiere.location}</p>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {cantiere.status}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-400">Completamento Opera</span>
                      <span className="text-amber-400">{cantiere.progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden p-[1px] border border-slate-800">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-1000"
                        style={{ width: `${cantiere.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/60 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Budget Stanziato: <strong className="text-slate-300">{formatBudget(Number(cantiere.budget))}</strong></span>
                    <a href="/dashboard/cantieri" className="text-amber-500 font-bold hover:text-amber-400 transition-colors text-right">
                      Iscepiona Cantiere ➔
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  )
}