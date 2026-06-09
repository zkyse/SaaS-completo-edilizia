import { NextResponse } from 'next/server'
import { GoogleGenAI, Type } from '@google/genai'

// Inizializziamo l'SDK con la chiave dalle variabili d'ambiente
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

export async function POST(request: Request) {
  try {
    const { prompt } = await request.json()

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt mancante' }, { status: 400 })
    }

    // Chiamata a Gemini con Schema di Output Rigido (JSON Schema)
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Agisci come un esperto computista edilizio italiano. Genera un elenco di voci di computo metrico estimativo basandoti sulla seguente richiesta di intervento: "${prompt}".`,
      config: {
        // Forziamo Gemini a rispondere ESATTAMENTE con la struttura dati che serve alla nostra tabella
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              categoria: { type: Type.STRING, description: 'Es. Demolizioni, Opere Murarie, Impianti' },
              descrizione: { type: Type.STRING, description: 'Descrizione tecnica dettagliata della lavorazione' },
              quantita: { type: Type.NUMBER, description: 'Quantità stimata' },
              unita_misura: { type: Type.STRING, description: 'Es. MQ, CUBI, CAD, CORPO, m' },
              prezzo_unitario: { type: Type.NUMBER, description: 'Prezzo medio stimato al cliente in Euro' },
              costo_interno_u: { type: Type.NUMBER, description: 'Costo interno stimato per l impresa (circa 50-60% del prezzo unitario)' },
            },
            required: ['categoria', 'descrizione', 'quantita', 'unita_misura', 'prezzo_unitario', 'costo_interno_u'],
          },
        },
      },
    })

const textResponse = response.text
    if (!textResponse) throw new Error("Risposta vuota da Gemini")

    const computoGenerato = JSON.parse(textResponse)
    return NextResponse.json(computoGenerato)

  } catch (error) {
    console.error('Errore durante la generazione con Gemini:', error)
    return NextResponse.json({ error: 'Errore interno del server' }, { status: 500 })
  }
}