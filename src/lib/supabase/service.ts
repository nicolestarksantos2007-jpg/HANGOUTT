import { supabase } from './client';
import { 
  Service, 
  Ministry, 
  Volunteer, 
  ServiceVisitor, 
  Schedule,
  DashboardMetrics,
  MonthlyMetricItem,
  ServiceStatus
} from '@/types/hangout';

// 10 Ministérios Oficiais do Hangout
export const OFFICIAL_MINISTRIES: { name: string; description: string; color: string }[] = [
  { name: 'Hangout', description: 'Recepção, acolhimento, conexão de visitantes e cultura Outside', color: '#2563EB' },
  { name: 'Staff', description: 'Organização de fluxo, suporte operacional e segurança do ambiente', color: '#1D4ED8' },
  { name: 'Projeção', description: 'Operação de letras, telas, vídeos e suporte visual do culto', color: '#4338CA' },
  { name: 'Stories', description: 'Cobertura em tempo real para mídias sociais e engajamento', color: '#7C3AED' },
  { name: 'Fotos', description: 'Registro fotográfico profissional dos cultos e das vidas', color: '#6D28D9' },
  { name: 'Infra', description: 'Estrutura física, climatização, limpeza, montagem e equipamentos', color: '#0F766E' },
  { name: 'Gestão', description: 'Administração de dados, escalas, métricas e suporte à liderança', color: '#0369A1' },
  { name: 'Profético', description: 'Intercessão, escuta espiritual, oração e acolhimento profético', color: '#B45309' },
  { name: 'Músicos', description: 'Banda, arranjos, instrumentos e excelência no louvor', color: '#BE185D' },
  { name: 'Ministração', description: 'Liderança de louvor, direcionamento espiritual e voz', color: '#9D174D' },
];

export const PERIOD_MONTHS = [
  { key: '2026-12', label: 'Dezembro de 2026' },
  { key: '2027-01', label: 'Janeiro de 2027' },
  { key: '2027-02', label: 'Fevereiro de 2027' },
  { key: '2027-03', label: 'Março de 2027' },
  { key: '2027-04', label: 'Abril de 2027' },
  { key: '2027-05', label: 'Maio de 2027' },
  { key: '2027-06', label: 'Junho de 2027' },
  { key: '2027-07', label: 'Julho de 2027' },
  { key: '2027-08', label: 'Agosto de 2027' },
  { key: '2027-09', label: 'Setembro de 2027' },
  { key: '2027-10', label: 'Outubro de 2027' },
  { key: '2027-11', label: 'Novembro de 2027' },
  { key: '2027-12', label: 'Dezembro de 2027' },
];

