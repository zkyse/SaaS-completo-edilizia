import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Inizializzazione diretta del client Supabase usando le variabili d'ambiente del tuo .env.local
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const CANTIERE_ID = 'edificio-residenziale-8';

// 📥 GET: Recupera i dati del cantiere e le voci
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('cantieri')
      .select('budget_stanziato, voci_computo(*)')
      .eq('id', CANTIERE_ID)
      .single();

    if (error) throw error;

    return NextResponse.json({
      budgetStanziato: data.budget_stanziato,
      voci: data.voci_computo || []
    });
  } catch (error: any) {
    console.error('Errore Supabase GET:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// 📤 POST: Sincronizza il budget e riesegue il "Replace" delle voci
export async function POST(request: Request) {
  try {
    const { budgetStanziato, voci } = await request.json();

    // 1. Aggiorna il budget sul cantiere
    const { error: errorCantiere } = await supabase
      .from('cantieri')
      .update({ budget_stanziato: Number(budgetStanziato) })
      .eq('id', CANTIERE_ID);

    if (errorCantiere) throw errorCantiere;

    // 2. Svuota le vecchie voci per evitare duplicati
    const { error: errorDelete } = await supabase
      .from('voci_computo')
      .delete()
      .eq('cantiere_id', CANTIERE_ID);

    if (errorDelete) throw errorDelete;

    // 3. Inserisci le nuove voci aggiornate
    if (voci && voci.length > 0) {
      const { error: errorInsert } = await supabase
        .from('voci_computo')
        .insert(
          voci.map((v: any) => ({
            cantiere_id: CANTIERE_ID,
            categoria: v.categoria,
            descrizione: v.descrizione,
            quantita: Number(v.quantita),
            unita_misura: v.unita_misura,
            prezzo_unitario: Number(v.prezzo_unitario),
            costo_interno_u: Number(v.costo_interno_u)
          }))
        );

      if (errorInsert) throw errorInsert;
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Errore Supabase POST:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}