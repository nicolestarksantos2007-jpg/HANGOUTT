'use client';

import React, { useState, useEffect } from 'react';
import { useHangout } from '@/context/HangoutContext';
import { useAuth } from '@/context/AuthContext';
import { Service, MinistryBreakdown } from '@/types/hangout';
import { 
  Calendar, 
  Plus, 
  CheckCircle, 
  Search, 
  Filter, 
  Users, 
  Building2, 
  Eye, 
  X, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  ShieldAlert, 
  Clock, 
  Layers,
  Link2,
  Share2,
  Copy,
  ExternalLink,
  Check,
  Loader2,
  AlertTriangle
} from 'lucide-react';

const OFFICIAL_MINISTRIES = [
  { name: 'Hangout', desc: 'Recepção & Acolhimento', color: '#2563EB' },
  { name: 'Staff', desc: 'Fluxo & Apoio', color: '#1D4ED8' },
  { name: 'Projeção', desc: 'Telas & Letras', color: '#4338CA' },
  { name: 'Stories', desc: 'Mídias em Tempo Real', color: '#7C3AED' },
  { name: 'Fotos', desc: 'Fotografia Oficial', color: '#6D28D9' },
  { name: 'Infra', desc: 'Estrutura & Montagem', color: '#0F766E' },
  { name: 'Gestão', desc: 'Métricas & Suporte', color: '#0369A1' },
  { name: 'Profético', desc: 'Intercessão & Oração', color: '#B45309' },
  { name: 'Músicos', desc: 'Banda & Instrumentos', color: '#BE185D' },
  { name: 'Ministração', desc: 'Voz & Direção de Louvor', color: '#9D174D' },
];

const TEAMS_LIST = ['Time 1', 'Time 2', 'Time 3', 'Time 4', 'Geral / Todos os Times'];

