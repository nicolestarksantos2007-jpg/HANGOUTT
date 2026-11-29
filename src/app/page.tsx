'use client';

import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { HangoutProvider, useHangout } from '@/context/HangoutContext';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { MobileNav } from '@/components/layout/MobileNav';
import { LoginView } from '@/components/auth/LoginView';
import { HangoutPageKey } from '@/types/hangout';

// Views Oficiais
import { DashboardView } from '@/components/views/DashboardView';
import { ServicesView } from '@/components/views/ServicesView';
import { SchedulesView } from '@/components/views/SchedulesView';
import { VisitorsView } from '@/components/views/VisitorsView';
import { VolunteersView } from '@/components/views/VolunteersView';
import { IntegrationView } from '@/components/views/IntegrationView';
import { UserAdminView } from '@/components/views/UserAdminView';

import { Flame, Loader2 } from 'lucide-react';

function DashboardContent() {
  const { activeTab, setActiveTab } = useHangout();
  const { session, user, profile, isLoading, isPendingApproval } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Regras estritas de rotas por perfil de usuário
  useEffect(() => {
    if (!profile) return;

    if (profile.role === 'lider_ministerio') {
      // Líder de ministério acessa EXCLUSIVAMENTE a aba de voluntários do seu ministério
      if (activeTab !== 'volunteers') {
        setActiveTab('volunteers');
      }
    } else if (profile.role === 'volunteer') {
      // Voluntários acessam: Dados do Culto, Escalas, Visitantes, Integração
      const allowedVolunteerTabs: HangoutPageKey[] = ['services', 'schedules', 'visitors', 'visitor_card', 'integration'];
      if (!allowedVolunteerTabs.includes(activeTab)) {
        setActiveTab('services');
      }
    } else if (profile.role === 'lider_time') {
      // Líder de time acessa: Dashboard, Cultos, Escalas, Voluntários (do time), Visitantes, Integração
      const allowedLeaderTabs: HangoutPageKey[] = ['dashboard', 'services', 'schedules', 'volunteers', 'visitors', 'visitor_card', 'integration'];
      if (!allowedLeaderTabs.includes(activeTab)) {
        setActiveTab('dashboard');
      }
    }
  }, [profile, activeTab, setActiveTab]);

  // 1. Tela de Carregamento
  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#071324] text-white">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-700 to-blue-500 shadow-xl shadow-blue-600/40">
          <Flame className="h-8 w-8 text-white animate-pulse" />
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs font-bold text-blue-300">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Carregando Hangout Dashboard...</span>
        </div>
      </div>
    );
  }

  // 2. Não autenticado ou Aguardando Aprovação
  if (!session || !user || isPendingApproval) {
    return <LoginView />;
  }

  // 3. Autenticado e Aprovado -> Painel Principal
  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      {/* Sidebar Desktop e Mobile */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Área Principal de Conteúdo */}
      <div className="flex flex-1 flex-col min-w-0">
        <Topbar 
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onOpenNewService={() => setActiveTab('services')}
          onOpenVisitorCard={() => setActiveTab('visitors')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'services' && <ServicesView />}
          {activeTab === 'schedules' && <SchedulesView />}
          {(activeTab === 'visitors' || activeTab === 'visitor_card') && <VisitorsView />}
          {(activeTab === 'volunteers' || activeTab === 'ministries') && <VolunteersView />}
          {activeTab === 'integration' && <IntegrationView />}
          {activeTab === 'user_admin' && <UserAdminView />}
        </main>

        {/* Navegação Mobile Inferior com Ficha Central */}
        <MobileNav 
          onOpenSidebar={() => setIsSidebarOpen(true)}
        />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <HangoutProvider>
        <DashboardContent />
      </HangoutProvider>
    </AuthProvider>
  );
}
