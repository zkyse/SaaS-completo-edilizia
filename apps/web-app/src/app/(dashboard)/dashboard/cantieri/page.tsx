'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface ProjectData {
  id: string
  name: string
  location: string
  progress: number
  budget: number
  status: string
  created_at: string
}

export default function CantieriPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [cantieri, setCantieri] = useState<ProjectData[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('Tutti')

  // Stati per il Modal "Nuovo Cantiere"
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newName, setNewName] = useState('')
  const [newLocation, setNewLocation] = useState('')
  const [newBudget, setNewBudget] = useState('')
  const [newStatus, setNewStatus] = useState('In Corso')

  // Stati per il Drawer "Gestisci Cantiere"
  const [selectedCantiere, setSelectedCantiere] = useState<ProjectData | null>(null)
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  const [editProgress, setEditProgress] = useState(0)
  const [editStatus, setEditStatus] = useState('')
  const [isUpdating, setIsUpdating] = useState(false)

  // Recupera i cantieri dal database
  const fetchCantieri = async () => {
    try {
      const { data: projectsData, error } = await supabase
        .from('projects')
        .select('id, name, location, progress, budget, status, created_at')
        .order('created_at', { ascending: false })

      if (!error && projectsData) {
        setCantieri(projectsData)
        
        // Se il drawer è aperto, aggiorna i dati del cantiere selezionato in tempo reale
        if (selectedCantiere) {
          const updated = projectsData.find(p => p.id === selectedCantiere.id)
          if (updated) setSelectedCantiere(updated)
        }
      }
    } catch (error) {
      console.error('Errore caricamento cantieri:', error)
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
      await fetchCantieri()
      setLoading(false)
    }

    checkSessionAndFetch()
  }, [supabase])

  // Apertura pannello di gestione cantiere specifico
  const handleOpenGestisci = (cantiere: ProjectData) => {
    setSelectedCantiere(cantiere)
    setEditProgress(cantiere.progress)
    setEditStatus(cantiere.status)
    setIsDrawerOpen(true)
  }

  // Salvataggio modifiche (Avanzamento e Stato)
  const handleUpdateCantiere = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedCantiere) return

    try {
      setIsUpdating(true)

      const { error } = await supabase
        .from('projects')
        .update({
          progress: Number(editProgress),
          status: editStatus
        })
        .eq('id', selectedCantiere.id)

      if (error) throw error

      setIsDrawerOpen(false)
      await fetchCantieri()
    } catch (error) {
      console.error('Errore aggiornamento cantiere:', error)
      alert('Impossibile aggiornare i dati del cantiere.')
    } finally {
      setIsUpdating(false)
    }
  }

  // Creazione nuovo cantiere
  const handleCreateCantiere = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName || !newLocation || !newBudget) return

    try {
      setIsSaving(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', user.id)
        .single()

      if (!profile?.tenant_id) {
        alert("Impossibile associare l'azienda al cantiere.")
        return
      }

      const { error } = await supabase.from('projects').insert([
        {
          tenant_id: profile.tenant_id,
          name: newName,
          location: newLocation,
          budget: parseFloat(newBudget),
          status: newStatus,
          progress: 0
        }
      ])

      if (error) throw error

      setNewName('')
      setNewLocation('')
      setNewBudget('')
      setNewStatus('In Corso')
      setIsModalOpen(false)
      await fetchCantieri()
    } catch (error) {
      console.error('Errore durante la creazione del cantiere:', error)
      alert('Si è verificato un errore durante il salvataggio.')
    } finally {
      setIsSaving(false)
    }
  }

  const formatBudget = (value: number) => {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(value)
  }

  const cantieriFiltrati = cantieri.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          c.location.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = filterStatus === 'Tutti' || c.status === filterStatus
    return matchesSearch && matchesStatus
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A13] text-slate-100 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Caricamento Registro Cantieri...</p>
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
  <a href="/dashboard/cantieri" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">🏗️ Gestione Cantieri</a>
  <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">👷 Forza Lavoro</a>
  <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🚚 Flotta & Mezzi</a>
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
            <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
              REGISTRO OPERE E CANTIERI
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Hub di controllo, budget e avanzamento strutturale dei progetti attivi.
            </p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90 transition-all shadow-lg shadow-amber-500/10"
          >
            ＋ Apri Nuovo Cantiere
          </button>
        </div>

        {/* FILTRI */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="w-full md:w-96 relative">
            <span className="absolute left-3.5 top-2.5 text-slate-500 text-xs">🔍</span>
            <input 
              type="text"
              placeholder="Cerca per nome cantiere o località..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
            {['Tutti', 'In Corso', 'In Verifica', 'Completato'].map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  filterStatus === status 
                    ? 'bg-amber-500/10 border border-amber-500 text-amber-400' 
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* GRIGLIA */}
        {cantieriFiltrati.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 text-sm">
            Nessun cantiere corrisponde ai criteri di ricerca impostati.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cantieriFiltrati.map((cantiere) => (
              <div key={cantiere.id} className="border border-slate-800 bg-[#0b101d]/60 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-all duration-300">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-base text-slate-100 line-clamp-1">{cantiere.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">📍 {cantiere.location}</p>
                  </div>
                  <span className="text-[9px] uppercase font-black tracking-wider px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                    {cantiere.status}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Avanzamento Lavori</span>
                    <span className="text-amber-400 font-bold">{cantiere.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden p-[1px] border border-slate-900">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                      style={{ width: `${cantiere.progress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800/60 flex justify-between items-center text-xs">
                  <div>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">Budget Appalto</p>
                    <p className="font-bold text-slate-200 mt-0.5">{formatBudget(Number(cantiere.budget))}</p>
                  </div>
                  {/* Pulsante Gestisci Attivo */}
                  <button 
                    onClick={() => handleOpenGestisci(cantiere)}
                    className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-amber-400 hover:text-amber-300 hover:border-slate-700 rounded-lg font-bold transition-all text-[11px]"
                  >
                    Gestisci ➔
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* ================= MODAL CREAZIONE NUOVO CANTIERE ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-base font-black text-white tracking-wide">APRI NUOVO CANTIERE EDILIZIO</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-300 font-bold">✕</button>
            </div>
            <form onSubmit={handleCreateCantiere} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Nome dell'Opera / Progetto</label>
                <input type="text" required placeholder="Es. Edificio Residenziale" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Ubicazione / Località</label>
                <input type="text" required placeholder="Es. Bologna" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Budget Stanziato (€)</label>
                  <input type="number" required placeholder="Es. 850000" value={newBudget} onChange={(e) => setNewBudget(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Stato Iniziale</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 focus:outline-none focus:border-amber-500">
                    <option value="In Corso">In Corso</option>
                    <option value="In Verifica">In Verifica</option>
                    <option value="Completato">Completato</option>
                  </select>
                </div>
              </div>
              <div className="pt-4 flex gap-3 justify-end text-xs">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold">Annulla</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black">{isSaving ? 'Salvataggio...' : 'Registra Opera'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= SLIDE-OVER DRAWER (GESTIONE AVANZAMENTO E STATO) ================= */}
      {isDrawerOpen && selectedCantiere && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Sfondo scuro cliccabile per chiudere */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsDrawerOpen(false)} />
          
          {/* Pannello Laterale */}
          <div className="relative w-full max-w-md bg-[#0A0D16] border-l border-slate-800 h-full p-6 flex flex-col justify-between shadow-2xl z-10 animate-slideLeft">
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[9px] uppercase font-black tracking-widest text-amber-500">Pannello Direzione Lavori</span>
                  <h2 className="text-base font-black text-white uppercase tracking-wide mt-0.5">{selectedCantiere.name}</h2>
                </div>
                <button onClick={() => setIsDrawerOpen(false)} className="text-slate-500 hover:text-slate-300 font-bold text-sm">✕ Chiudi</button>
              </div>

              {/* Info fisse */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-900 space-y-2 text-xs">
                <p className="text-slate-400"><span className="text-slate-500 font-medium">📍 Ubicazione:</span> {selectedCantiere.location}</p>
                <p className="text-slate-400"><span className="text-slate-500 font-medium">💰 Valore Appalto:</span> {formatBudget(selectedCantiere.budget)}</p>
              </div>

              {/* Form di Modifica */}
              <form onSubmit={handleUpdateCantiere} className="space-y-6">
                
                {/* Controllo Avanzamento con Slider */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Percentuale Stato Avanzamento (SAL)</label>
                    <span className="text-sm font-black text-amber-400">{editProgress}%</span>
                  </div>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    step="1"
                    value={editProgress}
                    onChange={(e) => setEditProgress(Number(e.target.value))}
                    className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-600 font-semibold px-0.5">
                    <span>0% (Apertura)</span>
                    <span>50% (Metà Opera)</span>
                    <span>100% (Chiusura)</span>
                  </div>
                </div>

                {/* Controllo Stato */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Modifica Stato Cantiere</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500"
                  >
                    <option value="In Corso">In Corso</option>
                    <option value="In Verifica">In Verifica</option>
                    <option value="Completato">Completato</option>
                  </select>
                </div>

                <div className="pt-4 border-t border-slate-900 flex gap-3 justify-end text-xs">
                  <button 
                    type="button" 
                    onClick={() => setIsDrawerOpen(false)} 
                    className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold"
                  >
                    Annulla
                  </button>
                  <button 
                    type="submit" 
                    disabled={isUpdating}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black shadow-lg shadow-amber-500/10"
                  >
                    {isUpdating ? 'Aggiornamento...' : 'Salva Modifiche'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}