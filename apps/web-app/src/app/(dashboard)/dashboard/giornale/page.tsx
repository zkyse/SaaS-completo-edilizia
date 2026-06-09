'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface ReportData {
  id: string
  report_date: string
  description: TEXT
  weather: string
  notes: string
  projects: { name: string }
}

interface ProjectSelect {
  id: string
  name: string
}

export default function GiornaleLavoriPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState<ReportData[]>([])
  const [projects, setProjects] = useState<ProjectSelect[]>([])
  const [selectedProjectFilter, setSelectedProjectFilter] = useState('Tutti')

  // Stati per il form del nuovo rapportino
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newProjectId, setNewProjectId] = useState('')
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0])
  const [newDescription, setNewDescription] = useState('')
  const [newWeather, setNewWeather] = useState('Sereno')
  const [newNotes, setNewNotes] = useState('')

  const fetchData = async () => {
    try {
      const { data: repData, error: repError } = await supabase
        .from('daily_reports')
        .select('id, report_date, description, weather, notes, projects(name)')
        .order('report_date', { ascending: false })

      const { data: projData, error: projError } = await supabase
        .from('projects')
        .select('id, name')
        .order('name', { ascending: true })

      if (!repError && repData) setReports(repData as any)
      if (!projError && projData) setProjects(projData)
    } catch (error) {
      console.error('Errore caricamento giornale lavori:', error)
    }
  }

  useEffect(() => {
    const checkSessionAndFetch = async () => {
      setLoading(true)
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        window.location.href = '/login'
        return
      }
      await fetchData()
      setLoading(false)
    }
    checkSessionAndFetch()
  }, [supabase])

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newProjectId || !newDescription) {
      alert('Seleziona un cantiere e inserisci una descrizione delle attività.')
      return
    }

    try {
      setIsSaving(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single()

      if (!profile?.tenant_id) return

      const { error } = await supabase.from('daily_reports').insert([
        {
          tenant_id: profile.tenant_id,
          project_id: newProjectId,
          report_date: newDate,
          description: newDescription,
          weather: newWeather,
          notes: newNotes || null
        }
      ])

      if (error) throw error

      setNewProjectId('')
      setNewDescription('')
      setNewNotes('')
      setIsModalOpen(false)
      await fetchData()
    } catch (error) {
      console.error('Errore salvataggio rapportino:', error)
      alert('Impossibile salvare il rapportino.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteReport = async (id: string, date: string) => {
    const conferma = window.confirm(`Eliminare il rapportino del ${date}?`)
    if (!conferma) return

    try {
      const { error } = await supabase.from('daily_reports').delete().eq('id', id)
      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Errore rimozione rapportino:', error)
    }
  }

  const reportFiltrati = reports.filter(r => {
    return selectedProjectFilter === 'Tutti' || r.projects?.name === selectedProjectFilter
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A13] text-slate-100 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Apertura Registro Giornale dei Lavori...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans flex relative overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-slate-800 bg-[#0B0F19]/80 backdrop-blur-xl p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center p-1.5">
              <svg className="h-full w-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="26" width="60" height="7" rx="1.5" fill="#f59e0b" />
                <path d="M26 21L50 12L74 21H26Z" fill="#ffffff" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-black tracking-wider text-white">HADRIAN OS</h2>
              <p className="text-[10px] text-amber-500 tracking-widest font-bold">CORE v1.0</p>
            </div>
          </div>

<nav className="space-y-1">
  <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📊 Plancia di Comando</a>
  <a href="/dashboard/cantieri" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🏗️ Gestione Cantieri</a>
  <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">👷 Forza Lavoro</a>
  <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🚚 Flotta & Mezzi</a>
  <a href="/dashboard/giornale" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">📋 Giornale Lavori</a>
  <a href="/dashboard/contabilita" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">💸 Contabilità & MOL</a>
  <a href="/dashboard/timbrature" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🕒 Presenze GPS</a>
  <a href="/dashboard/fornitori" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🤝 Subappalti & Foto</a>
</nav>
        </div>
      </aside>

      {/* CONTENUTO PRINCIPALE */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">GIORNALE DEI LAVORI</h1>
            <p className="text-xs text-slate-500 mt-0.5">Registro cronologico degli stati avanzamento, attività giornaliere e note tecniche di cantiere.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90 transition-all shadow-lg shadow-amber-500/10">
            ＋ Compila Rapportino Giornaliero
          </button>
        </div>

        {/* FILTRO CANTIERE */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md flex flex-col md:flex-row gap-4 items-center justify-between">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Filtra Registro per Cantiere:</span>
          <select 
            value={selectedProjectFilter} 
            onChange={(e) => setSelectedProjectFilter(e.target.value)}
            className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500 w-full md:w-72"
          >
            <option value="Tutti">Vedi tutti i cantieri</option>
            {projects.map((p) => (
              <option key={p.id} value={p.name}>{p.name}</option>
            ))}
          </select>
        </div>

        {/* TIMELINE DEI RAPPORTINI */}
        {reportFiltrati.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 text-sm">Nessun rapportino inserito per questa selezione.</div>
        ) : (
          <div className="space-y-4">
            {reportFiltrati.map((rep) => (
              <div key={rep.id} className="p-5 border border-slate-800 bg-[#0b101d]/60 rounded-2xl space-y-3 relative group">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-slate-800/60 pb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono bg-slate-900 px-2 py-1 rounded text-amber-500 border border-slate-800 font-bold">{rep.report_date}</span>
                    <span className="text-xs font-bold text-slate-200">🏗️ Cantiere: {rep.projects?.name}</span>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-900">🌤️ Meteo: <strong>{rep.weather}</strong></span>
                    <button onClick={() => handleDeleteReport(rep.id, rep.report_date)} className="text-red-500 hover:text-red-400 font-bold text-[11px] transition-colors">Elimina ✕</button>
                  </div>
                </div>
                <div className="text-xs text-slate-300 space-y-2">
                  <p className="font-semibold text-slate-400 uppercase tracking-wider text-[10px]">Descrizione Lavori:</p>
                  <p className="whitespace-pre-line leading-relaxed bg-slate-950/40 p-3 rounded-xl border border-slate-900 text-slate-200">{rep.description}</p>
                </div>
                {rep.notes && (
                  <div className="text-xs text-amber-400 bg-amber-500/5 p-3 rounded-xl border border-amber-500/10">
                    <span className="font-bold uppercase text-[9px] tracking-wider block text-amber-500 mb-1">⚠️ Note del Direttore di Cantiere / Imprevisti:</span>
                    {rep.notes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ================= MODAL NUOVO RAPPORTINO ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-lg bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-base font-black text-white tracking-wide">COMPILAZIONE REGISTRO GIORNALIERO</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-300 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateReport} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Cantiere Riferimento</label>
                  <select required value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500">
                    <option value="">Seleziona cantiere...</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Data Riferimento</label>
                  <input type="date" required value={newDate} onChange={(e) => setNewDate(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Meteo Rinvenuto</label>
                <select value={newWeather} onChange={(e) => setNewWeather(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500">
                  <option value="Sereno">☀️ Sereno / Buono</option>
                  <option value="Coperto">☁️ Coperto</option>
                  <option value="Pioggia / Fango">🌧️ Pioggia / Fango</option>
                  <option value="Vento Forte">💨 Vento Forte</option>
                  <option value="Neve / Gelo">❄️ Neve / Gelo</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Descrizione Lavorazioni ed Avanzamenti</label>
                <textarea required rows={4} placeholder="Scrivi qui i lavori eseguiti, materiali posati e squadre operative..." value={newDescription} onChange={(e) => setNewDescription(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500 resize-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Annotazioni di Rilievo / Imprevisti (Opzionale)</label>
                <textarea rows={2} placeholder="Note su ritardi fornitori, fermi macchina o visite ispettive..." value={newNotes} onChange={(e) => setNewNotes(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500 resize-none" />
              </div>

              <div className="pt-2 flex gap-3 justify-end text-xs">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold">Annulla</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black">{isSaving ? 'Archiviazione...' : 'Metti a Registro'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}