// ==========================================
// 1. MÉTRICAS E INDICADORES DO DASHBOARD
// ==========================================
export async function fetchDashboardMetrics(monthFilter?: string): Promise<DashboardMetrics> {
  try {
    let query = supabase
      .from('services')
      .select('*')
      .order('service_date', { ascending: true });

    const { data: services, error: servError } = await query;
    if (servError) throw servError;

    const allServices: Service[] = (services || []).map((s: any) => ({
      ...s,
      members_attendance: s.members_attendance ?? (s.total_attendance ? Math.max(0, s.total_attendance - (s.total_visitors || 0)) : 0),
      volunteers_served_count: s.volunteers_served_count ?? 0
    }));

    // Buscar visitantes
    const { data: visitorsData } = await supabase
      .from('service_visitors')
      .select('id, visit_date, is_archived');

    const allVisitors = visitorsData || [];

    // Mapeamento Mensal Estruturado
    const monthMap: Record<string, MonthlyMetricItem> = {};

    // Inicializa todos os períodos padrão para garantir que existam
    PERIOD_MONTHS.forEach(p => {
      monthMap[p.key] = {
        month: p.label,
        monthKey: p.key,
        attendance: 0,
        members: 0,
        visitors: 0,
        decisions_jesus: 0,
        baptisms: 0,
        reconciliations: 0,
        volunteers_served: 0
      };
    });

    // Popula com dados reais de cultos
    allServices.forEach(s => {
      const monthKey = s.service_date.slice(0, 7);
      if (!monthMap[monthKey]) {
        const [y, m] = monthKey.split('-');
        const dateObj = new Date(parseInt(y), parseInt(m) - 1, 1);
        const monthLabel = dateObj.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
        monthMap[monthKey] = {
          month: monthLabel.charAt(0).toUpperCase() + monthLabel.slice(1),
          monthKey,
          attendance: 0,
          members: 0,
          visitors: 0,
          decisions_jesus: 0,
          baptisms: 0,
          reconciliations: 0,
          volunteers_served: 0
        };
      }

      const item = monthMap[monthKey];
      item.members += (s.members_attendance || 0);
      item.visitors += (s.total_visitors || 0);
      item.attendance += ((s.members_attendance || 0) + (s.total_visitors || 0));
      item.decisions_jesus += (s.decisions_jesus || 0);
      item.baptisms += (s.baptism_decisions || 0);
      item.reconciliations += (s.reconciliations || 0);
      item.volunteers_served += (s.volunteers_served_count || 0);
    });

    // Se houver visitantes registrados na ficha de visitantes, soma nas métricas de novos visitantes por data
    allVisitors.forEach(v => {
      if (v.visit_date) {
        const monthKey = v.visit_date.slice(0, 7);
        if (monthMap[monthKey]) {
          // Mantém contagem sincronizada
        }
      }
    });

    // Filtrar conforme mês selecionado se houver
    let scopedServices = allServices;
    if (monthFilter && monthFilter !== 'all') {
      scopedServices = allServices.filter(s => s.service_date.startsWith(monthFilter));
    }

    const totalServicesCount = scopedServices.length;
    const totalMembersAttendance = scopedServices.reduce((acc, s) => acc + (s.members_attendance || 0), 0);
    const totalVisitors = scopedServices.reduce((acc, s) => acc + (s.total_visitors || 0), 0);
    const totalDecisionsJesus = scopedServices.reduce((acc, s) => acc + (s.decisions_jesus || 0), 0);
    const totalReconciliations = scopedServices.reduce((acc, s) => acc + (s.reconciliations || 0), 0);
    const totalBaptismDecisions = scopedServices.reduce((acc, s) => acc + (s.baptism_decisions || 0), 0);
    const totalVolunteerParticipations = scopedServices.reduce((acc, s) => acc + (s.volunteers_served_count || 0), 0);
    const totalAttendance = totalMembersAttendance + totalVisitors;

    // Contagem de novas pessoas cadastradas na ficha de visitantes no período
    let scopedVisitorsCount = 0;
    if (monthFilter && monthFilter !== 'all') {
      scopedVisitorsCount = allVisitors.filter(v => v.visit_date && v.visit_date.startsWith(monthFilter)).length;
    } else {
      scopedVisitorsCount = allVisitors.length;
    }
    const totalNewPeople = scopedVisitorsCount > 0 ? scopedVisitorsCount : totalVisitors;

    // Cálculo do Crescimento Mensal (compara com o mês imediatamente anterior)
    let monthlyGrowthPct = 0;
    if (monthFilter && monthFilter !== 'all') {
      const currentIndex = PERIOD_MONTHS.findIndex(p => p.key === monthFilter);
      if (currentIndex > 0) {
        const prevKey = PERIOD_MONTHS[currentIndex - 1].key;
        const currentTotal = (monthMap[monthFilter]?.visitors || 0) + (monthMap[monthFilter]?.members || 0);
        const prevTotal = (monthMap[prevKey]?.visitors || 0) + (monthMap[prevKey]?.members || 0);
        if (prevTotal > 0) {
          monthlyGrowthPct = parseFloat((((currentTotal - prevTotal) / prevTotal) * 100).toFixed(1));
        } else if (currentTotal > 0) {
          monthlyGrowthPct = 100.0;
        }
      }
    }

    const monthlyData = Object.values(monthMap);

    return {
      totalNewPeople,
      totalVisitors,
      totalDecisionsJesus,
      totalReconciliations,
      totalBaptismDecisions,
      totalServicesCount,
      totalAttendance,
      totalMembersAttendance,
      distinctVolunteersServed: totalVolunteerParticipations,
      totalVolunteerParticipations,
      monthlyGrowth: {
        visitorsGrowthPct: monthlyGrowthPct,
        attendanceGrowthPct: monthlyGrowthPct,
        decisionsGrowthPct: monthlyGrowthPct,
        volunteersGrowthPct: monthlyGrowthPct
      },
      monthlyData
    };
  } catch (err) {
    console.error('Erro ao buscar métricas:', err);
    return {
      totalNewPeople: 0,
      totalVisitors: 0,
      totalDecisionsJesus: 0,
      totalReconciliations: 0,
      totalBaptismDecisions: 0,
      totalServicesCount: 0,
      totalAttendance: 0,
      totalMembersAttendance: 0,
      distinctVolunteersServed: 0,
      totalVolunteerParticipations: 0,
      monthlyGrowth: { visitorsGrowthPct: 0, attendanceGrowthPct: 0, decisionsGrowthPct: 0, volunteersGrowthPct: 0 },
      monthlyData: []
    };
  }
}

