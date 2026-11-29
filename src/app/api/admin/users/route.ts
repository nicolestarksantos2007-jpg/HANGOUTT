import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://gybbjalhfvwditihhlcf.supabase.co',
  process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd5YmJqYWxoZnZ3ZGl0aWhobGNmIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc5MjUyMjUyNSwiZXhwIjoyMTA4MDk4NTI1fQ.VgtUw5UJaIJrqlGWmc-3XXE-8ItS1KyvilZwW1vDszg'
);

// Validador: somente Líder Base pode gerenciar ou excluir usuários
async function getCallerProfile(userId: string) {
  if (!userId) return null;
  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('id, role, full_name, email, is_active')
    .eq('id', userId)
    .single();

  return profile;
}

// GET: Listar todos os usuários para o painel administrativo do líder base
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const currentUserId = searchParams.get('userId');

    if (!currentUserId) {
      return NextResponse.json({ error: 'Identificação necessária.' }, { status: 400 });
    }

    const caller = await getCallerProfile(currentUserId);
    if (!caller || caller.role !== 'lider_base') {
      return NextResponse.json({ error: 'Acesso negado: apenas Líderes Base podem gerenciar usuários.' }, { status: 403 });
    }

    const { data: users, error } = await supabaseAdmin
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ users: users || [] });
  } catch (err: any) {
    console.error('Erro ao listar usuários:', err);
    return NextResponse.json({ error: err.message || 'Erro inesperado.' }, { status: 500 });
  }
}

// DELETE: Exclusão com revogação de acesso e preservação de histórico
export async function DELETE(req: NextRequest) {
  try {
    const { profileId, currentUserId } = await req.json();

    if (!profileId || !currentUserId) {
      return NextResponse.json({ error: 'IDs de perfil e autorização são obrigatórios.' }, { status: 400 });
    }

    const caller = await getCallerProfile(currentUserId);
    if (!caller || caller.role !== 'lider_base') {
      return NextResponse.json({ error: 'Acesso negado: apenas Líderes Base podem excluir membros.' }, { status: 403 });
    }

    // Busca perfil a ser removido
    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, role, email, is_active, status')
      .eq('id', profileId)
      .single();

    if (!targetProfile) {
      return NextResponse.json({ error: 'Perfil não encontrado.' }, { status: 404 });
    }

    // Proteção dos Administradores:
    // Se o alvo for Líder Base, verifica se é o único Líder Base ativo
    if (targetProfile.role === 'lider_base') {
      const { data: baseLeaders } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('role', 'lider_base')
        .neq('status', 'deleted')
        .eq('is_active', true);

      const activeCount = baseLeaders ? baseLeaders.length : 0;
      if (activeCount <= 1) {
        return NextResponse.json({ 
          error: 'Operação bloqueada: não é permitido excluir o único Líder Base ativo do sistema. Promova outro Líder Base antes.' 
        }, { status: 400 });
      }

      // Se for tentar excluir a própria conta
      if (profileId === currentUserId) {
        return NextResponse.json({
          error: 'Por segurança, você não pode excluir sua própria conta de Líder Base. Peça a outro Líder Base para gerenciar seu acesso.'
        }, { status: 400 });
      }
    }

    const nowIso = new Date().toISOString();

    // 1. Marca perfil como 'deleted', revoga is_active e salva auditoria
    const { error: profileErr } = await supabaseAdmin
      .from('profiles')
      .update({
        is_active: false,
        status: 'deleted',
        deleted_at: nowIso,
        deleted_by: currentUserId,
        deleted_by_name: caller.full_name,
        updated_at: nowIso
      })
      .eq('id', profileId);

    if (profileErr) {
      console.error('Erro ao marcar perfil como deleted:', profileErr);
      return NextResponse.json({ error: profileErr.message }, { status: 500 });
    }

    // 2. Preserva histórico em public.volunteers marcando como inativo (não deleta as linhas para manter histórico de cultos)
    await supabaseAdmin
      .from('volunteers')
      .update({
        status: 'inactive',
        updated_at: nowIso
      })
      .or(`profile_id.eq.${profileId},full_name.eq."${targetProfile.full_name}"`);

    // 3. Remove/revoga credenciais do Auth para não permitir mais login
    try {
      await supabaseAdmin.auth.admin.deleteUser(profileId);
    } catch (authDelErr) {
      console.warn('Nota ao excluir do auth:', authDelErr);
    }

    return NextResponse.json({
      success: true,
      message: `Usuário ${targetProfile.full_name} excluído do sistema com sucesso. Histórico preservado.`
    });
  } catch (err: any) {
    console.error('Erro ao excluir usuário:', err);
    return NextResponse.json({ error: err.message || 'Erro inesperado ao excluir usuário.' }, { status: 500 });
  }
}

