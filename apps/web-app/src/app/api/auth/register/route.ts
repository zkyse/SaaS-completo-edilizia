import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

// Client amministrativo per bypassare le RLS ed eseguire la transazione multi-tenant in un'unica operazione atomica
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

export async function POST(request: Request) {
  try {
    const { email, password, companyName, vatNumber } = await request.json()

    // Validazione preliminare dei dati strutturali
    if (!email || !password || !companyName || !vatNumber) {
      return NextResponse.json(
        { error: 'Tutti i campi sono obbligatori per l\'inizializzazione del nucleo.' },
        { status: 400 }
      )
    }

    // 1. CREAZIONE UTENTE IN SUPABASE AUTH
    // Creiamo l'utente contrassegnandolo come già confermato per evitare blocchi nei test locali/dev
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    })

    if (authError) throw authError
    if (!authData.user) throw new Error('Iniezione fallita: impossibile generare l\'istanza utente.')

    // 2. CREAZIONE DEL TENANT (L'Azienda Edile)
    const { data: tenantData, error: tenantError } = await supabaseAdmin
      .from('tenants')
      .insert([{ company_name: companyName, vat_number: vatNumber }])
      .select()
      .single()

    if (tenantError) {
      // Rollback manuale dell'utente auth se la creazione dell'azienda fallisce per evitare dati orfani
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      throw tenantError
    }

    // 3. CREAZIONE DEL PROFILO UTENTE (Legato al Tenant come ADMIN)
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert([
        {
          id: authData.user.id,
          tenant_id: tenantData.id,
          full_name: `${companyName} Admin`,
          role: 'ADMIN'
        }
      ])

    if (profileError) {
      // Rollback completo (Azienda e Utente) in caso di errore sul profilo
      await supabaseAdmin.from('tenants').delete().eq('id', tenantData.id)
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      throw profileError
    }

    // 4. GENERAZIONE LINK DI AUTENTICAZIONE AUTOMATICA (Auto-Login)
    // Generiamo un codice di recupero sessione per fare in modo che il front-end possa loggarsi istantaneamente
    const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
      type: 'signup',
      email: email,
      password: password
    })

    // Se la generazione del link fallisce, restituiamo comunque il successo ma senza auto-login
    const sessionProperties = linkData?.properties

    return NextResponse.json({ 
      success: true, 
      message: 'Ecosistema HADRIAN OS inizializzato con successo.',
      sessionData: sessionProperties || null
    }, { status: 200 })

  } catch (error: any) {
    console.error('❌ [HADRIAN CORE EXCEPTION]:', error)
    return NextResponse.json(
      { error: error.message || 'Errore interno durante la configurazione della struttura.' },
      { status: 500 }
    )
  }
}