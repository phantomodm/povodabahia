
"use client"

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from "@/components/ui/sidebar"

import {
  Home,
  Shield,
  LayoutGrid,
  Users,
  AlertTriangle,
  Settings
} from "lucide-react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Locale } from "@/i18n-config"
import { getDictionary } from "@/lib/get-dictionary"

export function AdminSidebar({
  children,
  lang,
  dictionary,
}: {
  children: React.ReactNode
  lang: Locale
  dictionary: Awaited<ReturnType<typeof getDictionary>>
}) {
  const pathname = usePathname()
  const t = dictionary.admin_nav

  const menuItems = [
    { id: "dashboard", label: t.dashboard, icon: LayoutGrid, href: "/admin/dashboard", tooltip: "Visão geral e estatísticas da plataforma." },
    { id: "users", label: t.users, icon: Users, href: "/admin/users", tooltip: "Gerenciar todos os usuários registrados." },
    { id: "moderate", label: t.moderate, icon: Shield, href: "/admin/moderate", tooltip: "Moderar conteúdo e gerenciar IA." },
    { id: "settings", label: t.settings, icon: Settings, href: "/admin/settings", tooltip: "Gerenciar configurações e feature flags." },
    { id: "logs", label: "Logs de Erro", icon: AlertTriangle, href: "/admin/logs", tooltip: "Visualizar erros da aplicação." },
  ]

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarHeader>
            <div className="flex items-center gap-2">
                <Avatar className="h-10 w-10">
                    <AvatarImage src="https://i.pravatar.cc/150?u=admin" />
                    <AvatarFallback>AD</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                    <span className="font-semibold text-lg text-sidebar-primary-foreground group-data-[collapsible=icon]:hidden">
                        Admin
                    </span>
                    <span className="text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
                       {t.platform_admin}
                    </span>
                </div>
            </div>
        </SidebarHeader>
        <SidebarMenu>
            {menuItems.map((item) => {
                const isActive = pathname.startsWith(`/${lang}${item.href}`)
                return (
                    <SidebarMenuItem key={item.id}>
                        <Link href={`/${lang}${item.href}`}>
                            <SidebarMenuButton tooltip={item.tooltip} isActive={isActive}>
                                <item.icon />
                                <span className="group-data-[collapsible=icon]:hidden">{item.label}</span>
                            </SidebarMenuButton>
                        </Link>
                    </SidebarMenuItem>
                )
            })}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
         <SidebarMenu>
            <SidebarMenuItem>
                 <Link href={`/${lang}/`}>
                    <SidebarMenuButton tooltip={"Voltar para o App"}>
                        <Home />
                        <span className="group-data-[collapsible=icon]:hidden">{"Voltar para o App"}</span>
                    </SidebarMenuButton>
                </Link>
            </SidebarMenuItem>
         </SidebarMenu>
      </SidebarFooter>
       <main className="flex-1 ml-[var(--sidebar-width)] transition-[margin-left] duration-300 ease-in-out group-data-[state=collapsed]:ml-[var(--sidebar-width-icon)]">
          <header className="p-4 flex justify-end items-center sticky top-0 bg-background/80 backdrop-blur-sm z-10 border-b">
                <SidebarTrigger className="md:hidden" />
          </header>
          {children}
       </main>
    </Sidebar>
  )
}
