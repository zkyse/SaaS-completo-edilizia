import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  try {
    const { text } = await req.json()

    if (!text) {
      return NextResponse.json({ error: 'Testo vuoto' }, { status: 400 })
    }

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: 'Configurazione API mancante' }, { status: 500 })
    }

    // Usiamo il modello gemini-2.5-flash
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`

    const prompt = `
      Sei un ingegnere gestionale esperto di cantieri edili italiani. 
      Analizza il seguente testo descrittivo di lavori edili ed estrai un computo metrico stimato coerente con i prezziari standard.
      Inventa prezzi unitari realistici di mercato se non sono specificati.

      Testo da analizzare: "${text}"

      Restituisci i dati strutturati esattamente con questa forma JSON:
      {
        "voci": [
          { "id": 1, "categoria": "Categoria Lavoro", "descrizione": "Descrizione accurata", "quantita": 10, "unitaMisura": "mq", "prezzoUnitario": 45, "totale": 450 }
        ],
        "totaleComplessivo": 450,
        "margineStimatoPercentuale": 22
      }
    `

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        // Forziamo Gemini a livello nativo a sputare solo JSON valido
        generationConfig: {
          responseMimeType: "application/json"
        }
      })
    })

    const data = await response.json()
    
    let rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || ''
    
    // --- PARSING ROBUSTO CON REGEX ---
    // Questo trucco estrae tutto ciò che parte dalla prima '{' fino all'ultima '}' 
    // ignorando qualsiasi testo inutile o markdown che l'IA ha aggiunto per errore.
    const jsonMatch = rawText.match(/\{[\s\S]*\}/)
    
    if (!jsonMatch) {
      console.error("Testo grezzo ricevuto non parsabile:", rawText)
      throw new Error("L'IA non ha restituito una struttura JSON valida.")
    }

    const cleanJsonText = jsonMatch[0]
    const jsonResult = JSON.parse(cleanJsonText)
    
    return NextResponse.json(jsonResult)

  } catch (error) {
    console.error('Errore dettagliato Gemini API:', error)
    return NextResponse.json({ error: 'Errore durante l\'elaborazione del computo. Riprova.' }, { status: 500 })
  }
}