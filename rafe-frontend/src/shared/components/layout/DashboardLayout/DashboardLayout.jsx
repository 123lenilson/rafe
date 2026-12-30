import { Outlet } from 'react-router-dom'
import { SidebarProvider } from '@/shared/components/ui/sidebar'
import { AppSidebar } from '@/shared/components/layout/Sidebar/Sidebar'
import { TopBar } from '@/shared/components/layout/TopBar/TopBar'
import { PageContainer } from '@/shared/components/layout/PageContainer'
import ClickSpark from '@/shared/components/ClickSpark'

export function DashboardLayout() {
  return (
    <ClickSpark>
      <SidebarProvider 
        className="bg-canvas h-screen overflow-hidden text-black"
        style={{ 
          "--sidebar-width": "14.375rem",
          "--sidebar": "var(--canvas)",
          "--sidebar-border": "transparent"
        }}
      >
        {/* AppSidebar será renderizado à esquerda com fundo integrado */}
        <AppSidebar />
        
        {/* O container principal à direita contendo a área de conteúdo */}
        <div className="flex flex-col flex-1 min-w-0 bg-transparent overflow-hidden">
          <main className="flex-1 flex flex-col overflow-hidden bg-white rounded-t-[16px] rounded-b-none my-3 mr-3 ml-1 shadow-sm border border-[#E2E2E2]">
            {/* TopBar no topo do container principal */}
            <TopBar />
            
            {/* Área de conteúdo rolável */}
            <div className="flex-1 py-6 overflow-y-auto">
              <PageContainer>
                {/* Outlet renderiza os subcomponentes de rota */}
                <Outlet />
              </PageContainer>
            </div>
          </main>
        </div>
      </SidebarProvider>
    </ClickSpark>
  )
}


