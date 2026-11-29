'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types/hangout';
import { 
  Flame, 
  Lock, 
  User, 
  ShieldCheck, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight, 
  LogOut, 
  RefreshCw,
  Users,
  Sparkles,
  Layers,
  Building2,
  Crown
} from 'lucide-react';

const TEAMS = ['Time 1', 'Time 2', 'Time 3', 'Time 4'];

const MINISTRIES_LIST = [
  'Hangout',
  'Staff',
  'Projeção',
  'Stories',
  'Fotos',
  'Infra',
  'Gestão',
  'Profético',
  'Músicos',
  'Ministração'
];

export const LoginView: React.FC = () => {
  const { signIn, signUpUser, isPendingApproval, profile, signOut } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [identifier, setIdentifier] = useState(''); // Nome completo
  const [password, setPassword] = useState('');
  
  // Signup State
  const [fullName, setFullName] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [role, setRole] = useState<UserRole>('volunteer');
  const [team, setTeam] = useState<string>('Time 1');
  const [ministry, setMinistry] = useState<string>('Hangout');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const res = await signIn(identifier, password);
      if (res.error) {
        setErrorMsg(res.error);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      const chosenTeam = role === 'lider_base' 
        ? 'Liderança Base' 
        : role === 'lider_ministerio'
        ? 'Geral'
        : team;

      const chosenMinistry = role === 'lider_ministerio' ? ministry : undefined;

      const res = await signUpUser(fullName, signupPassword, role, chosenTeam, undefined, chosenMinistry);
      
      if (res.error) {
        setErrorMsg(res.error);
      } else {
        setSuccessMsg(res.message || 'Cadastro realizado com sucesso!');
        if (res.status === 'approved') {
          // Entra automaticamente
        } else {
          setMode('signin');
          setIdentifier(fullName);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Erro ao cadastrar usuário.');
    } finally {
      setLoading(false);
    }
  };

  // Se o usuário logou mas sua conta ainda aguarda aprovação pelo Líder Base
  if (isPendingApproval) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071324] p-4 sm:p-6 text-white selection:bg-blue-600 selection:text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-lg shadow-amber-500/20">
              <Clock className="h-8 w-8 animate-pulse" />
            </div>

            <span className="mt-4 inline-block rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/30">
              Aguardando Aprovação
            </span>

            <h2 className="mt-3 text-2xl font-black tracking-tight text-white">
              Conta em Análise
            </h2>

            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Olá, <strong className="text-white font-bold">{profile?.full_name || 'Membro'}</strong>. O seu cadastro como{' '}
              <strong className="text-amber-300">
                {profile?.role === 'lider_ministerio' 
                  ? `Líder de Ministério (${profile?.ministry || 'Ministério'})`
                  : profile?.role === 'lider_time' 
                  ? `Líder de Time (${profile?.team || 'Time'})`
                  : `Voluntário (${profile?.team || 'Time'})`}
              </strong>{' '}
              foi enviado e está aguardando aprovação do Líder Base no painel administrativo.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-center">
            <p className="text-[11px] text-slate-400">
              A aprovação é feita uma única vez. Assim que o líder base autorizar, seu acesso ficará liberado permanentemente.
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-600/30 transition-all hover:bg-blue-700 active:scale-95"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Verificar Aprovação Agora</span>
            </button>

            <button
              onClick={() => signOut()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-transparent py-3 text-xs font-bold text-slate-400 transition-colors hover:bg-white/5 hover:text-white"
            >
              <LogOut className="h-4 w-4" />
              <span>Sair / Entrar com Outro Nome</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#071324] p-4 sm:p-6 text-white selection:bg-blue-600 selection:text-white">
      <div className="w-full max-w-md">
        {/* Identidade Visual Superior */}
        <div className="text-center mb-6">
          <img
            src="/hangout-logo.jpg"
            alt="Hangout Logo"
            className="h-20 w-20 rounded-3xl object-cover border-2 border-white/20 shadow-2xl shadow-blue-500/30 mb-3 mx-auto"
          />
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white uppercase">
            HANGOUT
          </h1>
          <p className="text-xs text-blue-300 font-medium mt-0.5">
            Outside & Ivales • Gestão de Cultos & Vidas
          </p>
        </div>

        {/* Card Principal */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-xl shadow-2xl">
          {/* Alternador Entrar / Cadastrar */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/40 p-1 mb-5 border border-white/10">
            <button
              type="button"
              onClick={() => { setMode('signin'); setErrorMsg(null); setSuccessMsg(null); }}
              className={`rounded-xl py-2 text-xs font-bold transition-all ${
                mode === 'signin' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => { setMode('signup'); setErrorMsg(null); setSuccessMsg(null); }}
              className={`rounded-xl py-2 text-xs font-bold transition-all ${
                mode === 'signup' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
              }`}
            >
              Cadastrar-se
            </button>
          </div>

          {/* Mensagens de Feedback */}
          {errorMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 flex items-center gap-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Formulário: ENTRAR */}
          {mode === 'signin' ? (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-blue-400" />
                  <span>Nome Completo</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Seu nome completo"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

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

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-600/40 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Entrando...' : 'Entrar no Sistema'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            /* Formulário: CADASTRAR-SE */
            <form onSubmit={handleSignUp} className="space-y-4">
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

              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-blue-400" />
                  <span>Senha</span>
                </label>
                <input
                  type="password"
                  required
                  placeholder={role === 'lider_base' ? 'Senha do líder base (padrão: hangout123)' : 'Crie sua senha de acesso'}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* Seletor de Perfil (4 Opções Exatas) */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-400" />
                  <span>Escolha o seu Perfil de Cadastro *</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {/* 1. Líder Base Hangout */}
                  <button
                    type="button"
                    onClick={() => {
                      setRole('lider_base');
                      if (!signupPassword) setSignupPassword('hangout123');
                    }}
                    className={`rounded-2xl p-3 text-xs font-bold transition-all text-left flex items-start gap-2.5 ${
                      role === 'lider_base'
                        ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-500'
                        : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Crown className="h-4 w-4 shrink-0 text-yellow-300 mt-0.5" />
                    <div>
                      <span className="block font-black">1. Líder Base Hangout</span>
                      <span className="block text-[10px] text-blue-200 font-normal">Acesso total e imediato</span>
                    </div>
                  </button>

                  {/* 2. Líder de Time Hangout */}
                  <button
                    type="button"
                    onClick={() => setRole('lider_time')}
                    className={`rounded-2xl p-3 text-xs font-bold transition-all text-left flex items-start gap-2.5 ${
                      role === 'lider_time'
                        ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-500'
                        : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Layers className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
                    <div>
                      <span className="block font-black">2. Líder de Time Hangout</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Gestão exclusiva do time</span>
                    </div>
                  </button>

                  {/* 3. Líder de Ministério */}
                  <button
                    type="button"
                    onClick={() => setRole('lider_ministerio')}
                    className={`rounded-2xl p-3 text-xs font-bold transition-all text-left flex items-start gap-2.5 ${
                      role === 'lider_ministerio'
                        ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-500'
                        : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Building2 className="h-4 w-4 shrink-0 text-purple-300 mt-0.5" />
                    <div>
                      <span className="block font-black">3. Líder de Ministério</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Gestão do ministério</span>
                    </div>
                  </button>

                  {/* 4. Voluntário Hangout */}
                  <button
                    type="button"
                    onClick={() => setRole('volunteer')}
                    className={`rounded-2xl p-3 text-xs font-bold transition-all text-left flex items-start gap-2.5 ${
                      role === 'volunteer'
                        ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-500'
                        : 'bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    <Users className="h-4 w-4 shrink-0 text-blue-300 mt-0.5" />
                    <div>
                      <span className="block font-black">4. Voluntário Hangout</span>
                      <span className="block text-[10px] text-slate-400 font-normal">Escalas e cultos</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Se for Líder Base -> Informa sobre a senha padrão hangout123 */}
              {role === 'lider_base' && (
                <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-3 text-[11px] text-yellow-200">
                  <p className="font-bold flex items-center gap-1.5 text-yellow-300 mb-0.5">
                    <Crown className="h-3.5 w-3.5" />
                    Líder Base Hangout
                  </p>
                  <span>
                    Acesso imediato sem necessidade de aprovação de outro usuário. Senha padrão: <strong>hangout123</strong>.
                  </span>
                </div>
              )}

              {/* Se for Líder de Time ou Voluntário -> Seleciona o Time (1, 2, 3 ou 4) */}
              {(role === 'volunteer' || role === 'lider_time') && (
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1.5">
                    <Layers className="h-3.5 w-3.5 text-blue-400" />
                    <span>Selecione o seu Time *</span>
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

              {/* Se for Líder de Ministério -> Seleciona qual ministério lidera */}
              {role === 'lider_ministerio' && (
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-1.5">
                    <Building2 className="h-3.5 w-3.5 text-blue-400" />
                    <span>Identificação do Ministério que Lidera *</span>
                  </label>
                  <select
                    value={ministry}
                    onChange={(e) => setMinistry(e.target.value)}
                    className="w-full rounded-2xl border border-white/10 bg-[#0A192F] px-3.5 py-3 text-xs font-bold text-white focus:border-blue-500 focus:outline-none"
                  >
                    {MINISTRIES_LIST.map((m) => (
                      <option key={m} value={m} className="bg-[#0A192F] text-white">
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Mensagem de orientação para perfis com aprovação */}
              {role !== 'lider_base' && (
                <div className="rounded-2xl border border-white/5 bg-white/5 p-3 text-[11px] text-slate-400 flex items-start gap-2">
                  <Clock className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
                  <span>
                    O seu cadastro ficará <strong>pendente</strong> até a aprovação do Líder Base no Painel de Liderança. Nenhum acesso é liberado antes da aprovação.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-600/40 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
              >
                {loading ? 'Processando cadastro...' : (role === 'lider_base' ? 'Ativar Cadastro de Líder Base' : 'Enviar Solicitação de Cadastro')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
