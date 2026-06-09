'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

interface Vendor {
  id: string
  company_name: string
  vat_number: string
  durc_status: string
  durc_url: string | null
}

interface ProjectPhoto {
  id: string
  created_at: string
  photo_url: string
  ai_safety_check: string
  projects: { name: string }
}

export default function FornitoriPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [photos, setPhotos] = useState<ProjectPhoto[]>([])
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([])

  // Stati per i form
  const [newVendorName, setNewVendorName] = useState('')
  const [newVendorVat, setNewVendorVat] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState('')
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  const fetchData = async () => {
    try {
      const { data: vData } = await supabase.from('vendors').select('*').order('company_name', { ascending: true })
      const { data: pData } = await supabase.from('project_photos').select('id, created_at, photo_url, ai_safety_check, projects(name)').order('created_at', { ascending: false })
      const { data: projData } = await supabase.from('projects').select('id, name')

      if (vData) setVendors(vData)
      if (pData) setPhotos(pData as any)
      if (projData) setProjects(projData)
    } catch (err) {
      console.error(err)
    }
  }

  useEffect(() => {
    fetchData().then(() => setLoading(false))
  }, [])

  // Inserimento Fornitore
  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newVendorName) return

    const { data: user } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user.user?.id).single()
    if (!profile?.tenant_id) return

    await supabase.from('vendors').insert([
      { tenant_id: profile.tenant_id, company_name: newVendorName, vat_number: newVendorVat }
    ])

    setNewVendorName('')
    setNewVendorVat('')
    await fetchData()
  }

  // Caricamento Foto nello Storage e tracciamento nel database
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !selectedProjectId) {
      alert('Seleziona prima il cantiere di riferimento.')
      return
    }

    try {
      setUploadingPhoto(true)
      const file = e.target.files[0]
      const fileExt = file.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `cantiere_${selectedProjectId}/${fileName}`

      // Upload su Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('hadrian-files')
        .upload(filePath, file)

      if (uploadError) throw uploadError

      // Generazione URL pubblico
      const { data: { publicUrl } } = supabase.storage.from('hadrian-files').getPublicUrl(filePath)

      const { data: user } = await supabase.auth.getUser()
      const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user.user?.id).single()

      // Salvataggio metadati nel DB
      await supabase.from('project_photos').insert([
        {
          tenant_id: profile?.tenant_id,
          project_id: selectedProjectId,
          photo_url: publicUrl,
          uploaded_by: user.user?.id
        }
      ])

      await fetchData()
      alert('Foto caricata nell\'archivio cloud di cantiere!')
    } catch (err) {
      console.error(err)
      alert('Errore durante l\'upload della foto.')
    } finally {
      setUploadingPhoto(false)
    }
  }

  if (loading) return <div className="text-center p-12 text-slate-500 font-mono text-xs">Apertura Portale Appalti & Media...</div>

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans flex">
      {/* SIDEBAR COMPLETA */}
      <aside className="w-64 border-r border-slate-800 bg-[#0B0F19]/80 p-6 space-y-8 shrink-0">
        <h2 className="text-sm font-black tracking-wider text-white">HADRIAN OS</h2>
<nav className="space-y-1">
  <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📊 Plancia di Comando</a>
  <a href="/dashboard/cantieri" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🏗️ Gestione Cantieri</a>
  <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">👷 Forza Lavoro</a>
  <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🚚 Flotta & Mezzi</a>
  <a href="/dashboard/giornale" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📋 Giornale Lavori</a>
  <a href="/dashboard/contabilita" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">💸 Contabilità & MOL</a>
  <a href="/dashboard/timbrature" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🕒 Presenze GPS</a>
  <a href="/dashboard/fornitori" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">🤝 Subappalti & Foto</a>
</nav>
      </aside>

      {/* CORPO CENTRALIZZATO */}
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-black text-white">SUBAPPALTI & ARCHIVIO FOTOGRAFICO</h1>
          <p className="text-xs text-slate-500">Monitoraggio imprese esterne, conformità DURC e raccolta documentazione fotografica.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* SEZIONE FORNITORI / SUBAPPALTI */}
          <div className="lg:col-span-1 space-y-6">
            <div className="p-5 rounded-2xl border border-slate-800 bg-[#0B0F19]/60 space-y-4">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Aggiungi Impresa / Fornitore</h2>
              <form onSubmit={handleCreateVendor} className="space-y-3 text-xs">
                <input type="text" required placeholder="Ragione Sociale ditta..." value={newVendorName} onChange={e => setNewVendorName(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200" />
                <input type="text" placeholder="Partita IVA..." value={newVendorVat} onChange={e => setNewVendorVat(e.target.value)} className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200" />
                <button type="submit" className="w-full py-2 bg-amber-500 text-slate-950 font-bold rounded-xl">Registra Impresa</button>
              </form>
            </div>

            <div className="p-5 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 space-y-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Anagrafiche Esterne</h2>
              <div className="space-y-2 text-xs">
                {vendors.map(v => (
                  <div key={v.id} className="p-3 bg-slate-950/40 border border-slate-900 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-bold text-slate-200">{v.company_name}</p>
                      <p className="text-[10px] text-slate-500">P.IVA: {v.vat_number || 'N/D'}</p>
                    </div>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold">{v.durc_status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* SEZIONE ARCHIVIO FOTOGRAFICO CLOUD */}
          <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-800/60 pb-3">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Deposito Rilievi Fotografici</h2>
              <div className="flex gap-2 text-xs w-full sm:w-auto">
                <select value={selectedProjectId} onChange={e => setSelectedProjectId(e.target.value)} className="p-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-300">
                  <option value="">Seleziona cantiere per upload...</option>
                  {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
                <label className={`px-3 py-2 bg-emerald-600 text-white font-bold rounded-xl cursor-pointer text-center text-[11px] ${!selectedProjectId && 'opacity-30 cursor-not-allowed'}`}>
                  {uploadingPhoto ? 'Caricamento...' : '📷 Carica Foto'}
                  <input type="file" accept="image/*" disabled={!selectedProjectId || uploadingPhoto} onChange={handlePhotoUpload} className="hidden" />
                </label>
              </div>
            </div>

            {/* GRIGLIA FOTO */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {photos.map(p => (
                <div key={p.id} className="border border-slate-800 bg-slate-950/60 rounded-xl overflow-hidden group relative flex flex-col justify-between">
                  <div className="aspect-video w-full bg-slate-900 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.photo_url} alt="Cantiere" className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2.5 text-[10px] space-y-1">
                    <p className="text-slate-300 font-bold truncate">🏗️ {p.projects?.name}</p>
                    <p className="text-slate-500 font-mono">{new Date(p.created_at).toLocaleDateString('it-IT')}</p>
                    <div className="pt-1 flex items-center justify-between">
                      <span className="text-[9px] uppercase font-black tracking-wider text-amber-500">🛡️ IA: {p.ai_safety_check}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </main>
    </div>
  )
}