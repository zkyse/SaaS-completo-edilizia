'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface FleetData {
  id: string
  name: string
  plate: string
  type: string
  status: string
  project_id: string | null
  projects?: { name: string } | null
}

interface ProjectSelect {
  id: string
  name: string
}

export default function FlottaPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [fleet, setFleet] = useState<FleetData[]>([])
  const [projects, setProjects] = useState<ProjectSelect[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('Tutti')

  // Stati per il form di inserimento
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newName, setNewName] = useState('')
  const [newPlate, setNewPlate] = useState('')
  const [newType, setNewType] = useState('Mezzo Pesante')
  const [newProjectId, setNewProjectId] = useState('')

  // Scarica parco mezzi e cantieri
  const fetchData = async () => {
    try {
      const { data: fleetData, error: fleetError } = await supabase
        .from('fleet')
        .select('id, name, plate, type, status, project_id, projects(name)')
        .order('name', { ascending: true })

      const { data: projData, error: projError } = await supabase
        .from('projects')
        .select('id, name')
        .order('name', { ascending: true })

      if (!fleetError && fleetData) setFleet(fleetData as any)
      if (!projError && projData) setProjects(projData)
    } catch (error) {
      console.error('Errore caricamento flotta:', error)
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

  // Inserimento nuovo mezzo
  const handleCreateVehicle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName) return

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

      const { error } = await supabase.from('fleet').insert([
        {
          tenant_id: profile.tenant_id,
          name: newName,
          plate: newPlate || null,
          type: newType,
          project_id: newProjectId === '' ? null : newProjectId,
          status: newProjectId === '' ? 'Disponibile' : 'In Uso'
        }
      ])

      if (error) throw error

      setNewName('')
      setNewPlate('')
      setNewProjectId('')
      setIsModalOpen(false)
      await fetchData()
    } catch (error) {
      console.error('Errore salvataggio veicolo:', error)
      alert('Errore durante il salvataggio del mezzo.')
    } finally {
      setIsSaving(false)
    }
  }

  // Rimozione veicolo
  const handleDeleteVehicle = async (id: string, name: string) => {
    const conferma = window.confirm(`Vuoi davvero rimuovere il mezzo "${name}" dalla flotta aziendale?`)
    if (!conferma) return

    try {
      const { error } = await supabase.from('fleet').delete().eq('id', id)
      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Errore rimozione mezzo:', error)
      alert('Impossibile rimuovere il mezzo selezionato.')
    }
  }

  const fleetFiltrata = fleet.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (f.plate && f.plate.toLowerCase().includes(searchQuery.toLowerCase()))
    const matchesType = filterType === 'Tutti' || f.type === filterType
    return matchesSearch && matchesType
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A13] text-slate-100 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Censimento Parco Mezzi...</p>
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
  <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">🚚 Flotta & Mezzi</a>
  <a href="/dashboard/giornale" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📋 Giornale Lavori</a>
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
            <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">LOGISTICA FLOTTA & MEZZI</h1>
            <p className="text-xs text-slate-500 mt-0.5">Monitoraggio macchinari pesanti, furgoni da carico e allocazione logistica nei cantieri.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90 transition-all shadow-lg shadow-amber-500/10">
            ＋ Registra Nuovo Mezzo
          </button>
        </div>

        {/* FILTRI */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="w-full md:w-96 relative">
            <span className="absolute left-3.5 top-2.5 text-slate-500 text-xs">🔍</span>
            <input 
              type="text"
              placeholder="Cerca mezzo per modello o targa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
            {['Tutti', 'Mezzo Pesante', 'Furgone', 'Attrezzatura'].map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterType === type ? 'bg-amber-500/10 border border-amber-500 text-amber-400' : 'bg-slate-900 border border-slate-800 text-slate-400'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* GRIGLIA FLOTTA */}
        {fleetFiltrata.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 text-sm"> Nessun macchinario registrato risponde ai criteri.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fleetFiltrata.map((mezzo) => (
              <div key={mezzo.id} className="border border-slate-800 bg-[#0b101d]/60 rounded-2xl p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-slate-100 line-clamp-1">🚚 {mezzo.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">Cod/Targa: <span className="text-slate-300 font-mono">{mezzo.plate || 'N/D'}</span></p>
                  </div>
                  <span className={`text-[9px] uppercase font-black tracking-wider px-2 py-0.5 rounded ${
                    mezzo.status === 'Disponibile' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10' : 'bg-amber-500/10 text-amber-400 border border-amber-500/10'
                  }`}>
                    {mezzo.status}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-900 text-xs">
                  <p className="text-slate-500">Posizione Attuale:</p>
                  <p className="text-amber-400 font-medium mt-0.5 truncate">
                    {mezzo.projects?.name ? `🏗️ ${mezzo.projects.name}` : '📦 In Deposito / Libero'}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/60 flex justify-between items-center text-xs">
                  <span className="text-[10px] bg-slate-900 px-2 py-1 rounded text-slate-400 border border-slate-800">{mezzo.type}</span>
                  <button 
                    onClick={() => handleDeleteVehicle(mezzo.id, mezzo.name)}
                    className="text-red-400 hover:text-red-300 text-[11px] font-semibold"
                  >
                    Rimuovi ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ================= MODAL INSERIMENTO MEZZO ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-base font-black text-white tracking-wide">REGISTRAZIONE NUOVO CESPITE / MEZZO</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-300 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateVehicle} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Modello / Descrizione Mezzo</label>
                <input type="text" required placeholder="Es. Miniescavatore Yanmar SV16" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Categoria</label>
                  <select value={newType} onChange={(e) => setNewType(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500">
                    <option value="Mezzo Pesante">Mezzo Pesante</option>
                    <option value="Furgone">Furgone</option>
                    <option value="Attrezzatura">Attrezzatura</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Targa / N. Serie</label>
                  <input type="text" placeholder="Es. AA123BB" value={newPlate} onChange={(e) => setNewPlate(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Dislocazione Logistica (Cantiere)</label>
                <select value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 focus:outline-none focus:border-amber-500">
                  <option value="">In Deposito (Disponibile)</option>
                  {projects.map((proj) => (
                    <option key={proj.id} value={proj.id}>{proj.name}</option>
                  ))}
                </select>
              </div>
              <div className="pt-4 flex gap-3 justify-end text-xs">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold">Annulla</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black">{isSaving ? 'Registrazione...' : 'Aggiungi al Parco Mezzi'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}