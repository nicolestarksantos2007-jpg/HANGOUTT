'use client';

import React, { useState, useMemo } from 'react';
import { useHangout } from '@/context/HangoutContext';
import { useAuth } from '@/context/AuthContext';
import { 
  Users, 
  Droplets, 
  Flame, 
  TrendingUp, 
  Calendar,
  Sparkles,
  BarChart3
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';

const PERIOD_OPTIONS = [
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

export const DashboardView: React.FC = () => {
  const { services, visitors } = useHangout();
  const { profile } = useAuth();

  // Seletor de período padrão: Dezembro de 2026
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-12');

  const isTeamLeader = profile?.role === 'lider_time';
  const userTeam = profile?.team;

  // Filtra serviços se for líder de time
  const scopedServices = useMemo(() => {
    if (isTeamLeader && userTeam) {
      return services.filter(s => s.serving_team === userTeam);
    }
    return services;
  }, [isTeamLeader, userTeam, services]);

  // Serviços do mês selecionado
  const monthServices = useMemo(() => {
    return scopedServices.filter(s => s.service_date && s.service_date.startsWith(selectedMonth));
  }, [scopedServices, selectedMonth]);

  // Visitantes registrados no mês selecionado
  const monthVisitors = useMemo(() => {
    return visitors.filter(v => v.visit_date && v.visit_date.startsWith(selectedMonth) && !v.is_archived);
  }, [visitors, selectedMonth]);

  // Mês imediatamente anterior para cálculo de crescimento
  const prevMonthKey = useMemo(() => {
    const idx = PERIOD_OPTIONS.findIndex(p => p.key === selectedMonth);
    return idx > 0 ? PERIOD_OPTIONS[idx - 1].key : null;
  }, [selectedMonth]);

  const prevMonthServices = useMemo(() => {
    if (!prevMonthKey) return [];
    return scopedServices.filter(s => s.service_date && s.service_date.startsWith(prevMonthKey));
  }, [scopedServices, prevMonthKey]);

  // 1. Novas Pessoas (visitantes da ficha ou do culto no período)
  const totalNewPeople = useMemo(() => {
    const fromServices = monthServices.reduce((acc, s) => acc + (s.total_visitors || 0), 0);
    return Math.max(fromServices, monthVisitors.length);
  }, [monthServices, monthVisitors]);

  // 2. Batismos
  const totalBaptisms = useMemo(() => {
    return monthServices.reduce((acc, s) => acc + (s.baptism_decisions || 0), 0);
  }, [monthServices]);

  // 3. Decisões por Cristo
  const totalDecisionsJesus = useMemo(() => {
    return monthServices.reduce((acc, s) => acc + (s.decisions_jesus || 0), 0);
  }, [monthServices]);

  // 4. Crescimento Mensal (compara visitantes + membros com mês anterior)
  const monthlyGrowth = useMemo(() => {
    const currentTotal = monthServices.reduce((acc, s) => acc + (s.members_attendance || 0) + (s.total_visitors || 0), 0);
    const prevTotal = prevMonthServices.reduce((acc, s) => acc + (s.members_attendance || 0) + (s.total_visitors || 0), 0);

    if (prevTotal > 0) {
      const growth = (((currentTotal - prevTotal) / prevTotal) * 100).toFixed(1);
      return { value: `${Number(growth) >= 0 ? '+' : ''}${growth}%`, isPositive: Number(growth) >= 0 };
    }
    if (currentTotal > 0) {
      return { value: '+100%', isPositive: true };
    }
    return { value: '0.0%', isPositive: true };
  }, [monthServices, prevMonthServices]);

  // Dados para o Gráfico dos Cultos no Mês Selecionado
  const chartData = useMemo(() => {
    if (monthServices.length === 0) {
      return [
        { label: 'Sem cultos no mês', visitantes: 0, membros: 0, decisoes: 0, batismos: 0 }
      ];
    }

    return [...monthServices]
      .sort((a, b) => a.service_date.localeCompare(b.service_date))
      .map(s => {
        const d = new Date(s.service_date + 'T00:00:00');
        const dayLabel = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
        return {
          label: dayLabel,
          visitantes: s.total_visitors || 0,
          membros: s.members_attendance || 0,
          decisoes: s.decisions_jesus || 0,
          batismos: s.baptism_decisions || 0
        };
      });
  }, [monthServices]);

  // Rótulo do período selecionado
  const currentPeriodLabel = PERIOD_OPTIONS.find(p => p.key === selectedMonth)?.label || selectedMonth;

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Cabeçalho com Seletor de Período Exclusivo */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900 sm:text-2xl">Dashboard Principal</h2>
            <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-bold text-blue-800">
              {currentPeriodLabel}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Acompanhamento dos indicadores principais e crescimento da igreja
          </p>
        </div>

        {/* Seletor de Período: Dezembro de 2026 e Janeiro a Dezembro de 2027 */}
        <div className="flex items-center gap-2 bg-white rounded-2xl border border-slate-200 p-1.5 shadow-xs">
          <Calendar className="h-4 w-4 text-blue-600 ml-2" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-xl border-none bg-transparent py-1.5 pr-8 pl-1 text-xs font-bold text-slate-800 focus:outline-none cursor-pointer"
          >
            {PERIOD_OPTIONS.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 Indicadores Principais Solicitados */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Novas Pessoas */}
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Novas Pessoas</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900 tracking-tight">{totalNewPeople}</p>
          <p className="mt-1 text-[11px] font-semibold text-slate-400">
            Visitantes acolhidos em {currentPeriodLabel}
          </p>
        </div>

        {/* 2. Batismos */}
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Batismos</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600">
              <Droplets className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900 tracking-tight">{totalBaptisms}</p>
          <p className="mt-1 text-[11px] font-semibold text-slate-400">
            Decisões por batismo no período
          </p>
        </div>

        {/* 3. Decisões por Cristo */}
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Decisões por Cristo</span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-3xl font-black text-slate-900 tracking-tight">{totalDecisionsJesus}</p>
          <p className="mt-1 text-[11px] font-semibold text-slate-400">
            Vidas que aceitaram a Cristo
          </p>
        </div>

        {/* 4. Crescimento Mensal */}
        <div className="rounded-3xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Crescimento Mensal</span>
            <div className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
              monthlyGrowth.isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
            }`}>
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className={`mt-3 text-3xl font-black tracking-tight ${
            monthlyGrowth.isPositive ? 'text-emerald-600' : 'text-rose-600'
          }`}>
            {monthlyGrowth.value}
          </p>
          <p className="mt-1 text-[11px] font-semibold text-slate-400">
            Evolução em relação ao mês anterior
          </p>
        </div>
      </div>

      {/* Gráfico do Período */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100 gap-2">
          <div>
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-blue-600" />
              <span>Evolução dos Indicadores — {currentPeriodLabel}</span>
            </h3>
            <p className="text-xs text-slate-500">
              Demonstrativo de visitantes, membros, decisões e batismos em cada culto do mês
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
            Total de cultos no mês: {monthServices.length}
          </span>
        </div>

        <div className="h-80 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
              <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0F172A', borderRadius: '1rem', border: 'none', color: '#fff', fontSize: '12px' }}
                cursor={{ fill: 'rgba(241, 245, 249, 0.7)' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar dataKey="visitantes" name="Novas Pessoas (Visitantes)" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="membros" name="Membros Presentes" fill="#0EA5E9" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="decisoes" name="Decisões por Cristo" fill="#E11D48" radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="batismos" name="Batismos" fill="#06B6D4" radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