// ==========================================
// 2. DADOS DE CULTOS (SERVICES)
// ==========================================
export async function fetchServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('service_date', { ascending: false });

  if (error) {
    console.error('Erro ao buscar cultos:', error);
    return [];
  }

  return (data || []).map((s: any) => ({
    ...s,
    members_attendance: s.members_attendance ?? (s.total_attendance ? Math.max(0, s.total_attendance - (s.total_visitors || 0)) : 0),
    volunteers_served_count: s.volunteers_served_count ?? 0,
    volunteers_served_ids: s.volunteers_served_ids || []
  })) as Service[];
}

export async function createService(service: Omit<Service, 'id' | 'created_at'>): Promise<Service | null> {
  // Garante total_attendance preenchido como members + visitors para manter integridade
  const payload: any = {
    ...service,
    total_attendance: (service.members_attendance || 0) + (service.total_visitors || 0),
    volunteers_served_ids: service.volunteers_served_ids || []
  };

  const { data, error } = await supabase
    .from('services')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('Erro ao registrar culto:', error);
    throw error;
  }
  return data as Service;
}

export async function updateService(id: string, updates: Partial<Service>): Promise<Service | null> {
  const payload: any = { ...updates, updated_at: new Date().toISOString() };
  if (updates.members_attendance !== undefined || updates.total_visitors !== undefined) {
    const members = updates.members_attendance ?? 0;
    const visitors = updates.total_visitors ?? 0;
    payload.total_attendance = members + visitors;
  }

  const { data, error } = await supabase
    .from('services')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Erro ao atualizar culto:', error);
    throw error;
  }
  return data as Service;
}

export async function deleteService(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('services')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao excluir culto:', error);
    throw error;
  }
  return true;
}

export async function updateServiceStatus(
  id: string, 
  status: ServiceStatus, 
  reviewedBy?: string, 
  returnReason?: string
): Promise<boolean> {
  const payload: any = {
    status,
    updated_at: new Date().toISOString()
  };

  if (status === 'approved' || status === 'returned') {
    payload.reviewed_by = reviewedBy;
    payload.reviewed_at = new Date().toISOString();
  }

  if (status === 'returned') {
    payload.return_reason = returnReason;
  }

  const { error } = await supabase
    .from('services')
    .update(payload)
    .eq('id', id);

  if (error) throw error;
  return true;
}

// ==========================================
// 3. MINISTÉRIOS (10 OFICIAIS)
// ==========================================
export async function fetchMinistries(): Promise<Ministry[]> {
  const { data, error } = await supabase
    .from('ministries')
    .select('*')
    .order('name');

  if (error || !data || data.length === 0) {
    return OFFICIAL_MINISTRIES.map((m, idx) => ({
      id: `min-${idx + 1}`,
      name: m.name,
      description: m.description,
      is_active: true,
      color_hex: m.color,
      created_at: new Date().toISOString()
    }));
  }

  return data as Ministry[];
}

export async function createMinistry(name: string, description?: string, color_hex = '#2563EB'): Promise<Ministry | null> {
  const { data, error } = await supabase
    .from('ministries')
    .insert([{
      name: name.trim(),
      description: description?.trim() || '',
      color_hex,
      is_active: true
    }])
    .select()
    .single();

  if (error) {
    console.error('Erro ao criar ministério:', error);
    throw error;
  }
  return data as Ministry;
}

