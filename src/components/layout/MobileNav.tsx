'use client';

import React from 'react';
import { useHangout } from '@/context/HangoutContext';
import { useAuth } from '@/context/AuthContext';
import { HangoutPageKey } from '@/types/hangout';
import { LayoutDashboard, Calendar, ClipboardList, Menu, Users } from 'lucide-react';

interface MobileNavProps {
  onOpenSidebar: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenSidebar }) => {
  const { activeTab, setActiveTab } = useHangout();
  const { profile } = useAuth();
  const isBaseLeader = profile?.role === 'lider_base';
  const isTeamLeader = profile?.role === 'lider_time';

  const handleNav = (tab: HangoutPageKey) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 px-2 py-1.5 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl lg:hidden">
      <div className="relative mx-auto flex max-w-md items-center justify-around">
        {/* Início - Exclusivo para Líder Base */}
        {isBaseLeader && (
          <button
            onClick={() => handleNav('dashboard')}
            className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
              activeTab === 'dashboard' ? 'font-bold text-blue-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <LayoutDashboard className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-medium">Início</span>
          </button>
        )}

        {/* Dados de Cultos (Líder Base, Líder de Time e Voluntário) */}
        <button
          onClick={() => handleNav('services')}
          className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
            activeTab === 'services' ? 'font-bold text-blue-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Calendar className="h-5 w-5" />
          <span className="mt-0.5 text-[10px] font-medium">Cultos</span>
        </button>

        {/* Visitantes (Líder Base, Líder de Time e Voluntário) */}
        <button
          onClick={() => handleNav('visitors')}
          className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
            activeTab === 'visitors' ? 'font-bold text-blue-600' : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <ClipboardList className="h-5 w-5" />
          <span className="mt-0.5 text-[10px] font-medium">Visitantes</span>
        </button>

        {/* Voluntários - Líder Base e Líder de Time */}
        {(isBaseLeader || isTeamLeader) && (
          <button
            onClick={() => handleNav('volunteers')}
            className={`flex flex-col items-center justify-center rounded-xl px-2.5 py-1 transition-colors ${
              activeTab === 'volunteers' ? 'font-bold text-blue-600' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="h-5 w-5" />
            <span className="mt-0.5 text-[10px] font-medium">Voluntários</span>
          </button>
        )}

        {/* Menu Geral */}
        <button
          onClick={onOpenSidebar}
          className="flex flex-col items-center justify-center rounded-xl px-2.5 py-1 text-slate-500 transition-colors hover:text-slate-800"
        >
          <Menu className="h-5 w-5" />
          <span className="mt-0.5 text-[10px] font-medium">Mais</span>
        </button>
      </div>
    </nav>
  );
};
