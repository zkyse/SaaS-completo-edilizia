'use client'

import { useState, useEffect } from 'react'

interface VoceComputo {
  id: string
  categoria: string
  descrizione: string
  quantita: number
  unita_misura: string
  prezzo_unitario: number
  costo_interno_u: number
}

export default function ContabilitaPage() {
  // Stato per il Budget Stanziato iniziale del cantiere (es. €85.000 come da tuo screen)
  const [budgetStanziato, setBudgetStanziato] = useState<number>(85000)

  const [voci, setVoci] = useState<VoceComputo[]>([
    { id: '1', categoria: "Demolizioni", descrizione: "Demolizione e rimozione elementi strutturali e tramezzature", quantita: 120, unita_misura: "MQ", prezzo_unitario: 25, costo_interno_u: 12 },
    { id: '2', categoria: "Impiantistica", descrizione: "Rifacimento dorsali tecnologiche e quadri di distribuzione bagno", quantita: 1, unita_misura: "CORPO", prezzo_unitario: 21250, costo_interno_u: 12750 },
    { id: '3', categoria: "Opere Murarie", descrizione: "Ricostruzioni, tramezzi e intonaci termoisolanti interni", quantita: 240, unita_misura: "MQ", prezzo_unitario: 45, costo_interno_u: 22 },
  ])

  const [inputIA, setInputIA] = useState('')
  const [generando, setGenerando] = useState(false)

  // Funzione per aggiornare qualsiasi campo di una voce
  const updateVoce = (id: string, field: keyof VoceComputo, value: any) => {
    setVoci(voci.map(v => v.id === id ? { ...v, [field]: value } : v))
  }

const salvaDati = async () => {
    const res = await fetch('/api/contabilita', {
      method: 'POST',
      body: JSON.stringify({ budgetStanziato, voci })
    })
    if (res.ok) alert("Dati salvati su Supabase!")
        useEffect(() => {
    fetch('/api/contabilita')
      .then(res => res.json())
      .then(data => {
        setVoci(data.voci)
      })
  }, [])
  }

  // Funzione per eliminare una voce
  const eliminaVoce = (id: string) => {
    setVoci(voci.filter(v => v.id !== id))
  }

  // Funzione per aggiunta manuale di una riga vuota
  const aggiungiVoceManuale = () => {
    const nuovaVoce: VoceComputo = {
      id: `manual-${Date.now()}`,
      categoria: "NUOVA CATEGORIA",
      descrizione: "Scrivi qui la descrizione della lavorazione...",
      quantita: 1,
      unita_misura: "MQ",
      prezzo_unitario: 0,
      costo_interno_u: 0,
    }
    setVoci([...voci, nuovaVoce])
  }

  // Chiamata all'API di Gemini
  const gestisciGenerazioneIA = async () => {
    if (!inputIA.trim()) return
    try {
      setGenerando(true)
      const res = await fetch('/api/generate-computo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: inputIA })
      })
      
      if (!res.ok) throw new Error("Errore API")
      const nuoveVociAIGenerate = await res.json()

      const vociFormattate: VoceComputo[] = nuoveVociAIGenerate.map((v: any, index: number) => ({
        id: `ai-${Date.now()}-${index}`,
        categoria: v.categoria,
        descrizione: v.descrizione,
        quantita: v.quantita,
        unita_misura: v.unita_misura,
        prezzo_unitario: v.prezzo_unitario,
        costo_interno_u: v.costo_interno_u
      }))

      setVoci([...voci, ...vociFormattate])
      setInputIA('')
    } catch (err) {
      console.error(err)
      alert("Impossibile generare le voci in questo momento.")
    } finally {
      setGenerando(false)
    }
  }

  // Calcoli Finanziari
  const totaleComputato = voci.reduce((acc, v) => acc + (v.quantita * v.prezzo_unitario), 0)
  const totaleCostiVivi = voci.reduce((acc, v) => acc + (v.quantita * v.costo_interno_u), 0)
  
  // Calcolo della differenza rispetto al Budget Stanziato
  const differenzaBudget = budgetStanziato - totaleComputato
  const isSottoBudget = differenzaBudget >= 0

  // Calcolo del MOL reale sulle voci inserite
  const molValore = totaleComputato - totaleCostiVivi
  const molPercentuale = totaleComputato > 0 ? (molValore / totaleComputato) * 100 : 0

  const formatEuro = (val: number) => {
    return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(val)
  }

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans flex">
      
      {/* SIDEBAR */}
      <aside className="w-64 border-r border-slate-800 bg-[#0B0F19]/80 backdrop-blur-xl p-6 flex flex-col justify-between shrink-0">
        <div className="space-y-8">
          <div className="flex items-center gap-3 group">
            <div className="h-10 w-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center p-1.5 shadow-inner">
              <svg className="h-full w-full" viewBox="0 0 100 100" fill="none">
                <defs>
                  <linearGradient id="dash-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#fbbf24" /><stop offset="60%" stopColor="#f97316" /><stop offset="100%" stopColor="#ea580c" />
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
            <a href="/dashboard" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📊 Plancia di Comando</a>
            <a href="/dashboard/cantieri" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🏗️ Gestione Cantieri</a>
            <a href="/dashboard/lavoro" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">👷 Forza Lavoro</a>
            <a href="/dashboard/flotta" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🚚 Flotta & Mezzi</a>
            <a href="/dashboard/giornale" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">📋 Giornale Lavori</a>
            <a href="/dashboard/contabilita" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-amber-500/10 to-transparent border-l-2 border-amber-500 text-amber-400 text-sm font-semibold">💸 Contabilità & MOL</a>
            <a href="/dashboard/timbrature" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🕒 Presenze GPS</a>
            <a href="/dashboard/fornitori" className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900/50 text-sm transition-all">🤝 Subappalti & Foto</a>
          </nav>
        </div>
        <div className="border-t border-slate-800 pt-4 text-xs font-bold text-slate-500">AD // Nexify Admin</div>
      </aside>

      {/* CONTENUTO PRINCIPALE */}
      <main className="flex-1 p-8 space-y-6 overflow-y-auto">
        <div>
          <h1 className="text-2xl font-black text-white uppercase tracking-wide">Contabilità di Cantiere</h1>
          <p className="text-xs text-slate-500 mt-0.5">Controllo di gestione avanzato con monitoraggio dello scostamento budget.</p>
        </div>

        {/* PANNELLO KPI RIGENERATO (CON BUDGET E DIFFERENZA BI-COLORE) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 rounded-2xl border border-slate-800 bg-[#0B0F19]/40 backdrop-blur-md">
          
          {/* Cantiere e Budget Editabile */}
          <div className="md:col-span-1 space-y-1">
            <h2 className="text-base font-black text-white tracking-wide truncate">Edificio Residenziale 8</h2>
            <div className="flex flex-col gap-1 pt-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Budget Stanziato (€)</label>
              <input 
                type="number"
                value={budgetStanziato}
                onChange={(e) => setBudgetStanziato(Number(e.target.value))}
                className="w-32 bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1 text-xs font-black text-amber-400 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