export const ServicesView: React.FC = () => {
  const { services, addService } = useHangout();
  const { profile } = useAuth();
  
  const isTeamLeader = profile?.role === 'lider_time';
  const isVolunteer = profile?.role === 'volunteer';
  const isBaseLeader = profile?.role === 'lider_base';

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('all');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>(
    isTeamLeader && profile?.team ? profile.team : 'all'
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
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
  const [servingTeam, setServingTeam] = useState<string>(
    isTeamLeader && profile?.team ? profile.team : 'Time 1'
  );
  const [totalAttendance, setTotalAttendance] = useState(0);
  const [totalVisitors, setTotalVisitors] = useState(0);
  const [decisionsJesus, setDecisionsJesus] = useState(0);
  const [reconciliations, setReconciliations] = useState(0);
  const [baptismDecisions, setBaptismDecisions] = useState(0);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handlers de Compartilhamento de Culto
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

  // Update default team if user profile loads
  useEffect(() => {
    if (isTeamLeader && profile?.team) {
      setServingTeam(profile.team);
      setSelectedTeamFilter(profile.team);
    }
  }, [isTeamLeader, profile?.team]);

  // Estado para os 10 Ministérios (Quem e Quantos Serviram)
  const [ministryBreakdown, setMinistryBreakdown] = useState<Record<string, { count: number; names: string }>>({
    'Hangout': { count: 0, names: '' },
    'Staff': { count: 0, names: '' },
    'Projeção': { count: 0, names: '' },
    'Stories': { count: 0, names: '' },
    'Fotos': { count: 0, names: '' },
    'Infra': { count: 0, names: '' },
    'Gestão': { count: 0, names: '' },
    'Profético': { count: 0, names: '' },
    'Músicos': { count: 0, names: '' },
    'Ministração': { count: 0, names: '' },
  });

  const updateMinistry = (name: string, field: 'count' | 'names', value: any) => {
    setMinistryBreakdown(prev => ({
      ...prev,
      [name]: {
        ...prev[name],
        [field]: field === 'count' ? Math.max(0, parseInt(value) || 0) : value
      }
    }));
  };

  // Total de voluntários calculado automaticamente somando os ministérios
  const totalVolunteersCalculated = Object.values(ministryBreakdown).reduce(
    (acc, m) => acc + (m.count || 0), 0
  );

  // Filtro de cultos
  const filtered = services.filter(s => {
    const matchesSearch = s.service_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDate = selectedDateFilter === 'all' || s.service_date === selectedDateFilter;
    
    // Regra de time: se líder de time, exibe estritamente o seu time
    let matchesTeam = true;
    if (isTeamLeader && profile?.team) {
      matchesTeam = s.serving_team === profile.team;
    } else if (selectedTeamFilter !== 'all') {
      matchesTeam = s.serving_team === selectedTeamFilter || !s.serving_team;
    }

    return matchesSearch && matchesDate && matchesTeam;
  });

  const distinctDates = Array.from(new Set(services.map(s => s.service_date))).sort().reverse();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await addService({
        service_date: serviceDate,
        service_name: serviceName,
        service_time: serviceTime,
        serving_team: servingTeam,
        total_attendance: Number(totalAttendance),
        total_visitors: Number(totalVisitors),
        decisions_jesus: Number(decisionsJesus),
        reconciliations: Number(reconciliations),
        baptism_decisions: Number(baptismDecisions),
        volunteers_served_count: totalVolunteersCalculated,
        ministry_breakdown: ministryBreakdown,
        notes,
        status: 'approved',
      });

      setIsModalOpen(false);
      // Reset
      setTotalAttendance(0);
      setTotalVisitors(0);
      setDecisionsJesus(0);
      setReconciliations(0);
      setBaptismDecisions(0);
      setNotes('');
      const resetMin: Record<string, { count: number; names: string }> = {};
      OFFICIAL_MINISTRIES.forEach(m => {
        resetMin[m.name] = { count: 0, names: '' };
      });
      setMinistryBreakdown(resetMin);
    } catch (err) {
      console.error(err);
      alert('Erro ao cadastrar dados do culto.');
    } finally {
      setIsSubmitting(false);
    }
  };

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
            {isTeamLeader 
              ? `Visualizando e gerenciando dados dos cultos escalados para o ${profile?.team}`
              : 'Lançamento por data: presenças, visitantes, decisões e equipe escalada por ministério'
            }
          </p>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 active:scale-95"
        >
          <Plus className="h-4 w-4" />
          <span>Lançar Dados do Culto</span>
        </button>
      </div>

      {/* Barra de Filtros por Data, Time e Busca */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por identificação do culto..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Filtro por Time */}
          {isTeamLeader ? (
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-800">
              <Layers className="h-3.5 w-3.5 text-amber-600" />
              <span>Seu Time: {profile?.team}</span>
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

          {/* Filtro por Data */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              <option value="all">Todas as Datas</option>
              {distinctDates.map(d => (
                <option key={d} value={d}>
                  Data: {new Date(d).toLocaleDateString('pt-BR')}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Lista / Cards de Cultos */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-400 bg-white">
            <Calendar className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-bold text-slate-700">Nenhum dado de culto encontrado</p>
            <p className="text-xs text-slate-500">
              {isTeamLeader 
                ? `Não há cultos lançados para o ${profile?.team} no filtro selecionado.`
                : 'Clique em "Lançar Dados do Culto" para preencher o primeiro relatório.'}
            </p>
          </div>
        ) : (
          filtered.map((service) => {
            const isExpanded = expandedServiceId === service.id;
            const breakdown = service.ministry_breakdown || {};
            const totalVol = service.volunteers_served_count || 0;

            return (
              <div key={service.id} className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-all hover:shadow-md">
                {/* Linha Principal do Culto */}
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600 font-black text-white text-xs shadow-sm">
                      {new Date(service.service_date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-900 text-base">{service.service_name}</h3>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200">
                          Oficial
                        </span>
                        {service.serving_team && (
                          <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-200">
                            ⚡ {service.serving_team}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Horário: {service.service_time} • Data completa: {new Date(service.service_date).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>

                  {/* Números Principais em Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-xl bg-slate-100 px-3 py-1.5 font-bold text-slate-800" title="Total de Presentes">
                      👥 {service.total_attendance} presentes
                    </span>
                    <span className="rounded-xl bg-blue-50 px-3 py-1.5 font-bold text-blue-700" title="Total de Visitantes">
                      👋 {service.total_visitors} visitas
                    </span>
                    <span className="rounded-xl bg-rose-50 px-3 py-1.5 font-bold text-rose-700" title="Aceitaram Jesus">
                      ❤️ {service.decisions_jesus} Jesus
                    </span>
                    <span className="rounded-xl bg-purple-50 px-3 py-1.5 font-bold text-purple-700" title="Reconciliações">
                      🕊️ {service.reconciliations} reconciliações
                    </span>
                    <span className="rounded-xl bg-cyan-50 px-3 py-1.5 font-bold text-cyan-700" title="Decisão por Batismo">
                      💧 {service.baptism_decisions} batismos
                    </span>
                    <span className="rounded-xl bg-emerald-50 px-3 py-1.5 font-bold text-emerald-700" title="Voluntários Servindo">
                      🛡️ {totalVol} serviram
                    </span>

                    {/* Botão de Expandir Detalhes dos Ministérios */}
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
                      className="flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 font-bold text-blue-700 hover:bg-blue-100 active:scale-95 transition-all shadow-xs"
                      title="Gerar link individual para compartilhar os dados deste culto"
                    >
                      <Share2 className="h-3.5 w-3.5 text-blue-600" />
                      <span>Gerar Link</span>
                    </button>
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
                        Total: {totalVol} pessoas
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

                            <p className="mt-1 text-[10px] text-slate-400 truncate">{min.desc}</p>

                            {data.names ? (
                              <p className="mt-2 border-t border-slate-100 pt-1.5 text-[11px] font-medium text-slate-700 leading-snug">
                                <span className="font-bold text-slate-900">Serviram:</span> {data.names}
                              </p>
                            ) : (
                              <p className="mt-2 text-[10px] italic text-slate-400">
                                {hasServed ? 'Nomes não descritos' : 'Ninguém escalado'}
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

      {/* MODAL FIXADO COM CABEÇALHO E RODAPÉ FIXOS E CORPO ROLÁVEL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-100">
            {/* Header Fixo */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-8 shrink-0 bg-white">
              <div>
                <h3 className="text-lg font-black text-slate-900 sm:text-xl">Lançar Dados Oficiais do Culto</h3>
                <p className="text-xs text-slate-500">
                  Preencha os números apurados, o time responsável e a quantidade de pessoas por ministério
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
                      Líder do Time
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

              {/* 2. Data, Horário e Nome do Culto */}
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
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
                  <label className="text-[11px] font-bold uppercase text-slate-600">Nome / Identificação</label>
                  <input
                    type="text"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    placeholder="Ex: Celebração Domingo Noite"
                    className="mt-1 w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* 3. Presentes e Visitantes */}
              <div className="grid grid-cols-2 gap-3.5 rounded-2xl bg-blue-50/40 p-4 border border-blue-100">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-800">👥 Total de Presentes *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={totalAttendance}
                    onChange={(e) => setTotalAttendance(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-black text-slate-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-blue-700">👋 Total de Visitantes *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={totalVisitors}
                    onChange={(e) => setTotalVisitors(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm font-black text-blue-700 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* 4. Decisões e Batismos */}
              <div className="grid grid-cols-3 gap-3 rounded-2xl bg-rose-50/40 p-4 border border-rose-100">
                <div>
                  <label className="text-[10px] font-bold uppercase text-rose-700">❤️ Aceitaram Jesus</label>
                  <input
                    type="number"
                    min="0"
                    value={decisionsJesus}
                    onChange={(e) => setDecisionsJesus(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-rose-200 bg-white p-2 text-xs font-bold text-rose-600 focus:border-rose-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-purple-700">🕊️ Reconciliações</label>
                  <input
                    type="number"
                    min="0"
                    value={reconciliations}
                    onChange={(e) => setReconciliations(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-purple-200 bg-white p-2 text-xs font-bold text-purple-600 focus:border-purple-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase text-cyan-700">💧 Decisão Batismo</label>
                  <input
                    type="number"
                    min="0"
                    value={baptismDecisions}
                    onChange={(e) => setBaptismDecisions(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-cyan-200 bg-white p-2 text-xs font-bold text-cyan-600 focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              </div>

              {/* 5. ⭐ QUEM E QUANTOS SERVIRAM POR MINISTÉRIO (OS 10 MINISTÉRIOS) */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-slate-200">
                  <div>
                    <h4 className="font-black text-slate-900 text-sm flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-blue-600" />
                      <span>Quem e Quantos Serviram nos 10 Ministérios</span>
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Informe quantos voluntários serviram no dia e os seus nomes
                    </p>
                  </div>

                  <span className="rounded-full bg-blue-600 px-3 py-1 text-xs font-black text-white shadow-xs">
                    Total Servindo: {totalVolunteersCalculated} pessoas
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {OFFICIAL_MINISTRIES.map((min) => {
                    const current = ministryBreakdown[min.name] || { count: 0, names: '' };

                    return (
                      <div key={min.name} className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs">{min.name}</span>
                          <div className="flex items-center gap-1.5">
                            <label className="text-[10px] text-slate-400 font-bold uppercase">Qtd:</label>
                            <input
                              type="number"
                              min="0"
                              value={current.count}
                              onChange={(e) => updateMinistry(min.name, 'count', e.target.value)}
                              className="w-14 rounded-lg border border-slate-200 bg-slate-50 p-1 text-center text-xs font-black text-blue-700 focus:border-blue-500 focus:bg-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <input
                          type="text"
                          placeholder="Quem serviu? (ex: Duda, Beto, Pedro)"
                          value={current.names}
                          onChange={(e) => updateMinistry(min.name, 'names', e.target.value)}
                          className="mt-2 w-full rounded-lg border border-slate-100 bg-slate-50/70 p-1.5 text-[11px] font-medium text-slate-700 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 6. Observações */}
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

            {/* Rodapé Fixo sempre visível na parte inferior */}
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
                {isSubmitting ? 'Salvando...' : 'Salvar Dados do Culto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Compartilhamento do Culto */}
      {sharingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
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
                  {/* Status do Link */}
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

                  {/* Campo de URL com Botão de Copiar */}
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

                  {/* Botões Rápidos de Ação */}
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

                  {/* Informações de Segurança */}
                  <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs text-blue-900 leading-relaxed">
                    <p className="font-bold flex items-center gap-1.5 text-blue-950 mb-1">
                      <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                      Acesso seguro e restrito
                    </p>
                    <p className="text-slate-600 text-[11px]">
                      Este link dá visualização pública apenas aos dados e números deste culto. Não permite acessar o painel administrativo, visitantes ou cadastros internos.
                    </p>
                  </div>

                  {/* Botão de Revogar / Reativar Acesso */}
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

            {/* Rodapé */}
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

