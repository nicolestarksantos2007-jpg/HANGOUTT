'use client';

import React, { useState } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { HangoutProvider, useHangout } from '@/context/HangoutContext';
import { ServicesView } from '@/components/views/ServicesView';
import { SchedulesView } from '@/components/views/SchedulesView';
import { VisitorsView } from '@/components/views/VisitorsView';
import { IntegrationView } from '@/components/views/IntegrationView';
import { 
  Flame, 
  Calendar, 
  CalendarDays,
  ClipboardList, 
  Building2, 
  LogOut, 
  User, 
  Lock, 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  Users,
  Sparkles,
  Clock
} from 'lucide-react';

const TEAMS = ['Time 1', 'Time 2', 'Time 3', 'Time 4'];

function VolunteerAuthForm() {
  const { signIn, signUpUser } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [team, setTeam] = useState('Time 1');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const res = await signIn(fullName, password);
        if (res.error) {
          setErrorMsg(res.error);
        }
      } else {
        const res = await signUpUser(fullName, password, 'volunteer', team);
        if (res.error) {
          setErrorMsg(res.error);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro de autenticação.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#071324] p-4 text-white selection:bg-blue-600 selection:text-white">
      <div className="w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-6">
          <img
            src="/hangout-logo.jpg"
            alt="Hangout Logo"
            className="h-16 w-16 rounded-2xl object-cover border border-white/20 shadow-xl shadow-blue-500/20 mb-3 mx-auto"
          />
          <span className="inline-block rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-300 border border-blue-500/30">
            Acesso Exclusivo
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
            Portal do Voluntário
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Outside & Ivales • Ministério Hangout
          </p>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          {/* Alternador Entrar / Cadastro */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/40 p-1 mb-5 border border-white/10">
            <button
              type="button"
              onClick={() => { setMode('signin'); setErrorMsg(null); }}
              className={`rounded-xl py-2 text-xs font-bold transition-all ${
                mode === 'signin' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setErrorMsg(null); }}
              className={`rounded-xl py-2 text-xs font-bold transition-all ${
                mode === 'signup' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Novo Voluntário
            </button>
          </div>

          {errorMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Nome Completo */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-blue-400" />
                <span>Nome Completo</span>
              </label>
              <input
                type="text"
                required
                placeholder="Seu nome completo"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Senha */}
            <div>
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-blue-400" />
                <span>Senha</span>
              </label>
              <input
                type="password"
                required
                placeholder="Sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Time (no cadastro) */}
            {mode === 'signup' && (
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <Layers className="h-3.5 w-3.5 text-blue-400" />
                  <span>Escolha o seu Time</span>
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {TEAMS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTeam(t)}
                      className={`rounded-xl py-2 px-1 text-xs font-bold transition-all ${
                        team === t
                          ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-500'
                          : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-600/40 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Conectando...</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signin' ? 'Acessar Área do Voluntário' : 'Criar Cadastro de Voluntário'}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-center text-[11px] text-slate-400">
            Acesso exclusivo para voluntários: Cultos, Ficha de Visitantes e Ministérios.
          </div>
        </div>
      </div>
    </div>
  );
}

function VolunteerPortalContent() {
  const { session, user, profile, isLoading, isPendingApproval, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<'services' | 'schedules' | 'visitors' | 'integration'>('services');

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#071324] text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-700 to-blue-500 shadow-xl shadow-blue-600/40">
          <Flame className="h-8 w-8 text-white animate-pulse" />
        </div>
        <p className="mt-4 text-xs font-bold text-blue-300">Carregando Portal do Voluntário...</p>
      </div>
    );
  }

  if (!session || !user) {
    return <VolunteerAuthForm />;
  }

  if (isPendingApproval) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071324] p-4 sm:p-6 text-white selection:bg-blue-600 selection:text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-xl shadow-2xl text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-lg shadow-amber-500/20">
            <Clock className="h-8 w-8 animate-pulse" />
          </div>
          <span className="mt-4 inline-block rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/30">
            Aguardando Aprovação
          </span>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-white">
            Cadastro em Análise
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Olá, <strong className="text-white font-bold">{profile?.full_name || 'Voluntário'}</strong>. O seu cadastro como <strong className="text-amber-300">Voluntário ({profile?.team || 'Time'})</strong> foi enviado e está aguardando a aprovação do Líder Base.
          </p>
          <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-3 text-center text-[11px] text-slate-400">
            A aprovação é feita no Painel de Liderança pelo Líder Base. Assim que liberado, seu acesso ficará ativo.
          </div>
          <div className="mt-5 space-y-2">
            <button
              onClick={() => window.location.reload()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all"
            >
              <span>Verificar Aprovação Agora</span>
            </button>
            <button
              onClick={() => signOut()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-transparent py-2.5 text-xs font-bold text-slate-400 hover:text-white"
            >
              <span>Sair / Trocar de Conta</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Header do Voluntário */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 py-3 sm:px-6 shadow-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/hangout-logo.jpg"
              alt="Hangout Logo"
              className="h-10 w-10 rounded-2xl object-cover border border-slate-200 shadow-sm"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-sm text-slate-900">HANGOUT</span>
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800">
                  Voluntário
                </span>
                {profile?.team && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                    {profile.team}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500">
                Olá, <strong className="text-slate-700">{profile?.full_name || 'Voluntário'}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => signOut()}
              title="Sair da conta"
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>

        {/* Abas Exclusivas do Voluntário */}
        <div className="mx-auto max-w-7xl mt-3 flex items-center gap-2 border-t border-slate-100 pt-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('services')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shrink-0 ${
              activeTab === 'services'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calendar className="h-4 w-4" />
            <span>Dados de Cultos</span>
          </button>

          <button
            onClick={() => setActiveTab('schedules')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shrink-0 ${
              activeTab === 'schedules'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <CalendarDays className="h-4 w-4" />
            <span>Minhas Escalas</span>
          </button>

          <button
            onClick={() => setActiveTab('visitors')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shrink-0 ${
              activeTab === 'visitors'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ClipboardList className="h-4 w-4" />
            <span>Ficha do Visitante</span>
          </button>

          <button
            onClick={() => setActiveTab('integration')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-all shrink-0 ${
              activeTab === 'integration'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            <span>Integração</span>
          </button>
        </div>
      </header>

      {/* Área de Conteúdo */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {activeTab === 'services' && <ServicesView />}
        {activeTab === 'schedules' && <SchedulesView />}
        {activeTab === 'visitors' && <VisitorsView />}
        {activeTab === 'integration' && <IntegrationView />}
      </main>

      {/* Footer Restrito */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        Outside & Ivales • Ministério Hangout — Acesso Exclusivo para Voluntários
      </footer>
    </div>
  );
}

export default function VolunteerPortalPage() {
  return (
    <AuthProvider>
      <HangoutProvider>
        <VolunteerPortalContent />
      </HangoutProvider>
    </AuthProvider>
  );
}
