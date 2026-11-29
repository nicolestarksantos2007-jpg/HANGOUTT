'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useHangout } from '@/context/HangoutContext';
import { UserProfile, UserRole, UserStatus, OFFICIAL_BASE_LEADERS } from '@/types/hangout';
import { 
  ShieldCheck, 
  Clock, 
  Users, 
  Sparkles, 
  Check, 
  X, 
  Search, 
  Filter, 
  RefreshCw, 
  AlertCircle,
  Layers,
  Building2,
  Crown,
  Trash2,
  AlertTriangle,
  Loader2,
  UserCheck,
  Edit2
} from 'lucide-react';

const TEAMS = ['Time 1', 'Time 2', 'Time 3', 'Time 4'];

export const UserAdminView: React.FC = () => {
  const { getAllProfiles, profile } = useAuth();
  const { ministries, volunteers, refreshData: refreshHangout } = useHangout();

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [userToDelete, setUserToDelete] = useState<UserProfile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Filters
  const [activeSection, setActiveSection] = useState<'pending' | 'users' | 'teams' | 'ministries'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [feedback, setFeedback] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const loadProfiles = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllProfiles();
      setProfiles(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [getAllProfiles]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  const handleUpdateStatus = async (userProfileId: string, status: UserStatus, name: string) => {
    try {
      setProcessingId(userProfileId);
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: userProfileId,
          currentUserId: profile?.id,
          updates: { status }
        })
      });

      if (res.ok) {
        setFeedback({
          message: status === 'approved' 
            ? `Acesso aprovado com sucesso para ${name}! O acesso permanecerá ativo.` 
            : `Solicitação de acesso recusada para ${name}.`,
          type: 'success'
        });
        await loadProfiles();
        await refreshHangout();
      } else {
        const data = await res.json();
        setFeedback({ message: data.error || 'Falha ao atualizar status.', type: 'error' });
      }
    } catch (err) {
      setFeedback({ message: 'Erro ao processar solicitação.', type: 'error' });
    } finally {
      setProcessingId(null);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const handleUpdateUserTeamOrRole = async (userProfileId: string, updates: Partial<UserProfile>) => {
    try {
      setUpdatingId(userProfileId);
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: userProfileId,
          currentUserId: profile?.id,
          updates
        })
      });

      if (res.ok) {
        setFeedback({ message: 'Dados do membro atualizados com sucesso.', type: 'success' });
        await loadProfiles();
        await refreshHangout();
      } else {
        const data = await res.json();
        setFeedback({ message: data.error || 'Erro ao atualizar membro.', type: 'error' });
      }
    } catch (err) {
      setFeedback({ message: 'Erro ao conectar com o servidor.', type: 'error' });
    } finally {
      setUpdatingId(null);
      setTimeout(() => setFeedback(null), 3000);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete || !profile?.id) return;
    try {
      setIsDeleting(true);
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: userToDelete.id,
          currentUserId: profile.id
        })
      });

      const data = await res.json();

      if (res.ok) {
        setFeedback({ 
          message: data.message || `Membro ${userToDelete.full_name} removido com sucesso.`, 
          type: 'success' 
        });
        setUserToDelete(null);
        await loadProfiles();
        await refreshHangout();
      } else {
        setFeedback({ message: data.error || 'Erro ao excluir usuário.', type: 'error' });
      }
    } catch (err) {
      setFeedback({ message: 'Erro de conexão ao excluir.', type: 'error' });
    } finally {
      setIsDeleting(false);
      setTimeout(() => setFeedback(null), 4000);
    }
  };

  const pendingProfiles = profiles.filter(p => p.status === 'pending');
  const approvedProfiles = profiles.filter(p => p.status === 'approved' || !p.status);

  const filteredUsers = approvedProfiles.filter(p => {
    const matchesSearch = 
      p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.email && p.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = roleFilter === 'all' || p.role === roleFilter;
    const matchesTeam = teamFilter === 'all' || p.team === teamFilter;

    return matchesSearch && matchesRole && matchesTeam;
  });

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Cabeçalho */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Painel de Liderança Base</h2>
            <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-bold text-purple-800 border border-purple-200">
              Acesso Exclusivo Líder Base
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Aprovação de acessos, gerenciamento dos 4 times, ministérios e controle geral do sistema.
          </p>
        </div>

        <button
          onClick={loadProfiles}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors shadow-xs active:scale-95"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-slate-500 ${loading ? 'animate-spin' : ''}`} />
          <span>Atualizar Dados</span>
        </button>
      </div>

      {/* Alerta de Feedback */}
      {feedback && (
        <div className={`flex items-center gap-2 rounded-2xl p-4 text-xs font-bold animate-in fade-in duration-200 ${
          feedback.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          {feedback.type === 'success' ? <UserCheck className="h-4 w-4 text-emerald-600" /> : <AlertCircle className="h-4 w-4 text-rose-600" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Sub-Abas do Painel Administrativo */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto">
        <button
          onClick={() => setActiveSection('pending')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
            activeSection === 'pending'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>Aprovações Pendentes</span>
          {pendingProfiles.length > 0 && (
            <span className={`ml-1 rounded-full px-2 py-0.5 text-[10px] font-black ${
              activeSection === 'pending' ? 'bg-white text-blue-700' : 'bg-amber-500 text-white'
            }`}>
              {pendingProfiles.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveSection('users')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
            activeSection === 'users'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4 w-4" />
          <span>Todos os Membros ({approvedProfiles.length})</span>
        </button>

        <button
          onClick={() => setActiveSection('teams')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
            activeSection === 'teams'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Layers className="h-4 w-4" />
          <span>Gestão dos 4 Times</span>
        </button>

        <button
          onClick={() => setActiveSection('ministries')}
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all shrink-0 ${
            activeSection === 'ministries'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Building2 className="h-4 w-4" />
          <span>Gestão dos Ministérios ({ministries.length})</span>
        </button>
      </div>

      {/* SEÇÃO 1: APROVAÇÕES PENDENTES */}
      {activeSection === 'pending' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-500" />
              <span>Solicitações de Acesso Pendentes</span>
            </h3>
            <span className="text-xs text-slate-500">
              Aprovação única: uma vez autorizado, o acesso fica permanente.
            </span>
          </div>

          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
              <p className="mt-2 text-xs font-bold">Verificando solicitações...</p>
            </div>
          ) : pendingProfiles.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
                <Check className="h-7 w-7" />
              </div>
              <h4 className="mt-3 font-bold text-slate-900 text-base">Nenhuma solicitação pendente</h4>
              <p className="mt-1 text-xs text-slate-500">
                Todos os cadastros de voluntários, líderes de time e líderes de ministério foram analisados.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pendingProfiles.map((p) => {
                const isProcessing = processingId === p.id;
                const roleBadge = 
                  p.role === 'lider_ministerio'
                    ? { label: 'Líder de Ministério', color: 'bg-purple-100 text-purple-800 border-purple-200' }
                    : p.role === 'lider_time'
                    ? { label: 'Líder de Time', color: 'bg-amber-100 text-amber-800 border-amber-200' }
                    : p.role === 'lider_base'
                    ? { label: 'Líder Base', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' }
                    : { label: 'Voluntário', color: 'bg-blue-100 text-blue-800 border-blue-200' };

                return (
                  <div key={p.id} className="rounded-3xl border border-amber-200 bg-amber-50/30 p-5 shadow-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${roleBadge.color}`}>
                            {roleBadge.label}
                          </span>
                          <h4 className="font-bold text-slate-900 text-base mt-1.5">{p.full_name}</h4>
                        </div>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700 font-bold text-xs">
                          {p.full_name.substring(0, 2).toUpperCase()}
                        </div>
                      </div>

                      <div className="mt-3 space-y-1.5 text-xs text-slate-600 bg-white p-3 rounded-2xl border border-amber-100">
                        {p.role === 'lider_ministerio' && (
                          <p className="font-bold text-purple-700">
                            Ministério que lidera: <span className="underline">{p.ministry || 'Não especificado'}</span>
                          </p>
                        )}
                        {(p.role === 'lider_time' || p.role === 'volunteer') && (
                          <p className="font-bold text-slate-800">
                            Time solicitado: <span className="text-blue-700">{p.team || 'Time 1'}</span>
                          </p>
                        )}
                        <p className="text-[11px] text-slate-400">
                          Data da solicitação: {new Date(p.created_at).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-amber-200/60 flex items-center gap-2">
                      <button
                        onClick={() => handleUpdateStatus(p.id, 'approved', p.full_name)}
                        disabled={isProcessing}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 shadow-sm transition-all active:scale-95 disabled:opacity-50"
                      >
                        {isProcessing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                        <span>Aprovar Acesso</span>
                      </button>

                      <button
                        onClick={() => handleUpdateStatus(p.id, 'rejected', p.full_name)}
                        disabled={isProcessing}
                        className="flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors disabled:opacity-50"
                        title="Recusar cadastro"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Recusar</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SEÇÃO 2: TODOS OS MEMBROS */}
      {activeSection === 'users' && (
        <div className="space-y-4">
          {/* Barra de Filtros */}
          <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between shadow-xs">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar por nome..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-4 text-xs font-medium text-slate-800 placeholder-slate-400 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">Todos os Papéis</option>
                <option value="lider_base">Líder Base</option>
                <option value="lider_time">Líder de Time</option>
                <option value="lider_ministerio">Líder de Ministério</option>
                <option value="volunteer">Voluntário</option>
              </select>

              <select
                value={teamFilter}
                onChange={(e) => setTeamFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 focus:border-blue-500 focus:outline-none"
              >
                <option value="all">Todos os Times</option>
                {TEAMS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Tabela de Membros */}
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5">Nome do Membro</th>
                    <th className="px-5 py-3.5">Papel no Sistema</th>
                    <th className="px-5 py-3.5">Time / Ministério</th>
                    <th className="px-5 py-3.5">Status de Acesso</th>
                    <th className="px-5 py-3.5 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        Nenhum membro encontrado com os filtros aplicados.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isSelf = u.id === profile?.id;
                      const roleBadge = 
                        u.role === 'lider_base'
                          ? { label: 'Líder Base', color: 'bg-purple-100 text-purple-800' }
                          : u.role === 'lider_time'
                          ? { label: 'Líder de Time', color: 'bg-amber-100 text-amber-800' }
                          : u.role === 'lider_ministerio'
                          ? { label: 'Líder de Ministério', color: 'bg-purple-50 text-purple-700' }
                          : { label: 'Voluntário', color: 'bg-blue-100 text-blue-800' };

                      return (
                        <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-slate-900">
                            <div className="flex items-center gap-2">
                              <span>{u.full_name}</span>
                              {isSelf && (
                                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-700 border border-blue-200">
                                  Você
                                </span>
                              )}
                            </div>
                          </td>

                          <td className="px-5 py-3.5">
                            <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold ${roleBadge.color}`}>
                              {roleBadge.label}
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-slate-600 font-medium">
                            {u.role === 'lider_ministerio' ? (
                              <span className="font-bold text-purple-700">{u.ministry || 'Ministério'}</span>
                            ) : (
                              <select
                                value={u.team || 'Time 1'}
                                onChange={(e) => handleUpdateUserTeamOrRole(u.id, { team: e.target.value })}
                                disabled={isSelf || updatingId === u.id}
                                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-800 focus:border-blue-500 focus:outline-none"
                              >
                                {TEAMS.map((t) => (
                                  <option key={t} value={t}>{t}</option>
                                ))}
                              </select>
                            )}
                          </td>

                          <td className="px-5 py-3.5">
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                              Aprovado / Ativo
                            </span>
                          </td>

                          <td className="px-5 py-3.5 text-right">
                            {!isSelf && (
                              <button
                                onClick={() => setUserToDelete(u)}
                                className="rounded-xl p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                                title="Remover usuário"
                              >
                                <Trash2 className="h-4 w-4" />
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

      {/* SEÇÃO 3: GESTÃO DOS 4 TIMES */}
      {activeSection === 'teams' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Layers className="h-4 w-4 text-blue-600" />
              <span>Estrutura dos 4 Times do Hangout</span>
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAMS.map((teamName) => {
              const teamVolunteers = volunteers.filter(v => v.team === teamName);
              const teamLeaders = approvedProfiles.filter(p => p.role === 'lider_time' && p.team === teamName);

              return (
                <div key={teamName} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <h4 className="font-black text-slate-900 text-base">{teamName}</h4>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-black text-blue-700">
                      {teamVolunteers.length} membros
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Liderança do Time</span>
                      {teamLeaders.length === 0 ? (
                        <p className="text-slate-400 italic text-[11px] mt-0.5">Nenhum líder atribuído</p>
                      ) : (
                        <div className="mt-1 space-y-1">
                          {teamLeaders.map(l => (
                            <p key={l.id} className="font-bold text-slate-800 flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
                              {l.full_name}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Voluntários</span>
                      <p className="text-slate-600 font-semibold text-xs mt-0.5">
                        {teamVolunteers.length} voluntários cadastrados
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SEÇÃO 4: GESTÃO DOS MINISTÉRIOS */}
      {activeSection === 'ministries' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Building2 className="h-4 w-4 text-purple-600" />
              <span>10 Ministérios Oficiais do Hangout</span>
            </h3>
            <span className="text-xs text-slate-500">
              Líderes de ministério têm acesso exclusivo para gerenciar seus voluntários.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ministries.map((min) => {
              const ministryVols = volunteers.filter(v => v.ministry === min.name || v.ministries?.includes(min.name));
              const ministryLeaders = approvedProfiles.filter(p => p.role === 'lider_ministerio' && p.ministry === min.name);

              return (
                <div key={min.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: min.color_hex || '#2563EB' }} />
                      <h4 className="font-black text-slate-900 text-base">{min.name}</h4>
                    </div>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-black text-slate-700">
                      {ministryVols.length} voluntários
                    </span>
                  </div>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">{min.description}</p>

                  <div className="mt-4 border-t border-slate-100 pt-3 space-y-1.5 text-xs">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Liderança do Ministério</span>
                    {ministryLeaders.length === 0 ? (
                      <p className="text-slate-400 italic text-[11px]">Nenhum líder registrado</p>
                    ) : (
                      <div className="space-y-1">
                        {ministryLeaders.map(l => (
                          <p key={l.id} className="font-bold text-purple-700 flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-purple-500"></span>
                            {l.full_name}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Exclusão */}
      {userToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 mb-4">
              <AlertTriangle className="h-6 w-6" />
            </div>

            <h3 className="font-black text-slate-900 text-lg">Confirmar Remoção de Membro</h3>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Tem certeza que deseja remover <strong>{userToDelete.full_name}</strong> do sistema? O acesso será revogado e os vínculos de voluntário serão removidos.
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setUserToDelete(null)}
                disabled={isDeleting}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={isDeleting}
                className="flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-xs font-bold text-white shadow-md shadow-rose-600/30 hover:bg-rose-700 disabled:opacity-50"
              >
                {isDeleting && <Loader2 className="h-3 w-3 animate-spin" />}
                <span>Excluir Membro</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