// ==========================================
// 4. VOLUNTÁRIOS
// ==========================================
export async function fetchVolunteers(): Promise<Volunteer[]> {
  const { data, error } = await supabase
    .from('volunteers')
    .select(`
      *,
      volunteer_ministries (
        ministry:ministries (name)
      )
    `)
    .order('full_name');

  if (error) {
    const { data: raw } = await supabase.from('volunteers').select('*').order('full_name');
    return (raw || []).map((v: any) => ({ 
      ...v, 
      ministries: v.ministry ? [v.ministry] : (v.ministries || []) 
    }));
  }

  return (data || []).map((v: any) => {
    const relMinistries = v.volunteer_ministries?.map((vm: any) => vm.ministry?.name).filter(Boolean) || [];
    const directMinistry = v.ministry ? [v.ministry] : [];
    const combined = Array.from(new Set([...relMinistries, ...directMinistry, ...(v.ministries || [])]));
    return {
      ...v,
      ministry: v.ministry || combined[0] || 'Hangout',
      ministries: combined.length > 0 ? combined : [v.ministry || 'Hangout']
    };
  });
}

export async function createVolunteer(
  volunteer: Omit<Volunteer, 'id' | 'created_at' | 'ministries'>, 
  ministryIds?: string[]
): Promise<Volunteer | null> {
  const chosenTeam = volunteer.team && volunteer.team !== 'Sem time' && volunteer.team.trim() !== '' 
    ? volunteer.team.trim() 
    : null;

  const payload: any = {
    full_name: volunteer.full_name.trim(),
    phone: volunteer.phone?.trim() || null,
    email: volunteer.email?.trim() || null,
    team: chosenTeam,
    ministry: volunteer.ministry || 'Hangout',
    ministries: volunteer.ministry ? [volunteer.ministry] : ['Hangout'],
    status: volunteer.status || 'active',
    notes: volunteer.notes || null
  };

  const { data, error } = await supabase
    .from('volunteers')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('Erro ao cadastrar voluntário:', error);
    throw error;
  }

  if (ministryIds && ministryIds.length > 0 && data) {
    const records = ministryIds.map(mId => ({
      volunteer_id: data.id,
      ministry_id: mId
    }));
    await supabase.from('volunteer_ministries').insert(records);
  }

  return data as Volunteer;
}

export async function updateVolunteer(id: string, updates: Partial<Volunteer>): Promise<Volunteer | null> {
  const payload: any = {
    ...updates,
    updated_at: new Date().toISOString()
  };

  if ('team' in updates) {
    payload.team = updates.team && updates.team !== 'Sem time' && updates.team.trim() !== ''
      ? updates.team.trim()
      : null;
  }

  const { data, error } = await supabase
    .from('volunteers')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Erro ao atualizar voluntário:', error);
    throw error;
  }
  return data as Volunteer;
}

export async function deleteVolunteer(id: string): Promise<boolean> {
  // Remove relações se houver
  await supabase.from('volunteer_ministries').delete().eq('volunteer_id', id);
  const { error } = await supabase
    .from('volunteers')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao excluir voluntário:', error);
    throw error;
  }
  return true;
}

// ==========================================
// 5. ABA DE VISITANTES
// ==========================================
export async function fetchVisitors(includeArchived = false): Promise<ServiceVisitor[]> {
  let query = supabase
    .from('service_visitors')
    .select('*')
    .order('created_at', { ascending: false });

  if (!includeArchived) {
    // Busca ativos por padrão
    query = query.or('is_archived.is.null,is_archived.eq.false');
  }

  const { data, error } = await query;
  if (error) {
    console.error('Erro ao buscar visitantes:', error);
    return [];
  }

  return (data || []).map((v: any) => ({
    ...v,
    contacted_by_integration: Boolean(v.contacted_by_integration),
    participated_igrupo: Boolean(v.participated_igrupo),
    participated_outblend: Boolean(v.participated_outblend),
    is_archived: Boolean(v.is_archived)
  })) as ServiceVisitor[];
}

