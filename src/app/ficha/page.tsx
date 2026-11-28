'use client';

import React, { useState, useEffect } from 'react';
import { 
  Flame, 
  User, 
  Phone, 
  Calendar, 
  Users, 
  Sparkles, 
  Send, 
  CheckCircle2, 
  AlertTriangle,
  Heart,
  RefreshCw
} from 'lucide-react';

export default function SharedVisitorFichaPage() {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [visitDate, setVisitDate] = useState(new Date().toISOString().split('T')[0]);
  const [contactVolunteerName, setContactVolunteerName] = useState('');
  const [age, setAge] = useState('');
  const [accompanied, setAccompanied] = useState(false);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isRevoked, setIsRevoked] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function checkStatus() {
      try {
        setLoading(true);
        const res = await fetch('/api/shared/visitor');
        const data = await res.json();
        if (data.isActive === false) {
          setIsRevoked(true);
        }
      } catch (err) {
        console.warn('Erro ao checar status da ficha:', err);
      } finally {
        setLoading(false);
      }
    }
    checkStatus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!fullName.trim()) {
      setErrorMsg('Por favor, informe o nome completo do visitante.');
      return;
    }

    if (!phone.trim()) {
      setErrorMsg('Por favor, informe o telefone / WhatsApp para contato.');
      return;
    }

    if (!contactVolunteerName.trim()) {
      setErrorMsg('Por favor, informe quem recebeu ou acompanhou o visitante.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/shared/visitor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim(),
          visitDate,
          contactVolunteerName: contactVolunteerName.trim(),
          age: age ? parseInt(age) : null,
          accompanied
        })
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.revoked || res.status === 403) {
          setIsRevoked(true);
        }
        setErrorMsg(data.error || 'Erro ao registrar ficha do visitante.');
        return;
      }

      setIsSuccess(true);
    } catch (err: any) {
      setErrorMsg('Falha de conexão ao enviar ficha. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setFullName('');
    setPhone('');
    setAge('');
    setContactVolunteerName('');
    setAccompanied(false);
    setIsSuccess(false);
    setErrorMsg(null);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#071324] text-white p-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-700 to-blue-500 shadow-xl shadow-blue-600/40">
          <Flame className="h-8 w-8 text-white animate-pulse" />
        </div>
        <p className="mt-4 text-xs font-bold text-blue-300">Carregando Ficha de Acolhimento...</p>
      </div>
    );
  }

  if (isRevoked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071324] p-4 text-white">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8 backdrop-blur-xl text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <AlertTriangle className="h-7 w-7" />
          </div>

          <h2 className="mt-4 text-xl font-black text-white">
            Link Temporariamente Desativado
          </h2>

          <p className="mt-2 text-xs text-slate-300 leading-relaxed">
            O link compartilhado para preenchimento de visitantes foi pausado ou revogado pela liderança do Hangout.
          </p>

          <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400">
            Outside & Ivales • Ministério Hangout
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#071324] text-white flex flex-col justify-between py-6 px-4 sm:px-6 selection:bg-blue-600 selection:text-white">
      {/* Container Centralizado */}
      <div className="mx-auto w-full max-w-lg">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-700 to-blue-500 shadow-xl shadow-blue-600/40 mb-2">
            <Flame className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white uppercase">
            Ficha do Visitante
          </h1>
          <p className="text-xs text-blue-300 font-medium mt-0.5">
            Outside & Ivales • Ministério Hangout
          </p>
        </div>

        {/* Card Principal da Ficha */}
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl shadow-2xl">
          {isSuccess ? (
            /* Tela de Confirmação Sucesso */
            <div className="p-6 sm:p-8 text-center space-y-4">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-lg shadow-emerald-500/20 animate-in zoom-in-95">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <span className="inline-block rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/20">
                Cadastrado no Sistema!
              </span>

              <h2 className="text-2xl font-black text-white">
                Visitante Registrado!
              </h2>

              <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
                A ficha de <strong className="text-white">{fullName}</strong> foi salva no banco de dados e já está disponível para a equipe de acolhimento e liderança.
              </p>

              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-xs font-bold text-white shadow-lg shadow-blue-600/30 hover:bg-blue-700 transition-all active:scale-95"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Cadastrar Outro Visitante</span>
                </button>
              </div>
            </div>
          ) : (
            /* Formulário de Cadastro de Visitante */
            <form onSubmit={handleSubmit} className="p-5 sm:p-7 space-y-4">
              <div className="border-b border-white/10 pb-3">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-blue-400" />
                  <span>Novo Visitante / Convidado</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Preencha os dados abaixo durante a recepção do culto.
                </p>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 rounded-2xl bg-rose-500/10 border border-rose-500/30 p-3 text-xs text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* 1. Nome Completo */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5 text-blue-400" />
                  <span>Nome do Visitante *</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome completo do visitante"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* 2. Telefone / WhatsApp */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-blue-400" />
                  <span>Telefone / WhatsApp *</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="(00) 00000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* 3. Data da Primeira Visita e Idade */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-blue-400" />
                    <span>Data da 1ª Visita *</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-xs font-semibold text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
                    Idade (Opcional)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="120"
                    placeholder="Ex: 22"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* 4. Quem recebeu ou acompanha o visitante */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-blue-400" />
                  <span>Quem recebeu ou acompanha? *</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome do voluntário que acolheu ou amigo"
                  value={contactVolunteerName}
                  onChange={(e) => setContactVolunteerName(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl border border-white/10 bg-black/40 px-3.5 py-3 text-sm font-semibold text-white placeholder-slate-500 focus:border-blue-500 focus:outline-none"
                />
              </div>

              {/* 5. Veio sozinho ou acompanhado */}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-300 block mb-1.5">
                  Como veio ao culto?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAccompanied(false)}
                    className={`rounded-2xl p-2.5 text-xs font-bold border transition-all ${
                      !accompanied
                        ? 'border-blue-500 bg-blue-600/30 text-white ring-1 ring-blue-500'
                        : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                    }`}
                  >
                    🚶‍♂️ Veio Sozinho(a)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccompanied(true)}
                    className={`rounded-2xl p-2.5 text-xs font-bold border transition-all ${
                      accompanied
                        ? 'border-purple-500 bg-purple-600/30 text-white ring-1 ring-purple-500'
                        : 'border-white/10 bg-black/30 text-slate-400 hover:text-white'
                    }`}
                  >
                    🤝 Acompanhado(a)
                  </button>
                </div>
              </div>

              {/* Botão de Envio */}
              <div className="pt-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-600/40 hover:bg-blue-700 transition-all active:scale-95 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Salvando Ficha...' : 'Cadastrar Visitante'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-[11px] text-slate-500 mt-6">
        Outside & Ivales • Ministério Hangout — Link Seguro de Acolhimento
      </footer>
    </div>
  );
}
