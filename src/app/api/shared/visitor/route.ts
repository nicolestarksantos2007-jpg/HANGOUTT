import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gybbjalhfvwditihhlcf.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5YmJqYWxoZnZ3ZGl0aWhobGNmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MjUyMjUyNSwiZXhwIjoyMTA4MDk4NTI1fQ.VgtUw5UJaIJrqlGWmc-3XXE-8ItS1KyvilZwW1vDszg'
);

// 1. GET: Checar se o link da ficha de visitantes está ativo
export async function GET() {
  try {
    const { data: linkRecord } = await supabaseAdmin
      .from('shared_links')
      .select('*')
      .eq('type', 'visitor_form')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    // Se houver registro explícito desativado, retorna inativo
    const isActive = linkRecord ? linkRecord.is_active : true;

    return NextResponse.json({
      isActive,
      link: linkRecord || null
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// 2. POST: Cadastrar novo visitante a partir do link compartilhado
export async function POST(req: NextRequest) {
  try {
    // 1. Validação de segurança no backend: Checa se a ficha pública não foi revogada
    const { data: linkRecord } = await supabaseAdmin
      .from('shared_links')
      .select('*')
      .eq('type', 'visitor_form')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (linkRecord && !linkRecord.is_active) {
      return NextResponse.json({
        error: 'O link de cadastro de visitantes foi temporariamente desativado pela liderança.',
        revoked: true
      }, { status: 403 });
    }

    const body = await req.json();
    const { 
      fullName, 
      phone, 
      visitDate, 
      contactVolunteerName, 
      age, 
      accompanied,
      serviceId 
    } = body;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json({ error: 'O nome do visitante é obrigatório.' }, { status: 400 });
    }

    if (!phone || !phone.trim()) {
      return NextResponse.json({ error: 'O telefone do visitante é obrigatório.' }, { status: 400 });
    }

    const payload = {
      full_name: fullName.trim(),
      phone: phone.trim(),
      visit_date: visitDate || new Date().toISOString().split('T')[0],
      contact_volunteer_name: contactVolunteerName?.trim() || 'Acolhimento Hangout',
      age: age ? Number(age) : null,
      accompanied: Boolean(accompanied),
      service_id: serviceId || null,
      created_at: new Date().toISOString()
    };

    const { data: inserted, error: insertErr } = await supabaseAdmin
      .from('service_visitors')
      .insert([payload])
      .select()
      .single();

    if (insertErr) {
      console.error('Erro ao inserir visitante compartilhado:', insertErr);
      return NextResponse.json({ error: 'Falha ao salvar ficha no banco de dados.' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      message: 'Ficha de visitante cadastrada com sucesso!',
      visitorId: inserted.id
    });
  } catch (err: any) {
    console.error('Erro na API de visitante compartilhado:', err);
    return NextResponse.json({ error: err.message || 'Erro inesperado.' }, { status: 500 });
  }
}