export async function createVisitor(visitor: Omit<ServiceVisitor, 'id' | 'created_at'>): Promise<ServiceVisitor | null> {
  const payload: any = {
    full_name: visitor.full_name.trim(),
    phone: visitor.phone?.trim() || null,
    visit_date: visitor.visit_date || new Date().toISOString().split('T')[0],
    contact_volunteer_name: visitor.contact_volunteer_name?.trim() || null,
    notes: visitor.notes?.trim() || null,
    accompanied: Boolean(visitor.accompanied),
    age: visitor.age ? Number(visitor.age) : null,
    service_id: visitor.service_id || null,
    contacted_by_integration: Boolean(visitor.contacted_by_integration),
    participated_igrupo: Boolean(visitor.participated_igrupo),
    participated_outblend: Boolean(visitor.participated_outblend),
    is_archived: false
  };

  const { data, error } = await supabase
    .from('service_visitors')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error('Erro ao cadastrar visitante:', error);
    throw error;
  }
  return data as ServiceVisitor;
}

export async function updateVisitor(id: string, updates: Partial<ServiceVisitor>): Promise<ServiceVisitor | null> {
  const { data, error } = await supabase
    .from('service_visitors')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Erro ao atualizar visitante:', error);
    throw error;
  }
  return data as ServiceVisitor;
}

export async function archiveVisitor(id: string, isArchived: boolean): Promise<boolean> {
  const { error } = await supabase
    .from('service_visitors')
    .update({
      is_archived: isArchived,
      archived_at: isArchived ? new Date().toISOString() : null
    })
    .eq('id', id);

  if (error) {
    console.error('Erro ao arquivar/restaurar visitante:', error);
    throw error;
  }
  return true;
}

export async function deleteVisitor(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('service_visitors')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao excluir visitante:', error);
    throw error;
  }
  return true;
}

// ==========================================
// 6. GESTÃO DE ESCALAS (SCHEDULES)
// ==========================================

export async function fetchSchedules(teamFilter?: string, monthFilter?: string): Promise<Schedule[]> {
  try {
    let query = supabase
      .from('schedules')
      .select('*')
      .order('schedule_date', { ascending: true });

    if (teamFilter && teamFilter !== 'all') {
      query = query.eq('team', teamFilter);
    }

    if (monthFilter && monthFilter !== 'all') {
      const startOfMonth = `${monthFilter}-01`;
      const [year, month] = monthFilter.split('-').map(Number);
      const daysInMonth = new Date(year, month, 0).getDate();
      const endOfMonth = `${monthFilter}-${String(daysInMonth).padStart(2, '0')}`;
      query = query.gte('schedule_date', startOfMonth).lte('schedule_date', endOfMonth);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Erro ao buscar escalas:', error);
      return [];
    }

    return (data || []).map((s: any) => ({
      ...s,
      volunteer_ids: Array.isArray(s.volunteer_ids) ? s.volunteer_ids : [],
      ministry_assignments: typeof s.ministry_assignments === 'object' && s.ministry_assignments !== null ? s.ministry_assignments : {}
    })) as Schedule[];
  } catch (err) {
    console.error('Falha ao listar escalas:', err);
    return [];
  }
}

export async function createSchedule(schedule: Omit<Schedule, 'id' | 'created_at' | 'updated_at'>): Promise<Schedule> {
  const { data, error } = await supabase
    .from('schedules')
    .insert([{
      ...schedule,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }])
    .select()
    .single();

  if (error) {
    console.error('Erro ao criar escala:', error);
    throw error;
  }

  return {
    ...data,
    volunteer_ids: Array.isArray(data.volunteer_ids) ? data.volunteer_ids : [],
    ministry_assignments: typeof data.ministry_assignments === 'object' && data.ministry_assignments !== null ? data.ministry_assignments : {}
  } as Schedule;
}

export async function updateSchedule(id: string, updates: Partial<Schedule>): Promise<Schedule> {
  const { data, error } = await supabase
    .from('schedules')
    .update({
      ...updates,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Erro ao atualizar escala:', error);
    throw error;
  }

  return {
    ...data,
    volunteer_ids: Array.isArray(data.volunteer_ids) ? data.volunteer_ids : [],
    ministry_assignments: typeof data.ministry_assignments === 'object' && data.ministry_assignments !== null ? data.ministry_assignments : {}
  } as Schedule;
}

export async function deleteSchedule(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('schedules')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Erro ao excluir escala:', error);
    throw error;
  }
  return true;
}