// PATCH: Aprovação, Desativação Temporária, Reativação, Time e Ministério
export async function PATCH(req: NextRequest) {
  try {
    const { profileId, currentUserId, updates } = await req.json();

    if (!profileId || !currentUserId || !updates) {
      return NextResponse.json({ error: 'Parâmetros incompletos.' }, { status: 400 });
    }

    const caller = await getCallerProfile(currentUserId);
    if (!caller || caller.role !== 'lider_base') {
      return NextResponse.json({ error: 'Acesso negado: apenas Líderes Base podem gerenciar membros.' }, { status: 403 });
    }

    const { data: targetProfile } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, team, role, status, is_active')
      .eq('id', profileId)
      .single();

    if (!targetProfile) {
      return NextResponse.json({ error: 'Perfil não encontrado.' }, { status: 404 });
    }

    // Proteção: não desativar o único líder base
    if (targetProfile.role === 'lider_base' && (updates.status === 'inactive' || updates.is_active === false)) {
      const { data: baseLeaders } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('role', 'lider_base')
        .neq('status', 'deleted')
        .eq('is_active', true);

      if ((baseLeaders?.length || 0) <= 1) {
        return NextResponse.json({
          error: 'Operação bloqueada: não é possível desativar o único Líder Base ativo do sistema.'
        }, { status: 400 });
      }
    }

    const payload: any = {
      updated_at: new Date().toISOString()
    };

    if (updates.team !== undefined) payload.team = updates.team;
    if (updates.role !== undefined) payload.role = updates.role;
    if (updates.ministry !== undefined) payload.ministry = updates.ministry;

    // Gerenciamento de Status e Desativação / Reativação
    if (updates.action === 'deactivate' || updates.status === 'inactive') {
      payload.status = 'inactive';
      payload.is_active = false;
    } else if (updates.action === 'reactivate') {
      payload.status = 'approved';
      payload.is_active = true;
    } else if (updates.status !== undefined) {
      payload.status = updates.status;
      if (updates.status === 'approved') {
        payload.is_active = true;
      }
    }

    if (updates.is_active !== undefined && payload.is_active === undefined) {
      payload.is_active = updates.is_active;
    }

    const { data: updatedProfile, error: updateErr } = await supabaseAdmin
      .from('profiles')
      .update(payload)
      .eq('id', profileId)
      .select()
      .single();

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    // Sincroniza status e dados no Supabase Auth user_metadata
    try {
      await supabaseAdmin.auth.admin.updateUserById(profileId, {
        user_metadata: {
          status: payload.status || updatedProfile.status,
          role: updatedProfile.role,
          team: updatedProfile.team,
          ministry: updatedProfile.ministry,
          full_name: updatedProfile.full_name
        }
      });
    } catch (authSyncErr) {
      console.warn('Aviso: Não foi possível sincronizar metadata no auth:', authSyncErr);
    }

    // Sincroniza em public.volunteers
    if (updatedProfile.role === 'volunteer') {
      const volPayload: any = {
        updated_at: new Date().toISOString()
      };
      if (updates.team !== undefined) volPayload.team = updates.team;
      if (updates.ministry !== undefined) {
        volPayload.ministry = updates.ministry;
        volPayload.ministries = [updates.ministry];
      }
      if (payload.is_active !== undefined) {
        volPayload.status = payload.is_active ? 'active' : 'inactive';
      }

      const { data: existingVol } = await supabaseAdmin
        .from('volunteers')
        .select('id')
        .or(`profile_id.eq.${profileId},full_name.eq."${targetProfile.full_name}"`)
        .limit(1);

      if (existingVol && existingVol.length > 0) {
        await supabaseAdmin.from('volunteers').update(volPayload).eq('id', existingVol[0].id);
      } else if (payload.status === 'approved') {
        await supabaseAdmin.from('volunteers').insert([{
          full_name: targetProfile.full_name,
          team: updatedProfile.team || 'Time 1',
          ministry: updatedProfile.ministry || 'Hangout',
          ministries: [updatedProfile.ministry || 'Hangout'],
          profile_id: profileId,
          status: 'active'
        }]);
      }
    }

    return NextResponse.json({
      success: true,
      profile: updatedProfile,
      message: `Status de ${targetProfile.full_name} atualizado para ${payload.status || 'atualizado'}.`
    });
  } catch (err: any) {
    console.error('Erro ao atualizar membro:', err);
    return NextResponse.json({ error: err.message || 'Erro inesperado.' }, { status: 500 });
  }
}
