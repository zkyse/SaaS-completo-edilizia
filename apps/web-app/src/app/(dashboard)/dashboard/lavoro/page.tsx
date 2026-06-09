'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface EmployeeData {
  id: string
  name: string
  role: string
  phone: string
  status: string
  project_id: string | null
  projects?: { name: string } | null
}

interface ProjectSelect {
  id: string
  name: string
}

export default function ForzaLavoroPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [employees, setEmployees] = useState<EmployeeData[]>([])
  const [projects, setProjects] = useState<ProjectSelect[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterRole, setFilterRole] = useState('Tutti')
  const [currentTenantId, setCurrentTenantId] = useState('')

  // Stati per il form di inserimento (Aumentati per SaaS)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [newName, setNewName] = useState('')
  const [newRole, setNewRole] = useState('Muratore')
  const [newPhone, setNewPhone] = useState('')
  const [newProjectId, setNewProjectId] = useState('')
  
  // NUOVI STATI: Credenziali per permettere all'operaio di loggarsi
  const [workerEmail, setWorkerEmail] = useState('')
  const [workerPassword, setWorkerPassword] = useState('')

  // Scarica dipendenti e cantieri associati
  const fetchData = async () => {
    try {
      const { data: empData, error: empError } = await supabase
        .from('employees')
        .select('id, name, role, phone, status, project_id, projects(name)')
        .order('name', { ascending: true })

      const { data: projData, error: projError } = await supabase
        .from('projects')
        .select('id, name')
        .order('name', { ascending: true })

      if (!empError && empData) setEmployees(empData as any)
      if (!projError && projData) setProjects(projData)
    } catch (error) {
      console.error('Errore caricamento dati forza lavoro:', error)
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

      // Recuperiamo il tenant dell'admin loggato per passarlo all'API SaaS
      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id')
        .eq('id', session.user.id)
        .single()
      
      if (profile?.tenant_id) {
        setCurrentTenantId(profile.tenant_id)
      }

      await fetchData()
      setLoading(false)
    }
    checkSessionAndFetch()
  }, [supabase])

  // Inserimento nuovo dipendente + Creazione Account Utente Automatica
  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName || !workerEmail || !workerPassword || !currentTenantId) {
      alert('Tutti i campi, incluse le credenziali di accesso, sono obbligatori per abilitare l\'operaio.')
      return
    }

    try {
      setIsSaving(true)

      // 1. Inseriamo prima l'anagrafica nella tabella "employees"
      const { data: empCreated, error: empError } = await supabase
        .from('employees')
        .insert([
          {
            tenant_id: currentTenantId,
            name: newName,
            role: newRole,
            phone: newPhone || null,
            project_id: newProjectId === '' ? null : newProjectId,
            status: 'Attivo'
          }
        ])
        .select()
        .single()

      if (empError) throw empError

      // 2. CHIAMATA ALL'API SECURA DI BACKEND PER GENERARE L'ACCOUNT AUTH DI SUPABASE
      const res = await fetch('/api/tenant/create-worker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: workerEmail,
          password: workerPassword,
          name: newName,
          role: 'WORKER',
          employeeId: empCreated.id, // Collega istantaneamente l'Auth al record dell'operaio
          tenantId: currentTenantId
        })
      })

      const apiData = await res.json()
      if (apiData.error) throw new Error(apiData.error)

      // Reset stati e chiusura interfaccia
      setNewName('')
      setNewPhone('')
      setNewProjectId('')
      setWorkerEmail('')
      setWorkerPassword('')
      setIsModalOpen(false)
      
      alert(`Perfetto! Operaio registrato. Fornisci queste credenziali al dipendente:\nEmail: ${workerEmail}\nPassword: ${workerPassword}`)
      await fetchData()
    } catch (error: any) {
      console.error('Errore salvataggio operaio SaaS:', error)
      alert(`Errore: ${error.message || 'Impossibile completare la registrazione automatica.'}`)
    } finally {
      setIsSaving(false)
    }
  }

  // FUNZIONE PER RIMUOVERE UN OPERAIO
  const handleDeleteEmployee = async (id: string, name: string) => {
    const conferma = window.confirm(`Sei sicuro di voler rimuovere l'operaio ${name} dall'anagrafica aziendale?`)
    if (!conferma) return

    try {
      const { error } = await supabase
        .from('employees')
        .delete()
        .eq('id', id)

      if (error) throw error
      await fetchData()
    } catch (error) {
      console.error('Errore durante la rimozione dell\'operaio:', error)
      alert('Impossibile rimuovere la risorsa selezionata.')
    }
  }

  const employeesFiltrati = employees.filter(e => {
    const matchesSearch = e.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.role.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRole = filterRole === 'Tutti' || e.role === filterRole
    return matchesSearch && matchesRole
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A13] text-slate-100 flex items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-amber-500 border-t-transparent"></div>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">Sincronizzazione Maestranze...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans flex relative overflow-hidden">
      
      {/* SIDEBAR ACCETTAZIONE UNIFICATA */}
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
            <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">👷 Forza Lavoro</a>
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
            <h1 className="text-2xl font-black bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">GESTIONE FORZA LAVORO</h1>
            <p className="text-xs text-slate-500 mt-0.5">Organigramma, ruoli operativi e abilitazione automatica degli operai sul campo.</p>
          </div>
          <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90 transition-all shadow-lg shadow-amber-500/10">
            ＋ Assumi & Abilita Accesso Mobile
          </button>
        </div>

        {/* FILTRI */}
        <div className="p-4 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md flex flex-col md:flex-row gap-4 justify-between items-center">
          <div className="w-full md:w-96 relative">
            <span className="absolute left-3.5 top-2.5 text-slate-500 text-xs">🔍</span>
            <input 
              type="text"
              placeholder="Cerca operaio per nome o mansione..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
            {['Tutti', 'Capocantiere', 'Muratore', 'Carpenteria', 'Gruista'].map((role) => (
              <button
                key={role}
                onClick={() => setFilterRole(role)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterRole === role ? 'bg-amber-500/10 border border-amber-500 text-amber-400' : 'bg-slate-900 border border-slate-800 text-slate-400'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* TABELLA FORZA LAVORO */}
        {employeesFiltrati.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-dashed border-slate-800 text-slate-500 text-sm"> Nessuna risorsa inserita corrisponde ai criteri impostati.</div>
        ) : (
          <div className="border border-slate-800 bg-[#0B0F19]/40 rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/60 border-b border-slate-800 text-slate-400 font-bold">
                  <th className="p-4">Nome Cognome</th>
                  <th className="p-4">Ruolo Qualifica</th>
                  <th className="p-4">Contatto Telefonico</th>
                  <th className="p-4">Cantiere Assegnato</th>
                  <th className="p-4">Stato operativo</th>
                  <th className="p-4 text-right">Azioni</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {employeesFiltrati.map((operaio) => (
                  <tr key={operaio.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4 font-bold text-slate-200">{operaio.name}</td>
                    <td className="p-4"><span className="px-2 py-1 rounded bg-slate-900 text-slate-400 border border-slate-800">{operaio.role}</span></td>
                    <td className="p-4 text-slate-400">{operaio.phone || '—'}</td>
                    <td className="p-4 text-amber-400 font-medium">
                      {operaio.projects?.name ? `🏗️ ${operaio.projects.name}` : <span className="text-slate-600 italic">Disponibile / Non assegnato</span>}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        operaio.status === 'Attivo' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400'
                      }`}>
                        {operaio.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteEmployee(operaio.id, operaio.name)}
                        className="px-2 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded transition-all font-semibold text-[11px]"
                      >
                        🗑️ Rimuovi
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* ================= MODAL INCREMENTATO PER SAAS B2B ================= */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="w-full max-w-md bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h2 className="text-base font-black text-white tracking-wide">ANAGRAFICA & CREDENZIALI MOBILE</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-300 font-bold">✕</button>
            </div>
            
            <form onSubmit={handleCreateEmployee} className="space-y-4">
              
              {/* SEZIONE 1: DATI AZIENDALI */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-black text-amber-500 uppercase tracking-widest">1. Informazioni Anagrafiche</h3>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Nome Completo</label>
                  <input type="text" required placeholder="Es. Mario Rossi" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Qualifica</label>
                    <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 focus:outline-none focus:border-amber-500">
                      <option value="Capocantiere">Capocantiere</option>
                      <option value="Muratore">Muratore</option>
                      <option value="Carpenteria">Carpenteria</option>
                      <option value="Gruista">Gruista</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Telefono</label>
                    <input type="text" placeholder="Es. +39 333..." value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-500" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cantiere Principale</label>
                  <select value={newProjectId} onChange={(e) => setNewProjectId(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-400 focus:outline-none focus:border-amber-500">
                    <option value="">Lascia in attesa (Nessun cantiere)</option>
                    {projects.map((proj) => (
                      <option key={proj.id} value={proj.id}>{proj.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <hr className="border-slate-800/80 my-2" />

              {/* SEZIONE 2: CREDENZIALI AUTOMATICHE PER IL DIPENDENTE */}
              <div className="space-y-3">
                <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">2. Credenziali di Accesso App</h3>
                <p className="text-[10px] text-slate-500 leading-tight">Inserisci l'email e una password iniziale. L'operaio userà questi dati per timbrare sul campo.</p>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Email Personale Operaio</label>
                  <input type="email" required placeholder="mario.rossi@gmail.com" value={workerEmail} onChange={(e) => setWorkerEmail(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Password Iniziale Telefonino</label>
                  <input type="password" required placeholder="Minimo 6 caratteri..." value={workerPassword} onChange={(e) => setWorkerPassword(e.target.value)} className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-emerald-500" />
                </div>
              </div>

              {/* TASTI AZIONE */}
              <div className="pt-4 flex gap-3 justify-end text-xs">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 font-bold">Annulla</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black">
                  {isSaving ? 'Registrazione in corso...' : 'Crea & Genera Accesso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}