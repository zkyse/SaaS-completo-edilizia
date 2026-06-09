'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

// --- ANIMAZIONI ---
const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
}

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100, damping: 20 } }
}

const scrollSectionVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
}

interface VoceComputo {
  id: number
  categoria: string
  descrizione: string
  quantita: number
  unitaMisura: string
  prezzoUnitario: number
  totale: number
}

interface DatiComputo {
  voci: VoceComputo[]
  totaleComplessivo: number
  margineStimatoPercentuale: number
}

export default function LandingPage() {
  const CONTACT_URL = "https://nexify-ai.it/contatti"
  
  // Stati per il simulatore IA
  const [inputText, setInputText] = useState('')
  const [loading, setLoading] = useState(false)
  const [computoData, setComputoData] = useState<DatiComputo | null>(null)
  const [error, setError] = useState('')

  const handleRedirect = () => {
    window.open(CONTACT_URL, '_blank', 'noopener,noreferrer')
  }

  // Chiamata all'API interna di Gemini
  const generaComputoIA = async () => {
    if (!inputText.trim()) return
    setLoading(true)
    setError('')
    setComputoData(null)

    try {
      const res = await fetch('/api/gemini-computo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: inputText })
      })
      
      if (!res.ok) throw new Error('Errore nella generazione')
      const data = await res.json()
      setComputoData(data)
    } catch (err) {
      setError('Impossibile generare il computo in questo momento. Riprova.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#070A13] text-slate-100 font-sans selection:bg-amber-500 selection:text-slate-950 overflow-hidden relative">
      
      {/* BRANDING FISSO IN BASSO A DESTRA */}
      <div className="fixed bottom-6 right-6 z-50 pointer-events-auto">
        <a 
          href="https://nexify-ai.it" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-slate-800 bg-[#070A13]/90 backdrop-blur-md text-[10px] font-bold text-slate-400 hover:text-white hover:border-purple-500/40 transition-all shadow-xl"
        >
          <span>Powered by</span>
          <span className="font-black tracking-wider uppercase">
            <span className="text-purple-400">N</span>
            <span className="text-white">exify</span>
          </span>
        </a>
      </div>

      {/* BACKGROUND NEON GLOWS */}
      <motion.div animate={{ opacity: [0.2, 0.5, 0.2], scale: [1, 1.1, 1] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[-10%] left-[-10%] h-[600px] w-[600px] rounded-full bg-amber-500/5 blur-[150px] pointer-events-none z-0" />
      <motion.div animate={{ opacity: [0.2, 0.4, 0.2], scale: [1, 1.05, 1] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }} className="absolute top-[40%] right-[-10%] h-[600px] w-[600px] rounded-full bg-orange-600/5 blur-[150px] pointer-events-none z-0" />

      {/* NAVBAR */}
      <motion.header initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }} className="border-b border-slate-900 bg-[#070A13]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center p-1">
              <svg className="h-full w-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="20" y="26" width="60" height="7" rx="1.5" fill="#f59e0b" />
                <path d="M26 21L50 12L74 21H26Z" fill="#ffffff" />
              </svg>
            </div>
            <span className="font-black text-sm tracking-wider text-white">HADRIAN OS</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-slate-400 uppercase tracking-wider">
            <a href="#features" className="hover:text-amber-400 transition-colors">Funzionalità</a>
            <a href="#simulator" className="hover:text-amber-400 transition-colors">Simulatore IA</a>
            <a href="#pricing" className="hover:text-amber-400 transition-colors">Prezzo</a>
          </nav>
          <div className="flex items-center gap-4">
            <a href="/login" className="text-xs font-bold text-slate-300 hover:text-white transition-colors">Accedi</a>
            <motion.button whileHover={{ scale: 1.05, boxShadow: "0 0 15px rgba(245, 158, 11, 0.25)" }} whileTap={{ scale: 0.95 }} onClick={handleRedirect} className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/10">
              Prova Gratis
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* HERO SECTION */}
      <motion.section initial="hidden" animate="visible" variants={containerVariants} className="relative pt-24 pb-20 px-6 max-w-7xl mx-auto text-center space-y-8 z-10">
        <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-amber-500/20 bg-amber-500/5 text-amber-400 text-[10px] font-black uppercase tracking-widest mx-auto">
          ⚡ IL PRIMO OPERATING SYSTEM PER IL CANTIERE EDILIZIO B2B
        </motion.div>
        <motion.h1 variants={itemVariants} className="text-4xl md:text-6xl font-black tracking-tight max-w-4xl mx-auto leading-tight text-white">
          Smetti di perdere soldi in cantiere. <br />
          <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-amber-200 bg-clip-text text-transparent">
            Controlla margini, uomini e mezzi.
          </span>
        </motion.h1>
        <motion.p variants={itemVariants} className="text-sm md:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
          HADRIAN OS unisce la precisione del tracciamento GPS in tempo reale alla potenza dell&apos;Intelligenza Artificiale per darti il controllo totale su ogni singola lavorazione, operaio e costo operativo.
        </motion.p>
        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <motion.button whileHover={{ scale: 1.05, translateY: -2, boxShadow: "0 10px 20px -10px rgba(234, 88, 12, 0.4)" }} whileTap={{ scale: 0.95 }} onClick={handleRedirect} className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-xs rounded-xl uppercase tracking-wider shadow-xl shadow-orange-500/10 hover:brightness-110 transition-all">
            Richiedi Accesso Anticipato
          </motion.button>
          <a href="#simulator" className="w-full sm:w-auto px-8 py-4 bg-slate-900/60 border border-slate-800 text-slate-300 hover:text-white font-bold text-xs rounded-xl uppercase tracking-wider transition-colors text-center">
            Testa il Computo IA ➔
          </a>
        </motion.div>
      </motion.section>

      {/* FEATURES SECTION */}
      <motion.section id="features" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.15 }} variants={scrollSectionVariants} className="py-20 bg-[#0B0F19]/40 border-y border-slate-900 px-6 relative z-10">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <h2 className="text-xs font-black text-amber-500 uppercase tracking-widest">Caratteristiche Core</h2>
            <p className="text-2xl md:text-3xl font-black text-white">Progettato per l&apos;edilizia moderna</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <motion.div whileHover={{ translateY: -5, borderColor: "rgba(245, 158, 11, 0.3)" }} className="p-6 rounded-2xl border border-slate-800 bg-[#070A13]/60 space-y-4 transition-all">
              <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-lg">🕒</div>
              <h3 className="text-base font-bold text-white">Timbratura Mobile GPS</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Gli operai timbrano ingresso e uscita direttamente dallo smartphone sul campo. Il sistema verifica la posizione satellitare impedendo timbrature fuori dal cantiere.</p>
            </motion.div>
            <motion.div whileHover={{ translateY: -5, borderColor: "rgba(234, 88, 12, 0.3)" }} className="p-6 rounded-2xl border border-slate-800 bg-[#070A13]/60 space-y-4 transition-all">
              <div className="h-10 w-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-lg">🤖</div>
              <h3 className="text-base font-bold text-white">Ispezione DPI via Vision IA</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Scansiona le foto del giornale lavori a costo zero. L&apos;IA di Google Gemini rileva in automatico la presenza di caschi, rischi strutturali e anomalie nel cantiere.</p>
            </motion.div>
            <motion.div whileHover={{ translateY: -5, borderColor: "rgba(148, 163, 184, 0.3)" }} className="p-6 rounded-2xl border border-slate-800 bg-[#070A13]/60 space-y-4 transition-all">
              <div className="h-10 w-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-lg">💸</div>
              <h3 className="text-base font-bold text-white">MOL & Margini Real-time</h3>
              <p className="text-xs text-slate-400 leading-relaxed">Vedi istantaneamente se stai guadagnando o perdendo soldi. Il sistema incrocia le ore degli operai e l&apos;uso dei mezzi con i costi del computo metrico.</p>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* NEW: SIMULATORE INTERATTIVO COMPUTO IA */}
      <motion.section id="simulator" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.1 }} variants={scrollSectionVariants} className="py-20 max-w-7xl mx-auto px-6 space-y-12 relative z-10">
        <div className="text-center space-y-2">
          <h2 className="text-xs font-black text-purple-400 uppercase tracking-widest">Simulatore di Computo</h2>
          <p className="text-2xl md:text-3xl font-black text-white">Genera un Computo Metrico Istantaneo con l&apos;IA</p>
          <p className="text-xs text-slate-400 max-w-xl mx-auto">Scrivi i lavori che devi effettuare in cantiere in modo naturale. La nostra IA estrarrà voci di costo, unità e stime.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Input Box */}
          <div className="lg:col-span-5 bg-[#0B0F19]/60 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <span className="text-amber-500">✍️</span> Descrivi l&apos;intervento edile
            </h3>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Esempio: Devo rifare un appartamento di 90mq. Serve la demolizione dei pavimenti esistenti, il rifacimento dell'impianto elettrico da 40 punti luce, e tinteggiatura finale bianca."
              className="w-full h-44 bg-[#070A13] text-xs text-slate-300 placeholder-slate-600 border border-slate-800 rounded-xl p-4 focus:outline-none focus:border-purple-500/50 resize-none transition-colors leading-relaxed"
            />
            <button
              onClick={generaComputoIA}
              disabled={loading || !inputText.trim()}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 text-white text-xs font-black rounded-xl uppercase tracking-wider transition-all shadow-lg shadow-purple-500/10 hover:brightness-110"
            >
              {loading ? 'Analisi in corso...' : 'Genera computo metrico 🚀'}
            </button>
            {error && <p className="text-[11px] text-red-400 bg-red-500/5 p-3 rounded-lg border border-red-500/10 text-center">{error}</p>}
          </div>

          {/* Output Box Display */}
          <div className="lg:col-span-7 bg-[#0B0F19]/40 border border-slate-900 rounded-2xl min-h-[310px] overflow-hidden flex flex-col relative">
            <div className="border-b border-slate-900 px-6 py-4 bg-[#0B0F19]/80 flex justify-between items-center">
              <span className="text-xs font-bold text-slate-400">📊 Risultato Computo Estimativo</span>
              {computoData && (
                <span className="text-[10px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold px-2 py-0.5 rounded-full">
                  Margine MOL Stimato: {computoData.margineStimatoPercentuale}%
                </span>
              )}
            </div>

            <div className="p-6 flex-1 flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {loading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center justify-center space-y-3 py-12">
                    <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs text-slate-400 animate-pulse">L&apos;Intelligenza Artificiale sta prezzando le lavorazioni...</p>
                  </motion.div>
                )}

                {!loading && !computoData && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-xs text-slate-500 py-12">
                    Inserisci una descrizione a sinistra e clicca sul pulsante per simulare la potenza del modulo economico di Hadrian OS.
                  </motion.div>
                )}

                {!loading && computoData && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 w-full">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-900 text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                            <th className="pb-3 font-semibold">Categoria</th>
                            <th className="pb-3 font-semibold">Descrizione</th>
                            <th className="pb-3 text-right font-semibold">Q.tà</th>
                            <th className="pb-3 text-right font-semibold">Prezzo U.</th>
                            <th className="pb-3 text-right font-semibold">Totale</th>
                          </tr>
                        </thead>
                          <tbody className="divide-y divide-slate-900 text-[11px] text-slate-300">
                            {computoData.voci.map((voce) => (
                              <tr key={voce.id} className="hover:bg-slate-900/30 transition-colors">
                                <td className="py-2.5 font-bold text-slate-400 whitespace-nowrap pr-2">{voce.categoria}</td>
                                <td className="py-2.5 text-slate-400 max-w-xs truncate pr-2">{voce.descrizione}</td>
                                <td className="py-2.5 text-right font-medium whitespace-nowrap">{voce.quantita} {voce.unitaMisura}</td>
                                <td className="py-2.5 text-right whitespace-nowrap">€{voce.prezzoUnitario}</td>
                                <td className="py-2.5 text-right font-bold text-white whitespace-nowrap">€{voce.totale}</td>
                              </tr>
                            ))}
                          </tbody>
                      </table>
                    </div>

                    <div className="pt-4 border-t border-slate-900 flex justify-between items-center bg-gradient-to-r from-transparent to-slate-900/40 p-3 rounded-xl">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Totale Importo Lavori</span>
                      <span className="text-xl font-black text-amber-500">€{computoData.totaleComplessivo.toLocaleString('it-IT')}</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </motion.section>

      {/* PRICING SECTION - UNIFICATO FLAT RATE */}
      <section id="pricing" className="py-20 px-6 max-w-7xl mx-auto space-y-12 relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={scrollSectionVariants} className="text-center space-y-2">
          <h2 className="text-xs font-black text-amber-500 uppercase tracking-widest">Piano Unico Omnicomprensivo</h2>
          <p className="text-2xl md:text-3xl font-black text-white">Nessun costo nascosto. Tutto incluso.</p>
        </motion.div>

        <div className="max-w-xl mx-auto">
          <motion.div whileHover={{ scale: 1.01, translateY: -4 }} className="p-8 rounded-2xl bg-[#0B0F19]/80 space-y-6 relative border border-slate-800">
            <motion.div animate={{ opacity: [0.4, 0.8, 0.4] }} transition={{ duration: 3, repeat: Infinity }} className="absolute inset-0 rounded-2xl border-2 border-amber-500/60 shadow-[0_0_20px_-5px_rgba(245,158,11,0.2)] pointer-events-none" />
            <div className="absolute top-0 right-6 -translate-y-1/2 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-[9px] uppercase tracking-wider">
              HADRIAN FULL ACCESS
            </div>
            <div className="text-center md:text-left flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-900 pb-4">
              <div>
                <h3 className="text-xl font-black text-white">Hadrian OS Premium</h3>
                <p className="text-[11px] text-amber-500 uppercase tracking-wider font-bold mt-1">Soluzione Definitiva per Imprese Edili</p>
              </div>
              <div className="flex items-baseline justify-center gap-1 text-white">
                <span className="text-5xl font-black tracking-tight">€99</span>
                <span className="text-xs text-slate-500 font-bold">/ mese</span>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-300 pt-2">
              <ul className="space-y-2.5">
                <li className="flex items-center gap-2 text-amber-400 font-medium">✓ Cantieri Illimitati</li>
                <li className="flex items-center gap-2">✓ Operai ed Anagrafiche senza limiti</li>
                <li className="flex items-center gap-2">✓ Tracciamento e Timbratura GPS</li>
              </ul>
              <ul className="space-y-2.5">
                <li className="flex items-center gap-2 font-medium text-white">✓ Controllo DPI Vision IA (Gemini)</li>
                <li className="flex items-center gap-2">✓ Computo Metrico e Margini Real-time</li>
                <li className="flex items-center gap-2">✓ Esportazione Report in 1-Click</li>
              </ul>
            </div>
            <button onClick={handleRedirect} className="block w-full py-3.5 mt-4 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black rounded-xl text-center text-xs uppercase tracking-wider shadow-xl shadow-orange-500/20 hover:brightness-110 transition-all relative z-10">
              Inizia la Prova Gratuita
            </button>
          </motion.div>
        </div>
      </section>

      {/* BOTTOM ACTION CTA */}
      <motion.section initial="hidden" whileInView="visible" viewport={{ once: true }} variants={scrollSectionVariants} className="py-20 text-center relative z-10 border-t border-slate-900">
        <h2 className="text-2xl font-black text-white">Pronto a digitalizzare la tua azienda?</h2>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={handleRedirect} className="mt-6 px-8 py-4 bg-white text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider">
          Richiedi Demo Ora
        </motion.button>
      </motion.section>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 py-8 px-6 text-center text-[11px] text-slate-600 font-medium space-y-1 relative z-10">
        <div>© {new Date().getFullYear()} HADRIAN OS. Tutti i diritti riservati. Piattaforma SaaS B2B per l&apos;industria delle costruzioni.</div>
        <div className="text-[10px] text-slate-700">
          Sviluppato e supportato con orgoglio da{' '}
          <a href="https://nexify-ai.it" target="_blank" rel="noopener noreferrer" className="hover:underline transition-colors font-bold uppercase tracking-wide">
            <span className="text-purple-400">N</span>
            <span className="text-slate-400 hover:text-white">exify</span>
          </a>
        </div>
      </footer>
    </div>
  )
}