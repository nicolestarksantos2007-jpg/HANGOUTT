'use client';

import React from 'react';
import { useHangout } from '@/context/HangoutContext';
import { 
  Network, 
  Users, 
  Flame, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  Compass, 
  MessageSquare, 
  HeartHandshake, 
  Layers
} from 'lucide-react';

export const IntegrationView: React.FC = () => {
  const { visitors } = useHangout();

  const totalVisitors = visitors.length;
  const contactedCount = visitors.filter((v) => v.contacted_by_integration).length;
  const inIgrupoCount = visitors.filter((v) => v.participated_igrupo).length;
  const inOutblendCount = visitors.filter((v) => v.participated_outblend).length;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Integração Hangout</h2>
            <span className="rounded-full bg-blue-100 px-3 py-0.5 text-xs font-bold text-blue-800">
              Jornada do Visitante
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Conexão, consolidação pastoral, encaminhamento para IGrupos e experiência Outblend
          </p>
        </div>
      </div>

      {/* Visão Rápida da Jornada em Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 mb-3">
            <Users className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total de Visitantes</span>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalVisitors}</p>
          <span className="text-[10px] text-slate-400">cadastrados no sistema</span>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mb-3">
            <MessageSquare className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">Contatados</span>
          <p className="text-2xl font-black text-emerald-600 mt-1">{contactedCount}</p>
          <span className="text-[10px] text-slate-400">conexão inicial realizada</span>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 mb-3">
            <Layers className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">Em IGrupo</span>
          <p className="text-2xl font-black text-indigo-600 mt-1">{inIgrupoCount}</p>
          <span className="text-[10px] text-slate-400">participam de pequeno grupo</span>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-xs">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 mb-3">
            <Flame className="h-5 w-5" />
          </div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-purple-700">No Outblend</span>
          <p className="text-2xl font-black text-purple-600 mt-1">{inOutblendCount}</p>
          <span className="text-[10px] text-slate-400">imersão Outside & Ivales</span>
        </div>
      </div>

      {/* Bloco de Jornada e Layout Preparatório */}
      <div className="overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-900 via-blue-950 to-slate-950 p-8 text-white shadow-xl">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-blue-200 backdrop-blur-md mb-4 border border-white/10">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <span>Módulo de Integração em Expansão</span>
          </div>

          <h3 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight">
            Nenhuma vida fica para trás no Hangout.
          </h3>
          <p className="mt-3 text-sm text-blue-200/80 leading-relaxed">
            Esta área foi preparada para acolher novas ferramentas de automação da integração, 
            funil de relacionamento pastoral, gestão de IGrupos e inscrições do Outblend.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-xs">
              <div className="h-8 w-8 rounded-xl bg-blue-600/50 flex items-center justify-center text-white mb-2">
                <HeartHandshake className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-xs text-white">1. Boas-Vindas</h4>
              <p className="text-[11px] text-blue-200/70 mt-1">Contato intencional em até 48 horas após o culto.</p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-xs">
              <div className="h-8 w-8 rounded-xl bg-indigo-600/50 flex items-center justify-center text-white mb-2">
                <Compass className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-xs text-white">2. Conexão em IGrupo</h4>
              <p className="text-[11px] text-blue-200/70 mt-1">Encaminhamento para comunidade de fé mais próxima.</p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 backdrop-blur-xs">
              <div className="h-8 w-8 rounded-xl bg-purple-600/50 flex items-center justify-center text-white mb-2">
                <Flame className="h-4 w-4" />
              </div>
              <h4 className="font-bold text-xs text-white">3. Outblend</h4>
              <p className="text-[11px] text-blue-200/70 mt-1">Imersão de discipulado, identidade e propósito.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
