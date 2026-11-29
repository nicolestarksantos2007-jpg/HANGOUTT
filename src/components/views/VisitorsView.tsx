'use client';

import React, { useState, useMemo } from 'react';
import { useHangout } from '@/context/HangoutContext';
import { useAuth } from '@/context/AuthContext';
import { ServiceVisitor } from '@/types/hangout';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  Share2, 
  Phone, 
  Calendar, 
  UserCheck, 
  CheckSquare, 
  Square, 
  Archive, 
  RotateCcw, 
  Trash2, 
  Edit3, 
  X, 
  ExternalLink, 
  Copy, 
  Check, 
  Loader2, 
  Sparkles, 
  AlertTriangle,
  MessageCircle,
  Clock,
  Heart,
  CheckCircle2,
  FileText
} from 'lucide-react';

export const VisitorsView: React.FC = () => {
  const { visitors, addVisitor, updateVisitor, archiveVisitor, deleteVisitor, services, schedules, volunteers } = useHangout();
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

  // Sub-abas: Ativos vs Arquivados
  const [activeSubTab, setActiveSubTab] = useState<'active' | 'archived'>('active');

  // Filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [contactFilter, setContactFilter] = useState<'all' | 'pending_contact' | 'contacted' | 'igrupo' | 'outblend'>('all');

  // Modais
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVisitor, setEditingVisitor] = useState<ServiceVisitor | null>(null);
  const [visitorToDelete, setVisitorToDelete] = useState<ServiceVisitor | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Compartilhamento da Ficha (/ficha)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [sharedLink, setSharedLink] = useState<any | null>(null);
  const [loadingLink, setLoadingLink] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [togglingLink, setTogglingLink] = useState(false);

  // Form State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
  const [contactVolunteerName, setContactVolunteerName] = useState('');
  const [notes, setNotes] = useState('');
  const [age, setAge] = useState<string>('');
  const [accompanied, setAccompanied] = useState(false);
  const [serviceId, setServiceId] = useState('');

  // 3 Checkboxes de Acompanhamento
  const [contactedByIntegration, setContactedByIntegration] = useState(false);
  const [participatedIgrupo, setParticipatedIgrupo] = useState(false);
  const [participatedOutblend, setParticipatedOutblend] = useState(false);

  // Abrir Modal para Criar
  const handleOpenCreateModal = () => {
    setEditingVisitor(null);
    setFullName('');
    setPhone('');
    setVisitDate(new Date().toISOString().split('T')[0]);
    setContactVolunteerName(profile?.full_name || '');
    setNotes('');
    setAge('');
    setAccompanied(false);
    setServiceId('');
    setContactedByIntegration(false);
    setParticipatedIgrupo(false);
    setParticipatedOutblend(false);
    setIsModalOpen(true);
  };

  // Abrir Modal para Editar
  const handleOpenEditModal = (visitor: ServiceVisitor) => {
    setEditingVisitor(visitor);
    setFullName(visitor.full_name);
    setPhone(visitor.phone || '');
    setVisitDate(visitor.visit_date || new Date().toISOString().split('T')[0]);
    setContactVolunteerName(visitor.contact_volunteer_name || '');
    setNotes(visitor.notes || '');
    setAge(visitor.age ? String(visitor.age) : '');
    setAccompanied(Boolean(visitor.accompanied));
    setServiceId(visitor.service_id || '');
    setContactedByIntegration(Boolean(visitor.contacted_by_integration));
    setParticipatedIgrupo(Boolean(visitor.participated_igrupo));
    setParticipatedOutblend(Boolean(visitor.participated_outblend));
    setIsModalOpen(true);
  };

  // Submissão do Formulário de Visitante
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      alert('Informe o nome do visitante.');
      return;
    }

    try {
      setIsSaving(true);
      let assignedServiceId = serviceId || undefined;
      if (!assignedServiceId && (isTeamLeader || isVolunteer) && profile?.team) {
        const matchingServ = services.find(s => s.serving_team === profile.team && s.service_date === visitDate);
        if (matchingServ) {
          assignedServiceId = matchingServ.id;
        }
      }

      let finalNotes = notes.trim() || undefined;
      if ((isTeamLeader || isVolunteer) && profile?.team && (!finalNotes || !finalNotes.includes(profile.team))) {
        finalNotes = finalNotes ? `${finalNotes} [${profile.team}]` : `[${profile.team}]`;
      }

      const payload = {
        full_name: fullName.trim(),
        phone: phone.trim() || undefined,
        visit_date: visitDate,
        contact_volunteer_name: contactVolunteerName.trim() || undefined,
        notes: finalNotes,
        age: age ? parseInt(age) : undefined,
        accompanied,
        service_id: assignedServiceId,
        contacted_by_integration: contactedByIntegration,
        participated_igrupo: participatedIgrupo,
        participated_outblend: participatedOutblend,
        is_archived: editingVisitor ? Boolean(editingVisitor.is_archived) : false,
      };

      if (editingVisitor) {
        await updateVisitor(editingVisitor.id, payload);
      } else {
        await addVisitor(payload);
      }

      setIsModalOpen(false);
      setEditingVisitor(null);
    } catch (err) {
      console.error(err);
      alert('Erro ao salvar ficha do visitante.');
    } finally {
      setIsSaving(false);
    }
  };

  // Toggle rápido de checkbox diretamente no card
  const handleToggleFollowup = async (
    visitor: ServiceVisitor, 
    field: 'contacted_by_integration' | 'participated_igrupo' | 'participated_outblend'
  ) => {
    try {
      const updatedVal = !visitor[field];
      await updateVisitor(visitor.id, { [field]: updatedVal });
    } catch (err) {
      console.error('Erro ao atualizar acompanhamento:', err);
    }
  };

  // Arquivar / Restaurar
  const handleToggleArchive = async (visitor: ServiceVisitor) => {
    try {
      const willArchive = !visitor.is_archived;
      await archiveVisitor(visitor.id, willArchive);
    } catch (err) {
      console.error('Erro ao alterar arquivamento:', err);
      alert('Erro ao alterar status de arquivamento.');
    }
  };

  // Excluir Definitivamente
  const handleConfirmDelete = async () => {
    if (!visitorToDelete) return;
    try {
      setIsDeleting(true);
      await deleteVisitor(visitorToDelete.id);
      setVisitorToDelete(null);
    } catch (err) {
      console.error('Erro ao excluir visitante:', err);
      alert('Erro ao excluir visitante.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Modal de Compartilhamento da Ficha (/ficha)
  const handleOpenShareModal = async () => {
    setIsShareModalOpen(true);
    setSharedLink(null);
    setLoadingLink(true);
    setLinkCopied(false);

    try {
      const res = await fetch('/api/shared/link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'visitor_form',
          resourceId: 'global',
          title: 'Ficha de Visitantes Hangout',
          createdBy: profile?.id
        })
      });
      const data = await res.json();
      if (data.link) {
        setSharedLink(data.link);
      }
    } catch (err) {
      console.error('Erro ao gerar link da ficha:', err);
    } finally {
      setLoadingLink(false);
    }
  };

  const handleCopyGeneratedLink = () => {
    if (typeof window === 'undefined') return;
    const url = `${window.location.origin}/ficha`;
    navigator.clipboard.writeText(url);
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2500);
  };

  // Filtragem dos Visitantes
  const { activeVisitors, archivedVisitors, filteredList } = useMemo(() => {
    // Restrição por time para Líder de Time e Voluntário
    const isRestrictedToTeam = (isTeamLeader || isVolunteer) && profile?.team;
    const userTeam = profile?.team;

    let baseVisitors = visitors;

    if (isRestrictedToTeam && userTeam) {
      const teamServiceIds = new Set(
        services.filter((s) => s.serving_team === userTeam).map((s) => s.id)
      );
      const teamServiceDates = new Set(
        services.filter((s) => s.serving_team === userTeam).map((s) => s.service_date)
      );
      const teamVolunteersNames = new Set(
        volunteers
          .filter((v) => v.team === userTeam)
          .map((v) => v.full_name.toLowerCase().trim())
      );

      baseVisitors = visitors.filter((v) => {
        // 1. Vinculado a um culto deste time
        if (v.service_id && teamServiceIds.has(v.service_id)) return true;
        // 2. Data da visita bate com culto deste time
        if (v.visit_date && teamServiceDates.has(v.visit_date)) return true;
        // 3. Cadastrado ou acompanhado por voluntário deste time
        if (v.contact_volunteer_name && teamVolunteersNames.has(v.contact_volunteer_name.toLowerCase().trim())) return true;
        // 4. Cadastrado pelo próprio usuário logado
        if (v.contact_volunteer_name && profile?.full_name && v.contact_volunteer_name.toLowerCase().trim() === profile.full_name.toLowerCase().trim()) return true;
        // 5. Nota contém a menção ao time
        if (v.notes && v.notes.includes(userTeam)) return true;
        return false;
      });
    }

    const active: ServiceVisitor[] = [];
    const archived: ServiceVisitor[] = [];

    baseVisitors.forEach((v) => {
      if (v.is_archived) {
        archived.push(v);
      } else {
        active.push(v);
      }
    });

    const targetList = activeSubTab === 'active' ? active : archived;

    const filtered = targetList.filter((v) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = 
        !q || 
        v.full_name.toLowerCase().includes(q) ||
        (v.phone && v.phone.toLowerCase().includes(q)) ||
        (v.contact_volunteer_name && v.contact_volunteer_name.toLowerCase().includes(q)) ||
        (v.notes && v.notes.toLowerCase().includes(q));

      let matchesFilter = true;
      if (contactFilter === 'pending_contact') {
        matchesFilter = !v.contacted_by_integration;
      } else if (contactFilter === 'contacted') {
        matchesFilter = Boolean(v.contacted_by_integration);
      } else if (contactFilter === 'igrupo') {
        matchesFilter = Boolean(v.participated_igrupo);
      } else if (contactFilter === 'outblend') {
        matchesFilter = Boolean(v.participated_outblend);
      }

      return matchesSearch && matchesFilter;
    });

    return {
      activeVisitors: active,
      archivedVisitors: archived,
      filteredList: filtered
    };
  }, [visitors, activeSubTab, searchTerm, contactFilter, isVolunteer, isTeamLeader, profile, services, volunteers]);

  // Formatar número de WhatsApp para link
  const getWhatsAppLink = (phoneStr?: string) => {
    if (!phoneStr) return null;
    const clean = phoneStr.replace(/\D/g, '');
    if (!clean) return null;
    const withCountry = clean.startsWith('55') ? clean : `55${clean}`;
    return `https://wa.me/${withCountry}`;
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Visitantes</h2>
            <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-800">
              Acolhimento & Integração
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Gestão intencional dos contatos, primeira visita e acompanhamento (IGrupo & Outblend)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleOpenShareModal}
            className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 shadow-xs hover:bg-slate-50 active:scale-95 transition-all"
            title="Compartilhar link da ficha de visitantes pública (/ficha)"
          >
            <Share2 className="h-4 w-4 text-blue-600" />
            <span className="hidden sm:inline">Compartilhar Ficha</span>
            <span className="sm:hidden">Ficha</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700 active:scale-95 transition-all"
          >
            <Plus className="h-4 w-4" />
            <span>Novo Visitante</span>
          </button>
        </div>
      </div>

      {/* Alerta de Escopo do Voluntário e Líder de Time */}
      {(isVolunteer || isTeamLeader) && profile?.team && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 flex items-center gap-3 text-xs text-blue-900">
          <Users className="h-5 w-5 text-blue-600 shrink-0" />
          <div className="flex-1">
            <span className="font-bold">Acesso Vinculado ao {profile.team}: </span>
            <span>
              Você está visualizando e gerenciando as fichas de visitantes do seu time.
            </span>
          </div>
        </div>
      )}

      {/* Sub-abas: Ativos vs Arquivados */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveSubTab('active')}
          className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all ${
            activeSubTab === 'active'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Ativos ({activeVisitors.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('archived')}
          className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-all ${
            activeSubTab === 'archived'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          <Archive className="h-4 w-4" />
          <span>Arquivados ({archivedVisitors.length})</span>
        </button>
      </div>

      {/* Barra de Filtros e Busca */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome, telefone, voluntário ou observações..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={contactFilter}
            onChange={(e) => setContactFilter(e.target.value as any)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
          >
            <option value="all">Todos os Status</option>
            <option value="pending_contact">⚠️ Pendente de Contato</option>
            <option value="contacted">✓ Já Contatado pela Integração</option>
            <option value="igrupo">🏠 Participou de IGrupo</option>
            <option value="outblend">⚡ Participou do Outblend</option>
          </select>
        </div>
      </div>

      {/* Grid de Cards de Visitantes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredList.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-dashed border-slate-300 p-12 text-center text-slate-400 bg-white">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-bold text-slate-700">Nenhum visitante encontrado</p>
            <p className="text-xs text-slate-500">
              {activeSubTab === 'active'
                ? 'Clique em "+ Novo Visitante" ou compartilhe a ficha com os voluntários.'
                : 'Não há fichas de visitantes arquivadas.'}
            </p>
          </div>
        ) : (
          filteredList.map((v) => {
            const waLink = getWhatsAppLink(v.phone);

            return (
              <div
                key={v.id}
                className={`flex flex-col justify-between rounded-3xl border p-5 shadow-xs transition-all hover:shadow-md bg-white ${
                  v.is_archived ? 'border-slate-300 opacity-80' : 'border-slate-200/90'
                }`}
              >
                <div>
                  {/* Cabeçalho do Card */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-black text-slate-900 leading-snug">{v.full_name}</h3>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        {v.age && (
                          <span className="text-[11px] font-semibold text-slate-500">
                            {v.age} anos
                          </span>
                        )}
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          v.accompanied ? 'bg-purple-100 text-purple-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {v.accompanied ? 'Acompanhado' : 'Sozinho'}
                        </span>
                      </div>
                    </div>

                    {/* Ações de Edição / Arquivar / Excluir */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEditModal(v)}
                        title="Editar ficha"
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>

                      <button
                        onClick={() => handleToggleArchive(v)}
                        title={v.is_archived ? 'Restaurar para ativos' : 'Arquivar ficha'}
                        className={`rounded-lg p-1.5 transition-colors ${
                          v.is_archived
                            ? 'text-blue-600 hover:bg-blue-50'
                            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                        }`}
                      >
                        {v.is_archived ? <RotateCcw className="h-4 w-4" /> : <Archive className="h-4 w-4" />}
                      </button>

                      {(isBaseLeader || isTeamLeader) && (
                        <button
                          onClick={() => setVisitorToDelete(v)}
                          title="Excluir ficha"
                          className="rounded-lg p-1.5 text-rose-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Informações de Contato e Data */}
                  <div className="mt-4 space-y-2 text-xs border-t border-slate-100 pt-3">
                    {/* Telefone / WhatsApp */}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Telefone:</span>
                      {v.phone ? (
                        <div className="flex items-center gap-1.5 font-bold text-slate-800">
                          <span>{v.phone}</span>
                          {waLink && (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noreferrer"
                              title="Abrir WhatsApp"
                              className="rounded-md bg-emerald-50 p-1 text-emerald-600 hover:bg-emerald-100 transition-colors"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                            </a>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Não informado</span>
                      )}
                    </div>

                    {/* Data da Primeira Visita */}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Primeira Visita:</span>
                      <span className="font-bold text-slate-800">
                        {new Date(v.visit_date || v.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>

                    {/* Quem recebeu ou acompanhou */}
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Quem acolheu:</span>
                      <span className="font-bold text-blue-700 truncate max-w-[170px]">
                        {v.contact_volunteer_name || 'Equipe Hangout'}
                      </span>
                    </div>

                    {/* Observações */}
                    {v.notes && (
                      <div className="mt-2 rounded-xl bg-slate-50 p-2.5 text-[11px] text-slate-600 border border-slate-100">
                        <span className="font-bold text-slate-800 block mb-0.5">Observações:</span>
                        {v.notes}
                      </div>
                    )}
                  </div>

                  {/* 3 CHECKBOXES DE ACOMPANHAMENTO (INTERATIVOS) */}
                  <div className="mt-4 border-t border-slate-100 pt-3 space-y-2">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">
                      Acompanhamento da Vida
                    </p>

                    {/* 1. Contatado pela Integração */}
                    <button
                      type="button"
                      onClick={() => handleToggleFollowup(v, 'contacted_by_integration')}
                      className={`flex w-full items-center justify-between rounded-xl p-2 text-xs font-bold transition-all ${
                        v.contacted_by_integration
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                      }`}
                    >
                      <span className="text-[11px]">1. Integração entrou em contato?</span>
                      {v.contacted_by_integration ? (
                        <CheckSquare className="h-4 w-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {/* 2. Já participou de um IGrupo */}
                    <button
                      type="button"
                      onClick={() => handleToggleFollowup(v, 'participated_igrupo')}
                      className={`flex w-full items-center justify-between rounded-xl p-2 text-xs font-bold transition-all ${
                        v.participated_igrupo
                          ? 'bg-blue-50 text-blue-800 border border-blue-200'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                      }`}
                    >
                      <span className="text-[11px]">2. Participou de um IGrupo?</span>
                      {v.participated_igrupo ? (
                        <CheckSquare className="h-4 w-4 text-blue-600 shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {/* 3. Já participou do Outblend */}
                    <button
                      type="button"
                      onClick={() => handleToggleFollowup(v, 'participated_outblend')}
                      className={`flex w-full items-center justify-between rounded-xl p-2 text-xs font-bold transition-all ${
                        v.participated_outblend
                          ? 'bg-purple-50 text-purple-800 border border-purple-200'
                          : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                      }`}
                    >
                      <span className="text-[11px]">3. Participou do Outblend?</span>
                      {v.participated_outblend ? (
                        <CheckSquare className="h-4 w-4 text-purple-600 shrink-0" />
                      ) : (
                        <Square className="h-4 w-4 text-slate-400 shrink-0" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Footer do Card com Timestamp */}
                <div className="mt-4 pt-3 border-t border-slate-100 text-[10px] text-slate-400 flex items-center justify-between">
                  <span>Cadastrado em {new Date(v.created_at).toLocaleDateString('pt-BR')}</span>
                  {v.is_archived && (
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md">
                      Arquivado
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================= */}
      {/* MODAL DE CADASTRO / EDIÇÃO DE VISITANTE */}
      {/* ========================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 sm:p-6 backdrop-blur-sm">
          <div className="flex max-h-[94vh] w-full max-w-2xl flex-col rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-100">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:px-8 shrink-0 bg-white">
              <div>
                <h3 className="text-lg font-black text-slate-900 sm:text-xl">
                  {editingVisitor ? 'Editar Ficha do Visitante' : 'Nova Ficha de Visitante'}
                </h3>
                <p className="text-xs text-slate-500">
                  Preencha os dados e o acompanhamento pastoral do visitante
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

            {/* Formulário */}
            <form id="visitor-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-4">
              {/* Nome */}
              <div>
                <label className="text-xs font-bold uppercase text-slate-700">Nome Completo do Visitante *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Gabriela Duarte Silva"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Telefone e Idade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-700">Telefone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="(00) 00000-0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-700">Idade (opcional)</label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    placeholder="Ex: 23"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Data da Primeira Visita e Quem Acolheu */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-700">Data da Primeira Visita *</label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-700">Quem Recebeu ou Acompanhou</label>
                  <input
                    type="text"
                    placeholder="Nome do voluntário que acolheu"
                    value={contactVolunteerName}
                    onChange={(e) => setContactVolunteerName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Veio Sozinho ou Acompanhado */}
              <div>
                <label className="text-xs font-bold uppercase text-slate-700 mb-1.5 block">Como veio ao culto?</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccompanied(false)}
                    className={`rounded-xl py-2 px-3 text-xs font-bold transition-all ${
                      !accompanied
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    🙋‍♂️ Veio Sozinho
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccompanied(true)}
                    className={`rounded-xl py-2 px-3 text-xs font-bold transition-all ${
                      accompanied
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    👥 Acompanhado (Amigos/Família)
                  </button>
                </div>
              </div>

              {/* Checkboxes de Acompanhamento */}
              <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-4 space-y-2.5">
                <p className="text-xs font-bold uppercase text-blue-900">3 Fases de Acompanhamento Pastoral</p>
                
                <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={contactedByIntegration}
                    onChange={(e) => setContactedByIntegration(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>1. A Integração já entrou em contato com o visitante?</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={participatedIgrupo}
                    onChange={(e) => setParticipatedIgrupo(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>2. Já participou de algum encontro de IGrupo?</span>
                </label>

                <label className="flex items-center gap-2.5 text-xs font-bold text-slate-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={participatedOutblend}
                    onChange={(e) => setParticipatedOutblend(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span>3. Já participou do Outblend?</span>
                </label>
              </div>

              {/* Observações */}
              <div>
                <label className="text-xs font-bold uppercase text-slate-700">Observações Gerais</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Informações relevantes sobre pedidos de oração, conexões ou interesses..."
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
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
                form="visitor-form"
                disabled={isSaving}
                className="rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-95"
              >
                {isSaving ? 'Salvando...' : editingVisitor ? 'Salvar Alterações' : 'Cadastrar Visitante'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL DE CONFIRMAÇÃO DE EXCLUSÃO */}
      {/* ========================================================= */}
      {visitorToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-black text-slate-900">Excluir Visitante</h3>
            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
              Tem certeza que deseja excluir o registro de <strong>{visitorToDelete.full_name}</strong>?
              Esta ação removerá a ficha e o histórico de acompanhamento do visitante.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setVisitorToDelete(null)}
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
      {/* MODAL DE COMPARTILHAMENTO DA FICHA (/ficha) */}
      {/* ========================================================= */}
      {isShareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                  <Share2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">Ficha Pública de Visitantes</h3>
                  <p className="text-xs text-slate-500">Link rápido para voluntários em recepção</p>
                </div>
              </div>
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Conteúdo */}
            <div className="p-6 space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">
                  Link Direto da Ficha (/ficha)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={typeof window !== 'undefined' ? `${window.location.origin}/ficha` : ''}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs font-mono font-medium text-slate-700 select-all focus:outline-none"
                  />
                  <button
                    onClick={handleCopyGeneratedLink}
                    className={`flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 shadow-xs ${
                      linkCopied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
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
                    const url = `${window.location.origin}/ficha`;
                    window.open(url, '_blank');
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 text-slate-500" />
                  <span>Abrir Ficha</span>
                </button>

                <button
                  onClick={() => {
                    const url = `${window.location.origin}/ficha`;
                    const text = encodeURIComponent(`Ficha Oficial de Visitantes Hangout:\n${url}`);
                    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  <span>Compartilhar WhatsApp</span>
                </button>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5 text-xs text-blue-900 leading-relaxed">
                <p className="font-bold flex items-center gap-1.5 text-blue-950 mb-1">
                  <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                  Acesso Rápido para a Equipe
                </p>
                <p className="text-slate-600 text-[11px]">
                  Os voluntários da recepção podem acessar este link direto em seus celulares para cadastrar visitantes em tempo real durante os cultos.
                </p>
              </div>
            </div>

            <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-4 flex justify-end">
              <button
                onClick={() => setIsShareModalOpen(false)}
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
