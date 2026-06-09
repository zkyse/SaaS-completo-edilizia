import { NextResponse } from 'next/server';
import { Resend } from 'resend';

// Inizializziamo Resend con la chiave salvata nelle variabili d'ambiente
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { nome, azienda, email, telefono } = await request.json();

    // 1. Invia la mail a TE (notifica di un nuovo potenziale cliente)
    await resend.emails.send({
      from: 'HADRIAN OS <onboarding@resend.dev>', // Quando configurerai il tuo dominio personalizzato metterai es. info@hadrianos.com
      to: 'latuamail@gmail.com', // Inserisci la TUA email dove vuoi ricevere le notifiche
      subject: `🚀 NUOVA DEMO: ${azienda}`,
      html: `
        <h2>Nuova richiesta di accesso anticipato per HADRIAN OS</h2>
        <p><strong>Nome:</strong> ${nome}</p>
        <p><strong>Azienda:</strong> ${azienda}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Telefono:</strong> ${telefono}</p>
      `,
    });

    // 2. Invia la mail di conferma all'IMPRENDITORE (Benvenuto automatico)
    await resend.emails.send({
      from: 'HADRIAN OS <onboarding@resend.dev>',
      to: email, // La mail inserita nel form dal cliente
      subject: 'Benvenuto in HADRIAN OS - Accesso Anticipato',
      html: `
        <div style="font-family: sans-serif; color: #1e293b; max-width: 600px;">
          <h2 style="color: #f59e0b;">Ciao ${nome},</h2>
          <p>Grazie per aver richiesto l'accesso anticipato a <strong>HADRIAN OS</strong> per la tua impresa (<em>${azienda}</em>).</p>
          <p>Il nostro team sta configurando il tuo spazio di lavoro demo ottimizzato per la gestione dei cantieri e dei margini aziendali.</p>
          <p>Un nostro consulente tecnico ti contatteremo al numero <strong>${telefono}</strong> entro le prossime 24 ore per fornirti le credenziali di accesso dedicate.</p>
          <br />
          <hr style="border: 0; border-top: 1px solid #e2e8f0;" />
          <p style="font-size: 12px; color: #64748b;">HADRIAN OS - L'Operating System per il cantiere edile moderno.</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Errore durante l\'invio della mail' }, { status: 500 });
  }
}