<button

onClick={salvaDati}

className="bg-emerald-600 px-4 py-2 rounded-xl text-[11px] font-black uppercase text-white"

>

Salva nel Database

</button> 


          {/* Totale Computato Corrente */}
          <div className="flex flex-col justify-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Totale Computato</p>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Totale Computato</p>
<p className="text-xl font-black text-slate-200 mt-0.5">{formatEuro(totaleComputato)}</p>
          </div>

          {/* KPI DIFFERENZA BUDGET */}
          <div className="flex flex-col justify-center">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Differenza / Residuo</p>
            <p className={`text-xl font-black mt-0.5 ${isSottoBudget ? 'text-blue-400' : 'text-red-400'}`}>
              {isSottoBudget ? `+${formatEuro(differenzaBudget)}` : formatEuro(differenzaBudget)}
            </p>
            <span className={`inline-block w-fit mt-1 text-[9px] font-extrabold px-2 py-0.5 rounded-md border ${
              isSottoBudget 
                ? 'bg-blue-500/5 border-blue-500/10 text-blue-400' 
                : 'bg-red-500/5 border-red-500/10 text-red-400 animate-pulse'
            }`}>
              {isSottoBudget ? '🟢 Nei limiti del Budget' : '🚨 Sforamento rilevato'}
            </span>
          </div>

          {/* Calcolo del MOL */}
          <div className="flex flex-col justify-center text-left md:text-right md:items-end">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">MOL (Margine Lordo)</p>
            <p className="text-2xl font-black text-emerald-400 mt-0.5">{formatEuro(molValore)}</p>
            <span className="inline-block mt-1 text-[10px] font-extrabold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
              {molPercentuale.toFixed(1)}% del computato
            </span>
          </div>

        </div>

        {/* CONTROLLI DI CREAZIONE (GEMINI + TASTO MANUALE AFFIANCATO) */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
          <div className="flex-1 p-3 rounded-xl border border-purple-500/20 bg-purple-500/[0.02] flex flex-col sm:flex-row items-center gap-3">
            <div className="text-xs font-bold text-purple-400 whitespace-nowrap flex items-center gap-1.5 shrink-0">
              <span>✨</span> Gemini:
            </div>
            <input 
              type="text"
              value={inputIA}
              onChange={(e) => setInputIA(e.target.value)}
              disabled={generando}
              placeholder="Chiedi a Gemini di iniettare voci (es: 'Rifacimento intonaci per 140 mq')"
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-xs font-medium text-slate-200 placeholder-slate-600 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <button 
              onClick={gestisciGenerazioneIA}
              disabled={generando || !inputIA.trim()}
              className="w-full sm:w-auto h-8 px-4 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-900 disabled:text-slate-600 text-white text-[11px] font-black uppercase tracking-wider rounded-lg transition-all shrink-0 flex items-center justify-center"
            >
              {generando ? 'Elaborazione...' : 'Genera ➔'}
            </button>
          </div>

          <button
            onClick={aggiungiVoceManuale}
            className="px-5 py-3 lg:py-0 lg:h-[62px] rounded-xl border border-dashed border-slate-700 hover:border-amber-500/40 bg-slate-950/40 hover:bg-amber-500/[0.02] text-slate-400 hover:text-amber-400 text-xs font-bold transition-all flex items-center justify-center gap-2 shrink-0 group"
          >
            <span className="text-base group-hover:scale-110 transition-transform">➕</span> 
            Aggiungi Voce Manuale
          </button>
        </div>

        {/* TABELLA EDITABILE */}
        <div className="bg-[#0B0F19]/60 border border-slate-800/80 rounded-2xl overflow-hidden shadow-2xl">
          <div className="px-6 py-4 bg-slate-950/40 border-b border-slate-800 flex justify-between items-center">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Voci Computate sul Progetto</h3>
            <span className="text-[10px] text-slate-500 font-bold">Clicca sui campi per modificarli al volo</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[10px] uppercase font-black text-slate-500 tracking-wider bg-slate-950/20">
                  <th className="p-4 pl-6 w-40">Categoria</th>
                  <th className="p-4">Descrizione Capitolo</th>
                  <th className="p-4 text-right w-28">Quantità</th>
                  <th className="p-4 text-right w-32">Prezzo Unitario (€)</th>
                  <th className="p-4 text-right w-32">Costo Interno (€)</th>
                  <th className="p-4 text-right w-36">Totale Lordo (€)</th>
                  <th className="p-4 text-center w-16">Azione</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                {voci.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/30 transition-colors group">
                    
                    <td className="p-3 pl-6">
                      <input 
                        type="text" 
                        value={item.categoria}
                        onChange={(e) => updateVoce(item.id, 'categoria', e.target.value)}
                        className="w-full bg-slate-950/60 border border-slate-800 rounded px-2 py-1 text-[10px] font-extrabold text-amber-500 uppercase tracking-wider focus:outline-none focus:border-amber-500 focus:bg-slate-950"
                      />
                    </td>

                    <td className="p-3">
                      <input 
                        type="text" 
                        value={item.descrizione}
                        onChange={(e) => updateVoce(item.id, 'descrizione', e.target.value)}
                        className="w-full bg-transparent hover:bg-slate-950/40 border border-transparent hover:border-slate-800 focus:bg-slate-950 focus:border-slate-700 rounded px-2 py-1 text-xs text-slate-300 focus:outline-none transition-colors"
                      />
                    </td>
                    
                    <td className="p-3 text-right whitespace-nowrap">
                      <input 
                        type="number" 
                        value={item.quantita} 
                        onChange={(e) => updateVoce(item.id, 'quantita', Number(e.target.value))} 
                        className="w-14 bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-right text-xs text-white font-bold focus:outline-none focus:border-amber-500" 
                      />
                      <input
                        type="text"
                        value={item.unita_misura}
                        onChange={(e) => updateVoce(item.id, 'unita_misura', e.target.value)}
                        className="w-10 bg-transparent text-slate-600 font-bold uppercase text-[10px] text-center focus:outline-none focus:text-slate-400"
                      />
                    </td>

                    <td className="p-3 text-right">
                      <input 
                        type="number" 
                        value={item.prezzo_unitario} 
                        onChange={(e) => updateVoce(item.id, 'prezzo_unitario', Number(e.target.value))} 
                        className="w-20 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-xs text-white font-bold focus:outline-none focus:border-amber-500" 
                      />
                    </td>

                    <td className="p-3 text-right">
                      <input 
                        type="number" 
                        value={item.costo_interno_u} 
                        onChange={(e) => updateVoce(item.id, 'costo_interno_u', Number(e.target.value))} 
                        className="w-20 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-xs text-white font-bold focus:outline-none focus:border-amber-500" 
                      />
                    </td>

                    <td className="p-3 text-right font-black text-slate-100 text-sm">
                      {formatEuro(item.quantita * item.prezzo_unitario)}
                    </td>

                    <td className="p-3 text-center">
                      <button 
                        onClick={() => eliminaVoce(item.id)}
                        className="p-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/20 border border-red-500/10 hover:border-red-500/30 text-red-400 transition-all opacity-40 group-hover:opacity-100"
                      >
                        🗑️
                      </button>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  )
}