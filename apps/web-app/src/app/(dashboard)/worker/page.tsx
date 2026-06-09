'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'

export default function WorkerClockPage() {
  const supabase = createClient()
  const [loading, setLoading] = useState(true)
  const [projects, setProjects] = useState<{ id: string; name: string }[]>([])
  const [selectedProject, setSelectedProject] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [geoStatus, setGeoStatus] = useState('')
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const initWorker = async () => {
      // 1. Recupera l'utente loggato
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        window.location.href = '/login'
        return
      }

      // 2. Recupera il profilo e l'ID dipendente associato
      const { data: profile } = await supabase
        .from('profiles')
        .select('tenant_id, employee_id')
        .eq('id', user.id)
        .single()

      if (profile?.employee_id) {
        setEmployeeId(profile.employee_id)
      } else {
        alert("Errore: questo account utente non è associato a nessun operaio in anagrafica.")
      }

      // 3. Carica la lista dei cantieri aperti per il tenant
      const { data: projData } = await supabase
        .from('projects')
        .select('id, name')
        .eq('status', 'ATTIVO') // mostra solo i cantieri aperti

      if (projData) setProjects(projData)
      setLoading(false)
    }

    initWorker()
  }, [])

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeoStatus('GPS non supportato dal telefono.')
      return
    }
    setGeoStatus('Acquisizione GPS...')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setGeoStatus('📍 Posizione acquisita!')
      },
      () => setGeoStatus('❌ Attiva il GPS nelle impostazioni del telefono.'),
      { enableHighAccuracy: true }
    )
  }

  const handleClock = async (type: 'INGRESSO' | 'USCITA') => {
    if (!selectedProject || !employeeId || !coords) {
      alert('Seleziona il cantiere e acquisisci la posizione GPS.')
      return
    }

    try {
      setIsSubmitting(true)
      const { data: user } = await supabase.auth.getUser()
      const { data: profile } = await supabase.from('profiles').select('tenant_id').eq('id', user.user?.id).single()

      await supabase.from('clocks').insert([
        {
          tenant_id: profile?.tenant_id,
          employee_id: employeeId,
          project_id: selectedProject,
          clock_type: type,
          latitude: coords.lat,
          longitude: coords.lng
        }
      ])

      setCoords(null)
      setGeoStatus('')
      alert(`Timbratura di ${type} registrata con successo!`)
    } catch (err) {
      console.error(err)
      alert('Errore di rete durante la timbratura.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <div className="text-center p-12 text-slate-500 font-mono text-xs">Caricamento Terminale...</div>

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-6 text-center shadow-2xl">
        <div>
          <h1 className="text-xl font-black text-white tracking-wide">HADRIAN OS</h1>
          <p className="text-[11px] text-slate-500 uppercase mt-0.5 tracking-wider font-bold">Terminale Operai Singolo</p>
        </div>

        <div className="space-y-4 text-left text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Seleziona il tuo Cantiere odierno</label>
            <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)} className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 font-medium">
              <option value="">-- Dove ti trovi adesso? --</option>
              {projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>

          <button type="button" onClick={requestLocation} className="w-full py-2.5 bg-slate-900 border border-slate-800 text-slate-300 font-bold rounded-xl flex items-center justify-center gap-2">
            📡 Attiva Satelliti GPS
          </button>
          {geoStatus && <p className="text-[10px] text-center text-amber-400 font-bold">{geoStatus}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4 pt-2">
          <button disabled={!coords || isSubmitting} onClick={() => handleClock('INGRESSO')} className="py-4 bg-emerald-600 text-white font-black rounded-xl disabled:opacity-20 uppercase text-xs tracking-wider shadow-lg shadow-emerald-900/20">
            🟢 INIZIO
          </button>
          <button disabled={!coords || isSubmitting} onClick={() => handleClock('USCITA')} className="py-4 bg-red-600 text-white font-black rounded-xl disabled:opacity-20 uppercase text-xs tracking-wider shadow-lg shadow-red-900/20">
            🔴 FINE
          </button>
        </div>

        <button onClick={() => supabase.auth.signOut().then(() => window.location.href = '/login')} className="text-[10px] text-slate-600 hover:text-slate-400 underline pt-2 block mx-auto">
          Disconnetti account
        </button>
      </div>
    </div>
  )
}