'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useHangout } from '@/context/HangoutContext';
import { useAuth } from '@/context/AuthContext';
import { Service } from '@/types/hangout';
import { OFFICIAL_MINISTRIES, PERIOD_MONTHS } from '@/lib/supabase/service';
import { 
  Calendar, 
  Plus, 
  Search, 
  Filter, 
  Users, 
  Building2, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Share2, 
  Copy, 
  ExternalLink, 
  Check, 
  Loader2, 
  AlertTriangle,
  Trash2,
  Edit3,
  Mic,
  TrendingUp,
  X,
  Layers,
  Link2,
  Heart,
  Droplets,
  Bird,
  CheckCircle2,
  BarChart2
} from 'lucide-react';

const TEAMS_LIST = ['Time 1', 'Time 2', 'Time 3', 'Time 4', 'Geral / Todos os Times'];

export const ServicesView: React.FC = () => {
  const { services, addService, updateService, deleteService, volunteers, schedules } = useHangout();
  const { profile } = useAuth();
  
  const isVolunteer = profile?.role === 'volunteer';
  const isTeamLeader = profile?.role === 'lider_time';
  const isBaseLeader = profile?.role === 'lider_base';

  // ID do voluntário logado
  const currentVolunteerId = useMemo(() => {
    if (!profile) return null;
    const match = volunteers.find(
      (v) => (v.profile_id && v.profile_id === profile.id) || 
             (v.full_name && v.full_name.toLowerCase() === profile.full_name.toLowerCase())
    );
    return match ? match.id : profile.id;
  }, [profile, volunteers]);

  // Datas em que o voluntário está escalado para servir
  const volunteerScheduledDates = useMemo(() => {
    if (!isVolunteer || !currentVolunteerId) return [];
    return schedules
      .filter((s) => s.volunteer_ids && s.volunteer_ids.includes(currentVolunteerId))
      .map((s) => s.schedule_date);
  }, [isVolunteer, currentVolunteerId, schedules]);

  // Filtros de visualização
  const [searchTerm, setSearchTerm] = useState('');
  const [viewGranularity, setViewGranularity] = useState<'month' | 'semester' | 'year'>('month');
  const [selectedPeriod, setSelectedPeriod] = useState<string>('all');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>(
    isTeamLeader && profile?.team ? profile.team : 'all'
  );

  // Estados dos modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [expandedServiceId, setExpandedServiceId] = useState<string | null>(null);

  // Estado para Compartilhamento Exclusivo de Culto
  const [sharingService, setSharingService] = useState<Service | null>(null);
  const [sharedLink, setSharedLink] = useState<any | null>(null);
  const [loadingLink, setLoadingLink] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [togglingLink, setTogglingLink] = useState(false);

  // Form State
  const [serviceDate, setServiceDate] = useState(new Date().toISOString().split('T')[0]);
  const [serviceName, setServiceName] = useState('Culto de Celebração');
  const [serviceTime, setServiceTime] = useState('19:30');
  const [preacherName, setPreacherName] = useState('');
  const [servingTeam, setServingTeam] = useState<string>(
    isTeamLeader && profile?.team ? profile.team : 'Time 1'
  );
  const [membersAttendance, setMembersAttendance] = useState(0);
  const [totalVisitors, setTotalVisitors] = useState(0);
  const [decisionsJesus, setDecisionsJesus] = useState(0);
  const [reconciliations, setReconciliations] = useState(0);
  const [baptismDecisions, setBaptismDecisions] = useState(0);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Voluntários Selecionados por Ministério: Record<ministryName, volunteerId[]>
  const [selectedVolunteersByMinistry, setSelectedVolunteersByMinistry] = useState<Record<string, string[]>>({});
  const [searchVolInModal, setSearchVolInModal] = useState('');
  const [activeMinistryModalTab, setActiveMinistryModalTab] = useState<string>(OFFICIAL_MINISTRIES[0].name);

  // Auto-ajuste do time para líder de time
  useEffect(() => {
    if (isTeamLeader && profile?.team) {
      setServingTeam(profile.team);
      setSelectedTeamFilter(profile.team);
    }
  }, [isTeamLeader, profile?.team]);

  // Cálculo automático de voluntários e ministérios
  const { totalVolunteersCalculated, ministriesInvolvedCount, ministryBreakdownCalculated } = useMemo(() => {
    const allSelectedIds = new Set<string>();
    let ministriesWithVolunteers = 0;
    const breakdown: Record<string, { count: number; names: string }> = {};

    OFFICIAL_MINISTRIES.forEach((m) => {
      const volIds = selectedVolunteersByMinistry[m.name] || [];
      const namesList: string[] = [];

      volIds.forEach((id) => {
        allSelectedIds.add(id);
        const found = volunteers.find((v) => v.id === id);
        if (found) namesList.push(found.full_name || found.name || '');
      });

      if (volIds.length > 0) {
        ministriesWithVolunteers += 1;
      }

      breakdown[m.name] = {
        count: volIds.length,
        names: namesList.join(', ')
      };
    });

    return {
      totalVolunteersCalculated: allSelectedIds.size,
      ministriesInvolvedCount: ministriesWithVolunteers,
      ministryBreakdownCalculated: breakdown
    };
  }, [selectedVolunteersByMinistry, volunteers]);

  // Abrir modal para novo culto
  const handleOpenNewModal = () => {
    setEditingServiceId(null);
    setServiceDate(new Date().toISOString().split('T')[0]);
    setServiceName('Culto de Celebração');
    setServiceTime('19:30');
    setPreacherName('');
    setServingTeam(isTeamLeader && profile?.team ? profile.team : 'Time 1');
    setMembersAttendance(0);
    setTotalVisitors(0);
    setDecisionsJesus(0);
    setReconciliations(0);
    setBaptismDecisions(0);
    setNotes('');
    
    // Inicializa seleção vazia
    const initialMap: Record<string, string[]> = {};
    OFFICIAL_MINISTRIES.forEach((m) => {
      initialMap[m.name] = [];
    });
    setSelectedVolunteersByMinistry(initialMap);
    setIsModalOpen(true);
  };

  // Abrir modal para edição de culto existente
  const handleOpenEditModal = (service: Service) => {
    setEditingServiceId(service.id);
    setServiceDate(service.service_date);
    setServiceName(service.service_name);
    setServiceTime(service.service_time);
    setPreacherName(service.preacher_name || '');
    setServingTeam(service.serving_team || 'Time 1');
    setMembersAttendance(service.members_attendance || 0);
    setTotalVisitors(service.total_visitors || 0);
    setDecisionsJesus(service.decisions_jesus || 0);
    setReconciliations(service.reconciliations || 0);
    setBaptismDecisions(service.baptism_decisions || 0);
    setNotes(service.notes || '');

    // Reconstituir seleção de voluntários
    const map: Record<string, string[]> = {};
    OFFICIAL_MINISTRIES.forEach((m) => {
      map[m.name] = [];
    });

    // Se temos breakdown salvo com nomes, ou volunteers_served_ids
    const breakdown = service.ministry_breakdown || {};
    const servedIds = Array.isArray(service.volunteers_served_ids) ? service.volunteers_served_ids : [];

    OFFICIAL_MINISTRIES.forEach((m) => {
      const minData = breakdown[m.name];
      if (minData && minData.names) {
        const namesArray = minData.names.split(',').map((n: string) => n.trim().toLowerCase());
        volunteers.forEach((v) => {
          const vName = (v.full_name || v.name || '').toLowerCase();
          if (namesArray.includes(vName)) {
            if (!map[m.name].includes(v.id)) {
              map[m.name].push(v.id);
            }
          }
        });
      }
    });

    // Se não encontrou por nomes mas tem IDs servindo
    servedIds.forEach((id: string) => {
      const v = volunteers.find((vol) => vol.id === id);
      if (v) {
        const targetMin = v.ministry || (v.ministries && v.ministries[0]) || OFFICIAL_MINISTRIES[0].name;
        if (map[targetMin] && !map[targetMin].includes(id)) {
          map[targetMin].push(id);
        }
      }
    });

    setSelectedVolunteersByMinistry(map);
    setIsModalOpen(true);
  };

  // Toggle voluntário em um ministério
  const toggleVolunteerInMinistry = (ministryName: string, volunteerId: string) => {
    setSelectedVolunteersByMinistry((prev) => {
      const currentList = prev[ministryName] || [];
      const isAlreadySelected = currentList.includes(volunteerId);
      const updatedList = isAlreadySelected
        ? currentList.filter((id) => id !== volunteerId)
        : [...currentList, volunteerId];

      return {
        ...prev,
        [ministryName]: updatedList
      };
    });
  };

  // Submissão do formulário (Criar ou Atualizar)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);

      const allServedIds = Array.from(
        new Set(Object.values(selectedVolunteersByMinistry).flat())
      );

      const payload = {
        service_date: serviceDate,
        service_name: serviceName,
        service_time: serviceTime,
        preacher_name: preacherName.trim() || undefined,
        serving_team: servingTeam,
        members_attendance: Number(membersAttendance),
        total_visitors: Number(totalVisitors),
        decisions_jesus: Number(decisionsJesus),
        reconciliations: Number(reconciliations),
        baptism_decisions: Number(baptismDecisions),
        volunteers_served_count: totalVolunteersCalculated,
        volunteers_served_ids: allServedIds,
        ministry_breakdown: ministryBreakdownCalculated,
        notes,
        status: 'approved' as const,
      };

      if (editingServiceId) {
        await updateService(editingServiceId, payload);
      } else {
        await addService(payload);
      }

      setIsModalOpen(false);
      setEditingServiceId(null);
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar dados do culto. Verifique a conexão.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Confirmar Exclusão
  const handleConfirmDelete = async () => {
    if (!serviceToDelete) return;
    try {
      setIsDeleting(true);
      await deleteService(serviceToDelete.id);
      setServiceToDelete(null);
    } catch (err) {
      console.error(err);
      alert('Erro ao excluir culto.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Compartilhamento
  const handleOpenShareModal = async (service: Service) => {
    setSharingService(service);
    setSharedLink(null);
    setLoadingLink(true);
    setLinkCopied(false);

    try {
      const res = await fetch('/api/shared/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'service',
          resourceId: service.id,
          title: `${service.service_name} (${new Date(service.service_date).toLocaleDateString('pt-BR')})`,
          createdBy: profile?.id
        })
      });
      const data = await res.json();
      if (data.link) {
        setSharedLink(data.link);
      }
    } catch (err) {
      console.error('Erro ao gerar link de culto:', err);
    } finally {
      setLoadingLink(false);
    }
  };

  const handleToggleLinkActive = async () => {
    if (!sharedLink) return;
    try {
      setTogglingLink(true);
      const res = await fetch('/api/shared/link', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: sharedLink.token,
          isActive: !sharedLink.is_active
        })
      });
      const data = await res.json();
      if (data.link) {
        setSharedLink(data.link);
      }
    } catch (err) {
      console.error('Erro ao alterar status do link:', err);
    } finally {
      setTogglingLink(false);
    }
  };

  const handleCopyGeneratedLink = () => {
    if (typeof window === 'undefined' || !sharingService) return;
    const url = `${window.location.origin}/culto/${sharingService.id}${sharedLink?.token ? `?token=${sharedLink.token}` : ''}`;
    navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  // Opções do filtro de período baseado na granularidade
  const periodOptions = useMemo(() => {
    if (viewGranularity === 'month') {
      return [
        { key: 'all', label: 'Todos os Meses' },
        ...PERIOD_MONTHS
      ];
    } else if (viewGranularity === 'semester') {
      return [
        { key: 'all', label: 'Todos os Semestres' },
        { key: '2026-sem2', label: '2º Semestre 2026 (Dezembro)' },
        { key: '2027-sem1', label: '1º Semestre 2027 (Jan - Jun)' },
        { key: '2027-sem2', label: '2º Semestre 2027 (Jul - Dez)' },
      ];
    } else {
      return [
        { key: 'all', label: 'Todos os Anos' },
        { key: '2027', label: 'Ano de 2027' },
        { key: '2026', label: 'Ano de 2026' },
      ];
    }
  }, [viewGranularity]);

  // Filtragem dos cultos
  const filteredServices = useMemo(() => {
    return services.filter((s) => {
      // 1. Busca por nome do culto ou pregador
      const q = searchTerm.toLowerCase();
      const matchesSearch = 
        !q || 
        s.service_name.toLowerCase().includes(q) ||
        (s.preacher_name && s.preacher_name.toLowerCase().includes(q));

      // 2. Filtro por Time
      let matchesTeam = true;
      if (isTeamLeader && profile?.team) {
        matchesTeam = s.serving_team === profile.team;
      } else if (selectedTeamFilter !== 'all') {
        matchesTeam = s.serving_team === selectedTeamFilter;
      }

      // 3. Filtro por Período
      let matchesPeriod = true;
      if (selectedPeriod !== 'all') {
        const sDate = s.service_date; // YYYY-MM-DD
        const yearMonth = sDate.substring(0, 7); // YYYY-MM
        const year = sDate.substring(0, 4);

        if (viewGranularity === 'month') {
          matchesPeriod = yearMonth === selectedPeriod;
        } else if (viewGranularity === 'semester') {
          if (selectedPeriod === '2026-sem2') {
            matchesPeriod = yearMonth === '2026-12';
          } else if (selectedPeriod === '2027-sem1') {
            matchesPeriod = year === '2027' && parseInt(sDate.substring(5, 7)) <= 6;
          } else if (selectedPeriod === '2027-sem2') {
            matchesPeriod = year === '2027' && parseInt(sDate.substring(5, 7)) >= 7;
          }
        } else if (viewGranularity === 'year') {
          matchesPeriod = year === selectedPeriod;
        }
      }

      // 4. REGRA FUNDAMENTAL PARA VOLUNTÁRIOS:
      // O voluntário só poderá acessar informações e cultos referentes às datas em que estiver escalado para servir
      if (isVolunteer) {
        const isScheduledOnDate = volunteerScheduledDates.includes(s.service_date);
        const servedInService = s.volunteers_served_ids && currentVolunteerId && s.volunteers_served_ids.includes(currentVolunteerId);
        if (!isScheduledOnDate && !servedInService) {
          return false;
        }
      }

      return matchesSearch && matchesTeam && matchesPeriod;
    });
  }, [
    services, 
    searchTerm, 
    isTeamLeader, 
    profile?.team, 
    selectedTeamFilter, 
    selectedPeriod, 
    viewGranularity,
    isVolunteer,
    volunteerScheduledDates,
    currentVolunteerId
  ]);

  // Métricas agregadas do período filtrado
  const filteredMetrics = useMemo(() => {
    const count = filteredServices.length;
    const members = filteredServices.reduce((acc, s) => acc + (s.members_attendance || 0), 0);
    const visitors = filteredServices.reduce((acc, s) => acc + (s.total_visitors || 0), 0);
    const decisions = filteredServices.reduce((acc, s) => acc + (s.decisions_jesus || 0), 0);
    const volunteersServed = filteredServices.reduce((acc, s) => acc + (s.volunteers_served_count || 0), 0);
    const reconciliationsTot = filteredServices.reduce((acc, s) => acc + (s.reconciliations || 0), 0);
    const baptismsTot = filteredServices.reduce((acc, s) => acc + (s.baptism_decisions || 0), 0);

    return {
      count,
      members,
      visitors,
      decisions,
      volunteersServed,
      reconciliationsTot,
      baptismsTot
    };
  }, [filteredServices]);

  // Dados para o Gráfico de Evolução (ordenados cronologicamente)
  const chartData = useMemo(() => {
    const sorted = [...filteredServices].sort(
      (a, b) => new Date(a.service_date).getTime() - new Date(b.service_date).getTime()
    );

    return sorted.map((s) => ({
      id: s.id,
      dateLabel: new Date(s.service_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
      members: s.members_attendance || 0,
      visitors: s.total_visitors || 0,
      decisions: s.decisions_jesus || 0,
      volunteers: s.volunteers_served_count || 0,
    }));
  }, [filteredServices]);

  const maxChartVal = useMemo(() => {
    if (chartData.length === 0) return 50;
    const max = Math.max(
      ...chartData.map((d) => Math.max(d.members, d.visitors, d.decisions, d.volunteers))
    );
    return Math.max(max + 5, 20);
  }, [chartData]);

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Dados de Cultos</h2>
            {isTeamLeader && (
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-800 border border-amber-200">
                Líder: {profile?.team}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Registro oficial de cultos: membros, visitantes, decisões e voluntários escalados
          </p>
        </div>

        {!isVolunteer && (
          <button
            onClick={handleOpenNewModal}
            className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            <span>Lançar Dados do Culto</span>
          </button>
        )}
      </div>

      {/* Barra de Filtros: Modo, Período, Time e Busca */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Alternador Granularidade: Mês | Semestre | Ano */}
          <div className="flex items-center gap-1 rounded-2xl bg-slate-100 p-1 border border-slate-200/60">
            <button
              onClick={() => { setViewGranularity('month'); setSelectedPeriod('all'); }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                viewGranularity === 'month' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mês
            </button>
            <button
              onClick={() => { setViewGranularity('semester'); setSelectedPeriod('all'); }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                viewGranularity === 'semester' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semestre
            </button>
            <button
              onClick={() => { setViewGranularity('year'); setSelectedPeriod('all'); }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                viewGranularity === 'year' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ano
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Seletor de Período */}
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-slate-400" />
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                {periodOptions.map((opt) => (
                  <option key={opt.key} value={opt.key}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Filtro por Time */}
            {isTeamLeader ? (
              <div className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">
                <Layers className="h-3.5 w-3.5 text-amber-600" />
                <span>{profile?.team}</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-slate-400" />
                <select
                  value={selectedTeamFilter}
                  onChange={(e) => setSelectedTeamFilter(e.target.value)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
                >
                  <option value="all">Todos os Times</option>
                  <option value="Time 1">Time 1</option>
                  <option value="Time 2">Time 2</option>
                  <option value="Time 3">Time 3</option>
                  <option value="Time 4">Time 4</option>
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Campo de Busca Rápida */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome do culto ou pregador responsável..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Indicadores Agregados do Período */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Visitantes</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-blue-600">{filteredMetrics.visitors}</span>
            <span className="text-[10px] text-slate-500 font-bold">visitas no total</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Membros Presentes</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-emerald-600">{filteredMetrics.members}</span>
            <span className="text-[10px] text-slate-500 font-bold">membros presentes</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Decisões por Cristo</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-rose-600">{filteredMetrics.decisions}</span>
            <span className="text-[10px] text-slate-500 font-bold">aceitaram Jesus</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Voluntários Servindo</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-600">{filteredMetrics.volunteersServed}</span>
            <span className="text-[10px] text-slate-500 font-bold">participações em escala</span>
          </div>
        </div>
      </div>

      {/* Gráfico de Evolução dos Cultos */}
      {chartData.length > 0 && (
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-blue-600" />
                <span>Evolução por Culto</span>
              </h3>
              <p className="text-xs text-slate-500">
                Acompanhamento de visitantes, membros, decisões e voluntários ao longo do período selecionado
              </p>
            </div>

            {/* Legenda do Gráfico */}
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-blue-700">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-600"></span> Visitantes
              </span>
              <span className="flex items-center gap-1.5 text-emerald-700">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span> Membros
              </span>
              <span className="flex items-center gap-1.5 text-rose-700">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500"></span> Decisões
              </span>
              <span className="flex items-center gap-1.5 text-amber-700">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500"></span> Voluntários
              </span>
            </div>
          </div>

          {/* Gráfico de Barras / Colunas Dinâmicas */}
          <div className="mt-6 flex items-end gap-2 sm:gap-4 overflow-x-auto pb-2 min-h-[180px]">
            {chartData.map((d) => (
              <div key={d.id} className="flex flex-col items-center flex-1 min-w-[70px]">
                <div className="flex items-end gap-1 h-36 w-full justify-center">
                  {/* Barra Visitantes */}
                  <div
                    title={`Visitantes: ${d.visitors}`}
                    style={{ height: `${Math.max(8, (d.visitors / maxChartVal) * 100)}%` }}
                    className="w-2.5 sm:w-3.5 rounded-t-md bg-blue-600 transition-all hover:opacity-80"
                  />
                  {/* Barra Membros */}
                  <div
                    title={`Membros: ${d.members}`}
                    style={{ height: `${Math.max(8, (d.members / maxChartVal) * 100)}%` }}
                    className="w-2.5 sm:w-3.5 rounded-t-md bg-emerald-500 transition-all hover:opacity-80"
                  />
                  {/* Barra Decisões */}
                  <div
                    title={`Decisões: ${d.decisions}`}
                    style={{ height: `${Math.max(8, (d.decisions / maxChartVal) * 100)}%` }}
                    className="w-2.5 sm:w-3.5 rounded-t-md bg-rose-500 transition-all hover:opacity-80"
                  />
                  {/* Barra Voluntários */}
                  <div
                    title={`Voluntários: ${d.volunteers}`}
                    style={{ height: `${Math.max(8, (d.volunteers / maxChartVal) * 100)}%` }}
                    className="w-2.5 sm:w-3.5 rounded-t-md bg-amber-500 transition-all hover:opacity-80"
                  />
                </div>
                <span className="mt-2 text-[10px] font-bold text-slate-600 truncate max-w-[75px] text-center">
                  {d.dateLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Lista de Cards de Cultos */}
      <div className="space-y-4">
        {filteredServices.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-400 bg-white">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-bold text-slate-700">Nenhum culto encontrado no período</p>
            <p className="text-xs text-slate-500">
              {isTeamLeader 
                ? `Não há cultos lançados para o ${profile?.team} no filtro selecionado.`
                : 'Clique em "Lançar Dados do Culto" para registrar as presenças e voluntários.'}
            </p>
          </div>
        ) : (
          filteredServices.map((service) => {
            const isExpanded = expandedServiceId === service.id;
            const breakdown = service.ministry_breakdown || {};
            const totalVol = service.volunteers_served_count || 0;
            const activeMinCount = Object.values(breakdown).filter((m: any) => (m.count || 0) > 0).length;

            return (
              <div 
                key={service.id} 
                className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all hover:shadow-md"
              >
                {/* Linha Principal do Culto */}
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 font-black text-white text-xs shadow-sm">
                      {new Date(service.service_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-900 text-base">{service.service_name}</h3>
                        {service.serving_team && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                            ⚡ {service.serving_team}
                          </span>
                        )}
                        {service.preacher_name && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 border border-amber-200">
                            <Mic className="h-3 w-3 text-amber-600" />
                            <span>Pregador: {service.preacher_name}</span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Horário: {service.service_time} • Data: {new Date(service.service_date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>

                  {/* Números Principais em Badges (SEM TOTAL DE PRESENTES) */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-xl bg-emerald-50 px-3 py-1.5 font-bold text-emerald-800" title="Membros Presentes">
                      👥 {service.members_attendance || 0} membros
                    </span>
                    <span className="rounded-xl bg-blue-50 px-3 py-1.5 font-bold text-blue-700" title="Visitantes">
                      👋 {service.total_visitors} visitantes
                    </span>
                    <span className="rounded-xl bg-rose-50 px-3 py-1.5 font-bold text-rose-700" title="Decisões por Jesus">
                      ❤️ {service.decisions_jesus} decisões
                    </span>
                    <span className="rounded-xl bg-amber-50 px-3 py-1.5 font-bold text-amber-800" title="Voluntários Servindo">
                      🛡️ {totalVol} voluntários
                    </span>
                    <span className="rounded-xl bg-purple-50 px-3 py-1.5 font-bold text-purple-700" title="Ministérios Atuantes">
                      🏢 {activeMinCount} ministérios
                    </span>

                    {/* Botão de Expandir Detalhes */}
                    <button
                      onClick={() => setExpandedServiceId(isExpanded ? null : service.id)}
                      className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 font-bold text-slate-700 hover:bg-slate-50 active:scale-95 transition-colors"
                    >
                      <span>Ministérios</span>
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>

                    {/* Botão Gerar Link do Culto */}
                    <button
                      onClick={() => handleOpenShareModal(service)}
                      className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 font-bold text-blue-700 hover:bg-blue-100 active:scale-95 transition-all"
                      title="Gerar link individual para compartilhar os dados deste culto"
                    >
                      <Share2 className="h-3.5 w-3.5 text-blue-600" />
                      <span>Link</span>
                    </button>

                    {/* Botão Editar Culto (Apenas Líderes) */}
                    {!isVolunteer && (
                      <button
                        onClick={() => handleOpenEditModal(service)}
                        className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-white active:scale-95 transition-colors"
                        title="Editar dados deste culto"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-slate-600" />
                        <span className="hidden sm:inline">Editar</span>
                      </button>
                    )}

                    {/* Botão Excluir Culto (Líder Base e Líder de Time) */}
                    {(isBaseLeader || isTeamLeader) && (
                      <button
                        onClick={() => setServiceToDelete(service)}
                        className="flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 font-bold text-rose-700 hover:bg-rose-100 active:scale-95 transition-colors"
                        title="Excluir este culto"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                        <span className="hidden sm:inline">Excluir</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Bloco Expandido: Quem e Quantos Serviram por Ministério */}
                {isExpanded && (
                  <div className="border-t border-slate-100 bg-slate-50/70 p-5">
                    <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200/60">
                      <div>
                        <h4 className="font-black text-slate-900 text-xs sm:text-sm">
                          Detalhamento por Ministério ({service.service_name})
                        </h4>
                        <p className="text-[11px] text-slate-500">
                          {service.serving_team ? `Escala realizada por: ${service.serving_team}` : 'Escala geral de voluntários'}
                        </p>
                      </div>
                      <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-black text-white">
                        Total: {totalVol} voluntários
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
                      {OFFICIAL_MINISTRIES.map((min) => {
                        const data = breakdown[min.name] || { count: 0, names: '' };
                        const hasServed = (data.count || 0) > 0;

                        return (
                          <div 
                            key={min.name}
                            className={`rounded-2xl border p-3 transition-all ${
                              hasServed 
                                ? 'border-blue-200 bg-white shadow-xs' 
                                : 'border-slate-200/50 bg-slate-100/50 opacity-60'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-900 text-xs">{min.name}</span>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-black ${
                                hasServed ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'
                              }`}>
                                {data.count}
                              </span>
                            </div>

                            <p className="mt-1 text-[10px] text-slate-400 truncate">{min.description}</p>

                            {data.names ? (
                              <p className="mt-2 border-t border-slate-100 pt-1.5 text-[11px] font-medium text-slate-700 leading-snug">
                                <span className="font-bold text-slate-900">Serviram:</span> {data.names}
                              </p>
                            ) : (
                              <p className="mt-2 text-[10px] italic text-slate-400">
                                {hasServed ? 'Nenhum nome cadastrado' : 'Ninguém escalado'}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {service.notes && (
                      <div className="mt-3 rounded-xl bg-white p-3 border border-slate-200 text-xs text-slate-700">
                        <span className="font-bold text-slate-900">Observações Operacionais:</span> {service.notes}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL DE LANÇAR / EDITAR CULTO (COM SELEÇÃO DE VOLUNTÁRIOS) */}
      {/* ========================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm">
          <div className="flex max-h-[94vh] w-full max-w-4xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-100">
            {/* Header Fixo */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-8 shrink-0 bg-white">
              <div>
                <h3 className="text-lg font-black text-slate-900 sm:text-xl">
                  {editingServiceId ? 'Editar Dados do Culto' : 'Lançar Dados do Culto'}
                </h3>
                <p className="text-xs text-slate-500">
                  Preencha os indicadores apurados e selecione os voluntários cadastrados que serviram no dia
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Formulário com rolagem independente */}
            <form id="service-modal-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-5">
              {/* 1. Time Responsável pelo Culto */}
              <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-4">
                <label className="text-xs font-bold uppercase text-blue-900 flex items-center gap-1.5 mb-2">
                  <Layers className="h-4 w-4 text-blue-600" />
                  <span>Time Responsável por este Culto *</span>
                </label>
                {isTeamLeader ? (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs font-bold text-amber-900 flex items-center justify-between">
                    <span>⚡ Escala vinculada ao seu time: <strong>{profile?.team}</strong></span>
                    <span className="text-[10px] bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full font-black">
                      Líder de Time
                    </span>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {['Time 1', 'Time 2', 'Time 3', 'Time 4', 'Geral / Todos'].map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setServingTeam(t)}
                        className={`rounded-xl py-2 px-3 text-xs font-bold transition-all ${
                          servingTeam === t 
                            ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 ring-2 ring-blue-600 ring-offset-1' 
                            : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* 2. Data, Horário, Nome e Pregador Responsável */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-4">
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-600">Data do Culto *</label>
                  <input
                    type="date"
                    required
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-600">Horário</label>
                  <input
                    type="text"
                    required
                    value={serviceTime}
                    onChange={(e) => setServiceTime(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-slate-600">Identificação do Culto</label>
                  <input
                    type="text"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    placeholder="Ex: Culto Hangout Noite"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-bold uppercase text-amber-700 flex items-center gap-1">
                    <Mic className="h-3 w-3 text-amber-600" />
                    <span>Pregador Responsável</span>
                  </label>
                  <input
                    type="text"
                    value={preacherName}
                    onChange={(e) => setPreacherName(e.target.value)}
                    placeholder="Ex: Pr. Eduardo, Nicole..."
                    className="mt-1 w-full rounded-xl border border-amber-200 bg-amber-50/30 p-2.5 text-xs font-semibold text-slate-800 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* 3. Indicadores: Membros Presentes, Visitantes e Decisões (SEM TOTAL DE PRESENTES) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 rounded-2xl bg-slate-50 p-4 border border-slate-200/80">
                <div>
                  <label className="text-xs font-bold uppercase text-emerald-700">👥 Membros Presentes *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={membersAttendance}
                    onChange={(e) => setMembersAttendance(Math.max(0, parseInt(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-emerald-200 bg-white p-2.5 text-sm font-black text-emerald-800 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-blue-700">👋 Visitantes *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={totalVisitors}
                    onChange={(e) => setTotalVisitors(Math.max(0, parseInt(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-blue-200 bg-white p-2.5 text-sm font-black text-blue-700 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-rose-700">❤️ Decisões Jesus</label>
                  <input
                    type="number"
                    min="0"
                    value={decisionsJesus}
                    onChange={(e) => setDecisionsJesus(Math.max(0, parseInt(e.target.value) || 0))}
                    className="mt-1 w-full rounded-xl border border-rose-200 bg-white p-2.5 text-sm font-black text-rose-700 focus:border-rose-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-purple-700">💧 Batismos / Recon.</label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    <input
                      type="number"
                      min="0"
                      title="Batismos"
                      placeholder="Bat."
                      value={baptismDecisions}
                      onChange={(e) => setBaptismDecisions(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full rounded-xl border border-purple-200 bg-white p-2.5 text-xs font-bold text-purple-700 focus:border-purple-500 focus:outline-none text-center"
                    />
                    <input
                      type="number"
                      min="0"
                      title="Reconciliações"
                      placeholder="Rec."
                      value={reconciliations}
                      onChange={(e) => setReconciliations(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full rounded-xl border border-purple-200 bg-white p-2.5 text-xs font-bold text-purple-700 focus:border-purple-500 focus:outline-none text-center"
                    />
                  </div>
                </div>
              </div>

              {/* 4. SELEÇÃO DOS VOLUNTÁRIOS POR MINISTÉRIO */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-blue-600" />
                      <span>Seleção de Voluntários por Ministério</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Selecione os voluntários que serviram no dia. O sistema calcula automaticamente os totais.
                    </p>
                  </div>

                  {/* Badges de Total Calculado */}
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-black text-white shadow-xs">
                      {totalVolunteersCalculated} Voluntários
                    </span>
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-black text-purple-800 border border-purple-200">
                      {ministriesInvolvedCount} Ministérios
                    </span>
                  </div>
                </div>

                {/* Abas dos 10 Ministérios no Modal */}
                <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-100">
                  {OFFICIAL_MINISTRIES.map((min) => {
                    const count = (selectedVolunteersByMinistry[min.name] || []).length;
                    const isActive = activeMinistryModalTab === min.name;

                    return (
                      <button
                        key={min.name}
                        type="button"
                        onClick={() => setActiveMinistryModalTab(min.name)}
                        className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                          isActive
                            ? 'bg-blue-600 text-white shadow-xs'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <span>{min.name}</span>
                        {count > 0 && (
                          <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                            isActive ? 'bg-white text-blue-700' : 'bg-blue-600 text-white'
                          }`}>
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Lista de Voluntários do Ministério Ativo */}
                <div className="mt-4">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-700">
                      Voluntários cadastrados para <strong>{activeMinistryModalTab}</strong>
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {(selectedVolunteersByMinistry[activeMinistryModalTab] || []).length} selecionado(s)
                    </span>
                  </div>

                  {/* Voluntários do Ministério com Checkbox */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
                    {volunteers
                      .filter((v) => {
                        const belongsToMin = 
                          v.ministry === activeMinistryModalTab || 
                          (v.ministries && v.ministries.includes(activeMinistryModalTab));
                        return belongsToMin;
                      })
                      .map((v) => {
                        const isChecked = (selectedVolunteersByMinistry[activeMinistryModalTab] || []).includes(v.id);

                        return (
                          <label
                            key={v.id}
                            className={`flex items-center justify-between rounded-xl p-2.5 border text-xs cursor-pointer transition-all ${
                              isChecked
                                ? 'border-blue-500 bg-blue-50/70 text-blue-950 font-bold shadow-xs'
                                : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => toggleVolunteerInMinistry(activeMinistryModalTab, v.id)}
                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                              />
                              <div className="truncate">
                                <span className="block truncate">{v.full_name || v.name}</span>
                                <span className="text-[10px] text-slate-400 font-normal">{v.team || 'Sem time'}</span>
                              </div>
                            </div>
                            {isChecked && (
                              <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 ml-1" />
                            )}
                          </label>
                        );
                      })}

                    {/* Caso não haja voluntários vinculados a este ministério */}
                    {volunteers.filter((v) => v.ministry === activeMinistryModalTab || (v.ministries && v.ministries.includes(activeMinistryModalTab))).length === 0 && (
                      <div className="col-span-full py-4 text-center text-xs text-slate-400">
                        Nenhum voluntário cadastrado com este ministério principal. Você pode adicionar outros voluntários abaixo.
                      </div>
                    )}
                  </div>

                  {/* Adicionar voluntários de outros ministérios nesta escala */}
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-[11px] font-bold text-slate-500 mb-2">
                      Voluntários de outros ministérios que serviram em {activeMinistryModalTab}:
                    </p>
                    <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                      {volunteers
                        .filter((v) => v.ministry !== activeMinistryModalTab && (!v.ministries || !v.ministries.includes(activeMinistryModalTab)))
                        .map((v) => {
                          const isChecked = (selectedVolunteersByMinistry[activeMinistryModalTab] || []).includes(v.id);
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() => toggleVolunteerInMinistry(activeMinistryModalTab, v.id)}
                              className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-all ${
                                isChecked
                                  ? 'bg-blue-600 text-white font-bold'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {isChecked ? `✓ ${v.full_name || v.name}` : `+ ${v.full_name || v.name}`}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Observações */}
              <div>
                <label className="text-[11px] font-bold uppercase text-slate-500">Observações Operacionais</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informações adicionais do culto, ocorrências ou destaques..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-medium text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              </div>
            </form>

            {/* Rodapé Fixo */}
            <div className="flex items-center justify-end gap-3 border-t border-slate-100 p-4 sm:px-8 bg-slate-50 shrink-0">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-white transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form="service-modal-form"
                disabled={isSubmitting}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95"
              >
                {isSubmitting ? 'Salvando...' : editingServiceId ? 'Salvar Alterações' : 'Salvar Dados do Culto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO DE CULTO */}
      {/* ========================================================= */}
      {serviceToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-black text-slate-900">Excluir Dados do Culto</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Tem certeza que deseja excluir o registro do culto de{' '}
              <strong>{new Date(serviceToDelete.service_date).toLocaleDateString('pt-BR')}</strong> ({serviceToDelete.service_name})?
              Esta ação removerá as presenças e estatísticas associadas.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setServiceToDelete(null)}
                disabled={isDeleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmDelete}
                disabled={isDeleting}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                <span>Excluir Definitivamente</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL DE COMPARTILHAMENTO DE LINK EXCLUSIVO DE CULTO */}
      {/* ========================================================= */}
      {sharingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden">
            {/* Cabeçalho */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Link Exclusivo do Culto</h3>
                  <p className="text-xs text-slate-500">
                    {sharingService.service_name} • {new Date(sharingService.service_date).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSharingService(null)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Conteúdo */}
            <div className="p-6 space-y-5">
              {loadingLink ? (
                <div className="flex flex-col items-center justify-center py-10">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="mt-2 text-xs font-bold text-slate-500">Gerando link seguro...</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Status do Link</span>
                    {sharedLink?.is_active ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 border border-emerald-200">
                        <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        Ativo e Disponível
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
                        <span className="h-2 w-2 rounded-full bg-rose-500"></span>
                        Desativado / Revogado
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1.5">
                      URL para Compartilhar
                    </label>
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          readOnly
                          value={
                            typeof window !== 'undefined'
                              ? `${window.location.origin}/culto/${sharingService.id}${sharedLink?.token ? `?token=${sharedLink.token}` : ''}`
                              : ''
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-3 pr-10 text-xs font-mono font-medium text-slate-700 select-all focus:outline-none"
                        />
                        <Link2 className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
                      </div>
                      <button
                        onClick={handleCopyGeneratedLink}
                        disabled={!sharedLink?.is_active}
                        className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 shadow-xs ${
                          linkCopied
                            ? 'bg-emerald-600 text-white'
                            : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 disabled:opacity-50'
                        }`}
                      >
                        {linkCopied ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/culto/${sharingService.id}${sharedLink?.token ? `?token=${sharedLink.token}` : ''}`;
                        window.open(url, '_blank');
                      }}
                      disabled={!sharedLink?.is_active}
                      className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors"
                    >
                      <ExternalLink className="h-4 w-4 text-slate-500" />
                      <span>Abrir Página</span>
                    </button>

                    <button
                      onClick={() => {
                        const url = `${window.location.origin}/culto/${sharingService.id}${sharedLink?.token ? `?token=${sharedLink.token}` : ''}`;
                        const text = encodeURIComponent(`Dados do Culto Hangout - ${sharingService.service_name} (${new Date(sharingService.service_date).toLocaleDateString('pt-BR')}):\n${url}`);
                        window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
                      }}
                      disabled={!sharedLink?.is_active}
                      className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 transition-colors"
                    >
                      <span>Compartilhar WhatsApp</span>
                    </button>
                  </div>

                  {sharedLink && (
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-[11px] text-slate-500">
                        {sharedLink.is_active ? 'Precisa cancelar este link?' : 'Deseja reativar o link anterior?'}
                      </div>
                      <button
                        onClick={handleToggleLinkActive}
                        disabled={togglingLink}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                          sharedLink.is_active
                            ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {togglingLink && <Loader2 className="h-3 w-3 animate-spin" />}
                        <span>
                          {sharedLink.is_active ? 'Revogar / Desativar' : 'Reativar Link'}
                        </span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-4 flex justify-end">
              <button
                onClick={() => setSharingService(null)}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
