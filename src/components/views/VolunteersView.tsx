'use client';

import React, { useState, useMemo } from 'react';
import { useHangout } from '@/context/HangoutContext';
import { useAuth } from '@/context/AuthContext';
import { Volunteer } from '@/types/hangout';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Layers, 
  Building2, 
  Phone, 
  Trash2, 
  Edit2, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  Loader2,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

const TEAMS = ['Time 1', 'Time 2', 'Time 3', 'Time 4'];

export const VolunteersView: React.FC = () => {
  const { volunteers, ministries, addVolunteer, updateVolunteer, deleteVolunteer, refreshData } = useHangout();
  const { profile } = useAuth();

  const isBaseLeader = profile?.role === 'lider_base';
  const isTeamLeader = profile?.role === 'lider_time';
  const isMinistryLeader = profile?.role === 'lider_ministerio';

  const userMinistry = profile?.ministry || 'Hangout';
  const userTeam = profile?.team || 'Time 1';

  // Sub-abas de visualização
  const [viewMode, setViewMode] = useState<'all' | 'by_team' | 'by_ministry' | 'ministries_overview'>('all');
  
  // Filtros ativos
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('all');
  const [selectedMinistryFilter, setSelectedMinistryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal de Criação / Edição (Time é opcional: sem time para apenas ministério)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVolunteer, setEditingVolunteer] = useState<Volunteer | null>(null);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [team, setTeam] = useState<string>('');
  const [ministry, setMinistry] = useState<string>('Hangout');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal de Confirmação de Exclusão
  const [volunteerToDelete, setVolunteerToDelete] = useState<Volunteer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Abrir Modal de Criação (Apenas Nome e Ministério obrigatórios, Time opcional)
  const handleOpenCreateModal = () => {
    setEditingVolunteer(null);
    setFullName('');
    setPhone('');
    setTeam(isTeamLeader && userTeam ? userTeam : '');
    setMinistry('Hangout');
    setIsModalOpen(true);
  };

  // Abrir Modal de Edição
  const handleOpenEditModal = (v: Volunteer) => {
    setEditingVolunteer(v);
    setFullName(v.full_name);
    setPhone(v.phone || '');
    setTeam(v.team || '');
    setMinistry(v.ministry || v.ministries?.[0] || 'Hangout');
    setIsModalOpen(true);
  };

  // Salvar Voluntário (Criar ou Atualizar)
  const handleSubmitVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      alert('Por favor, informe o nome completo do voluntário.');
      return;
    }

    try {
      setIsSubmitting(true);
      const cleanTeam = team && team.trim() !== '' && team !== 'Sem time' ? team.trim() : undefined;

      if (editingVolunteer) {
        await updateVolunteer(editingVolunteer.id, {
          full_name: fullName.trim(),
          phone: phone.trim() || undefined,
          team: cleanTeam,
          ministry,
          ministries: [ministry]
        });
        setFeedback({ message: `Voluntário ${fullName} atualizado com sucesso!`, type: 'success' });
      } else {
        await addVolunteer({
          full_name: fullName.trim(),
          phone: phone.trim() || undefined,
          team: cleanTeam,
          ministry,
          status: 'active'
        });
        setFeedback({ message: `Voluntário ${fullName} cadastrado com sucesso!`, type: 'success' });
      }

      setIsModalOpen(false);
      await refreshData();
    } catch (err: any) {
      console.error(err);
      setFeedback({ message: err.message || 'Erro ao salvar voluntário.', type: 'error' });
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  // Excluir Voluntário
  const handleDeleteVolunteer = async () => {
    if (!volunteerToDelete) return;
    try {
      setIsDeleting(true);
      await deleteVolunteer(volunteerToDelete.id);
      setFeedback({ message: `Voluntário ${volunteerToDelete.full_name} removido com sucesso.`, type: 'success' });
      setVolunteerToDelete(null);
      await refreshData();
    } catch (err: any) {
      setFeedback({ message: err.message || 'Erro ao excluir voluntário.', type: 'error' });
    } finally {
      setIsDeleting(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  // Filtragem dos Voluntários
  const filteredVolunteers = useMemo(() => {
    return volunteers.filter(v => {
      // 1. Busca
      const matchesSearch = 
        v.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.phone && v.phone.includes(searchTerm));

      // 2. Filtro por Time
      let matchesTeam = true;
      if (selectedTeamFilter === 'none') {
        matchesTeam = !v.team || v.team === 'Sem time';
      } else if (selectedTeamFilter !== 'all') {
        matchesTeam = v.team === selectedTeamFilter;
      }

      // 3. Filtro por Ministério
      const matchesMinistry = 
        selectedMinistryFilter === 'all' || 
        v.ministry === selectedMinistryFilter || 
        v.ministries?.includes(selectedMinistryFilter);

      return matchesSearch && matchesTeam && matchesMinistry;
    });
  }, [volunteers, searchTerm, selectedTeamFilter, selectedMinistryFilter]);

  // Se não for Líder Base nem Líder de Time, exibe tela de acesso restrito
  if (!isBaseLeader && !isTeamLeader) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center rounded-3xl bg-white border border-slate-200">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 mb-4">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-black text-slate-900">Acesso Restrito à Liderança</h3>
        <p className="text-xs text-slate-500 mt-1.5 max-w-md">
          A gestão e o cadastro de voluntários são de acesso exclusivo para Líderes Base e Líderes de Time.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Gestão de Voluntários & Ministérios</h2>
            {isMinistryLeader ? (
              <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800 border border-purple-200">
                Líder do Ministério: {userMinistry}
              </span>
            ) : isTeamLeader ? (
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
                Líder: {userTeam}
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                Base Geral
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Base completa de voluntários, organização por times e coordenação dos 10 ministérios
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-600/30 hover:bg-blue-700 active:scale-95 transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>Cadastrar Voluntário</span>
        </button>
      </div>

      {/* Alerta de Feedback */}
      {feedback && (
        <div className={`flex items-center gap-2 rounded-2xl p-4 text-xs font-bold animate-in fade-in duration-200 ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {feedback.type === 'success' ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 text-rose-600" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Navegação de Sub-Abas na Gestão de Voluntários */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => { setViewMode('all'); setSelectedTeamFilter('all'); setSelectedMinistryFilter('all'); }}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
            viewMode === 'all'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Base Completa ({volunteers.length})</span>
        </button>

        {!isMinistryLeader && (
          <button
            onClick={() => setViewMode('by_team')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
              viewMode === 'by_team'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>Por Time</span>
          </button>
        )}

        <button
          onClick={() => setViewMode('by_ministry')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
            viewMode === 'by_ministry'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Por Ministério</span>
        </button>

        {!isMinistryLeader && !isTeamLeader && (
          <button
            onClick={() => setViewMode('ministries_overview')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
              viewMode === 'ministries_overview'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Gestão dos 10 Ministérios</span>
          </button>
        )}
      </div>

      {/* Filtros Contextuais */}
      {viewMode === 'by_team' && !isMinistryLeader && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedTeamFilter('all')}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
              selectedTeamFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            Todos os Times
          </button>
          {TEAMS.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTeamFilter(t)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all shrink-0 ${
                selectedTeamFilter === t ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {t} ({volunteers.filter(v => v.team === t).length})
            </button>
          ))}
          <button
            onClick={() => setSelectedTeamFilter('none')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-all shrink-0 ${
              selectedTeamFilter === 'none' ? 'bg-blue-600 text-white shadow-sm' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            Apenas Ministério ({volunteers.filter(v => !v.team || v.team === 'Sem time').length})
          </button>
        </div>
      )}

      {viewMode === 'by_ministry' && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {!isMinistryLeader && (
            <button
              onClick={() => setSelectedMinistryFilter('all')}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 ${
                selectedMinistryFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos os Ministérios
            </button>
          )}
          {ministries.map((m) => {
            if (isMinistryLeader && m.name !== userMinistry) return null;
            const count = volunteers.filter(v => v.ministry === m.name || v.ministries?.includes(m.name)).length;

            return (
              <button
                key={m.id}
                onClick={() => setSelectedMinistryFilter(m.name)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 ${
                  selectedMinistryFilter === m.name 
                    ? 'bg-blue-600 text-white shadow-sm' 
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color_hex || '#2563EB' }} />
                <span>{m.name}</span>
                <span className="text-[10px] opacity-80">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* SEÇÃO PRINCIPAL: LISTA / TABELA DE VOLUNTÁRIOS */}
      {viewMode !== 'ministries_overview' && (
        <div className="space-y-4">
          {/* Barra de Busca e Filtro de Linha */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between shadow-xs">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nome do voluntário ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="text-xs font-bold text-slate-500">
              Total listado: <strong className="text-slate-800">{filteredVolunteers.length}</strong>
            </div>
          </div>

          {/* Tabela de Voluntários */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Nome Completo</th>
                    <th className="px-5 py-3.5">Telefone</th>
                    <th className="px-5 py-3.5">Time</th>
                    <th className="px-5 py-3.5">Ministério</th>
                    <th className="px-5 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredVolunteers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-12 text-center text-slate-400">
                        <Users className="mx-auto h-8 w-8 text-slate-300" />
                        <p className="mt-2 text-xs font-bold text-slate-700">Nenhum voluntário encontrado</p>
                        <p className="text-[11px] text-slate-500">Clique em "Cadastrar Voluntário" para adicionar um novo membro.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredVolunteers.map((v) => {
                      const volMinistry = v.ministry || v.ministries?.[0] || 'Hangout';
                      const minColor = ministries.find(m => m.name === volMinistry)?.color_hex || '#2563EB';

                      return (
                        <tr key={v.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-slate-900">
                            {v.full_name}
                          </td>

                          <td className="px-5 py-3.5 text-slate-600 font-medium">
                            {v.phone ? (
                              <a 
                                href={`https://wa.me/${v.phone.replace(/\D/g, '')}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 hover:text-blue-600"
                              >
                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                <span>{v.phone}</span>
                              </a>
                            ) : (
                              <span className="text-slate-400 italic">Não informado</span>
                            )}
                          </td>

                          <td className="px-5 py-3.5 font-bold">
                            {v.team && v.team !== 'Sem time' ? (
                              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] text-blue-700 border border-blue-200">
                                {v.team}
                              </span>
                            ) : (
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 border border-slate-200">
                                🎯 Apenas Ministério
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-3.5">
                            <span 
                              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-2xs"
                              style={{ backgroundColor: minColor }}
                            >
                              {volMinistry}
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-right space-x-1">
                            <button
                              onClick={() => handleOpenEditModal(v)}
                              className="rounded-xl p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                              title="Editar voluntário"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                            {isBaseLeader && (
                              <button
                                onClick={() => setVolunteerToDelete(v)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                title="Excluir voluntário"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* VISÃO GERAL DOS 10 MINISTÉRIOS */}
      {viewMode === 'ministries_overview' && !isMinistryLeader && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-600" />
              <span>Painel dos 10 Ministérios Oficiais</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ministries.map((min) => {
              const count = volunteers.filter(v => v.ministry === min.name || v.ministries?.includes(min.name)).length;
              return (
                <div key={min.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: min.color_hex || '#2563EB' }} />
                        <h4 className="font-black text-slate-900 text-base">{min.name}</h4>
                      </div>
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-black text-slate-700">
                        {count} voluntários
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                      {min.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <button
                      onClick={() => {
                        setViewMode('by_ministry');
                        setSelectedMinistryFilter(min.name);
                      }}
                      className="font-bold text-blue-600 hover:underline"
                    >
                      Ver voluntários do ministério →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal de Criação / Edição de Voluntário */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-3xl bg-white shadow-2xl border border-slate-100 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-600/20">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-base">
                    {editingVolunteer ? 'Editar Voluntário' : 'Novo Voluntário'}
                  </h3>
                  <p className="text-xs text-slate-500">Cadastre e vincule ao time e ministério correspondente</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitVolunteer} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo do voluntário"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                  Telefone / WhatsApp
                </label>
                <input
                  type="tel"
                  placeholder="(00) 00000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-900 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Ministério (Obrigatório) */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                  Ministério ao qual pertence *
                </label>
                <select
                  value={ministry}
                  onChange={(e) => setMinistry(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  {ministries.map((m) => (
                    <option key={m.id} value={m.name}>{m.name}</option>
                  ))}
                </select>
              </div>

              {/* Time (Opcional) */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 block mb-1">
                  Time (Opcional - selecione caso faça parte de um time)
                </label>
                <select
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
                >
                  <option value="">Sem time (Apenas Ministério)</option>
                  {TEAMS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  Deixe "Sem time" para voluntários vinculados somente ao ministério (ex: Gestão).
                </p>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-blue-600/30 hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSubmitting ? 'Salvando...' : editingVolunteer ? 'Atualizar Voluntário' : 'Salvar Voluntário'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {volunteerToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="font-black text-slate-900 text-lg">Excluir Voluntário</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Tem certeza que deseja remover <strong>{volunteerToDelete.full_name}</strong> ({volunteerToDelete.team} • {volunteerToDelete.ministry})? Essa ação não pode ser desfeita.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setVolunteerToDelete(null)}
                disabled={isDeleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteVolunteer}
                disabled={isDeleting}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>Excluir Voluntário</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
