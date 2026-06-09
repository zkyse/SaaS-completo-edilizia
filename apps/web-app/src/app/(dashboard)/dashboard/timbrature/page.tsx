'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface ClockRow {
  id: string
  created_at: string
  clock_type: string
  latitude: number
  longitude: number
  employees: { name: string; role: string }
  projects: { name: string }
}

interface SelectionLists {
  employees: { id: string; name: string }[]
  projects: { id: string; name: string }[]
}

export default function TimbraturePage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [clocks, setClocks] = useState<ClockRow[]>([])
  const [lists, setLists] = useState<SelectionLists>({ employees: [], projects: [] })
  
  // Stati per la nuova timbratura
  const [selectedEmployee, setSelectedEmployee] = useState('')
  const [selectedProject, setSelectedProject] = useState('')
  const [geoStatus, setGeoStatus] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchData = async () => {
    try {
      const { data: clockData } = await supabase
        .from('clocks')
        .select('id, created_at, clock_type, latitude, longitude, employees(name, role), projects(name)')
        .order('created_at', { ascending: false })

      const { data: empData } = await supabase.from('employees').select('id, name').order('name', { ascending: true })
      const { data: projData } = await supabase.from('projects').select('id, name').order('name', { ascending: true })

      if (clockData) setClocks(clockData as any)
      if (empData && projData) setLists({ employees: empData, projects: projData })
    } catch (err) {
      console.error('Errore caricamento timbrature:', err)
    }
  }

  useEffect(() => {
    fetchData().then(() => setLoading(false))
  }, [])

  // Cattura coordinate GPS del browser
  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('Geolocalizzazione non supportata dal tuo browser.')
      return
    }

    setGeoStatus('Acquisizione segnale GPS in corso...')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        })
        setGeoStatus('📍 Posizione acquisita con successo!')
      },
      (error) => {
        console.error(error)
        setGeoStatus('❌ Impossibile rilevare la posizione. Controlla i permessi GPS.')
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const handleClock = async (type: 'INGRESSO' | 'USCITA') => {
    if (!selectedEmployee || !selectedProject) {
      alert('Seleziona prima l\'operaio e il cantiere.')
      return
    }
    if (!coords) {
      alert('È obbligatorio acquisire la posizione GPS prima di timbrare.')
      return
    }

    try {
      setIsSubmitting(true)
      const { data: user } = await supabase.auth.getUser()
      const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user.user?.id).single()

      if (!profile?.tenant_id) return

      const { error } = await supabase.from('clocks').insert([
        {
          tenant_id: profile.tenant_id,
          employee_id: selectedEmployee,
          project_id: selectedProject,
          clock_type: type,
          latitude: coords.lat,
          longitude: coords.lng
        }
      ])

      if (error) throw error

      setCoords(null)
      setGeoStatus('')
      await fetchData()
      alert(`Timbratura di ${type} registrata!`)
    } catch (err) {
      console.error(err)
      alert('Errore durante l\'invio della timbratura.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <div className="text-center p-12 text-slate-500">Sincronizzazione satellitare terminali...</div>

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans flex">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-slate-800 bg-[#0B0F19]/80 p-6 space-y-8 shrink-0">
        <h2 className="text-sm font-black tracking-wider text-white">HADRIAN OS</h2>
<nav className="space-y-1">
  <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📊 Plancia di Comando</a>
  <a href="/dashboard/cantieri" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🏗️ Gestione Cantieri</a>
  <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">👷 Forza Lavoro</a>
  <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🚚 Flotta & Mezzi</a>
  <a href="/dashboard/giornale" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📋 Giornale Lavori</a>
  <a href="/dashboard/contabilita" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">💸 Contabilità & MOL</a>
  <a href="/dashboard/timbrature" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">🕒 Presenze GPS</a>
  <a href="/dashboard/fornitori" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🤝 Subappalti & Foto</a>
</nav>
      </aside>

      {/* CONTENUTO PRINCIPALE */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-black text-white">REGISTRO PRESENZE GEOLOCALIZZATO</h1>
          <p className="text-xs text-slate-500 mt-0.5">Terminale di timbratura con verifica istantanea delle coordinate geografiche.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* PANNELLO DI TIMBRATURA */}
          <div className="lg:col-span-1 p-6 rounded-2xl border border-slate-800 bg-[#0B0F19]/60 space-y-4 h-fit">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Nuovo Inizio/Fine Turno</h2>
            
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Seleziona Operaio</label>
                <select value={selectedEmployee} onChange={e => setSelectedEmployee(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200">
                  <option value="">Scegli risorsa...</option>
                  {lists.employees.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Cantiere Operativo</label>
                <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200">
                  <option value="">Scegli cantiere...</option>
                  {lists.projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <div className="pt-2">
                <button type="button" onClick={requestLocation} className="w-full py-2 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-xl hover:bg-slate-850 transition-all flex items-center justify-center gap-2">
                  📡 Rileva Posizione GPS
                </button>
                {geoStatus && <p className="text-[10px] text-center mt-1.5 text-amber-400 font-medium">{geoStatus}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4">
                <button 
                  disabled={!coords || isSubmitting} 
                  onClick={() => handleClock('INGRESSO')}
                  className="py-3 bg-emerald-600 text-white font-black rounded-xl disabled:opacity-30 disabled:cursor-not-allowed uppercase text-[11px] tracking-wider"
                >
                  🟢 Ingresso
                </button>
                <button 
                  disabled={!coords || isSubmitting} 
                  onClick={() => handleClock('USCITA')}
                  className="py-3 bg-red-600 text-white font-black rounded-xl disabled:opacity-30 disabled:cursor-not-allowed uppercase text-[11px] tracking-wider"
                >
                  🔴 Uscita
                </button>
              </div>
            </div>
          </div>

          {/* TABELLA STORICO TIMBRATURE */}
          <div className="lg:col-span-2 p-6 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 space-y-4">
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Storico Registrazioni Odierne</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 font-bold">
                    <th className="pb-3">Data/Ora</th>
                    <th className="pb-3">Operaio</th>
                    <th className="pb-3">Cantiere</th>
                    <th className="pb-3">Tipo</th>
                    <th className="pb-3 text-right">Coordinate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {clocks.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-900/10">
                      <td className="py-3 text-slate-400 font-mono">{new Date(c.created_at).toLocaleString('it-IT')}</td>
                      <td className="py-3 font-bold text-slate-200">{c.employees?.name}</td>
                      <td className="py-3 text-slate-300">{c.projects?.name}</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 rounded font-black text-[10px] ${c.clock_type === 'INGRESSO' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                          {c.clock_type}
                        </span>
                      </td>
                      <td className="py-3 text-right text-slate-500 font-mono text-[10px]">
                        <a 
                          href={`https://www.google.com/maps?q=${c.latitude},${c.longitude}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="text-amber-500 hover:underline"
                        >
                          {c.latitude.toFixed(4)}, {c.longitude.toFixed(4)} 🔗
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}