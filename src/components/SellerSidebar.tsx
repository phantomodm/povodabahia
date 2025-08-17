
"use client"

import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger
} from "@/components/ui/sidebar"

import {
  Home,
  Package,
  ShoppingCart,
  LineChart,
  Megaphone,
  Settings,
  Store,
  CreditCard,
  LifeBuoy,
  FileText,
  TicketPercent
} from "lucide-react"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Locale } from "@/i18n-config"
import { getDictionary } from "@/lib/get-dictionary"
import { AvailabilityToggle } from "./AvailabilityToggle"

export function SellerSidebar({
  children,
  lang,
  dictionary,
}: {
  children: React.ReactNode
  lang: Locale
  dictionary: Awaited<ReturnType<typeof getDictionary>>
}) {
  const pathname = usePathname()
  const t = dictionary.seller_nav

   const menuItems = [
    { id: "dashboard", icon: LineChart, href: "/seller/dashboard" },
    { id: "products", icon: Package, href: "/seller/products" },
    { id: "orders", icon: ShoppingCart, href: "/seller/orders" },
    { id: "requests", label: t.requests, icon: FileText, href: "/seller/requests" },
    { id: "promotions", icon: Megaphone, href: "/seller/promotions" },
    { id: "coupons", label: t.coupons, icon: TicketPercent, href: "/seller/coupons" },
    { id: "sales", icon: LineChart, href: "/seller/sales" },
    { id: "settings", icon: Settings, href: "/seller/settings" },
    { id: "subscription", icon: CreditCard, href: "/seller/subscription" },
    { id: "support", icon: LifeBuoy, href: "/seller/support" },
  ]


  return (
    <Sidebar>
      <SidebarContent>
        <SidebarHeader>
            <div className="flex items-center gap-2">
                <Avatar className="h-10 w-10">
                    <AvatarImage src="https://i.pravatar.cc/150?u=artesanato" />
                    <AvatarFallback>AI</AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                    <span className="font-semibold text-lg text-sidebar-primary-foreground group-data-[collapsible=icon]:hidden">
                        Artesanato da Ilha
                    </span>
                    <span className="text-xs text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
                        {t.seller_plan}
                    </span>
                </div>
            </div>
            <div className="mt-4 w-full">
              <AvailabilityToggle />
            </div>
        </SidebarHeader>
        <SidebarMenu>
            {menuItems.map((item) => {
                const label = item.label || t[item.id as keyof typeof t];
                const isActive = pathname.startsWith(`/${lang}${item.href}`)
                return (
                    <SidebarMenuItem key={item.id}>
                        <Link href={`/${lang}${item.href}`}>
                            <SidebarMenuButton tooltip={label} isActive={isActive}>
                                <item.icon />
                                <span className="group-data-[collapsible=icon]:hidden">{label}</span>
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
                    <SidebarMenuButton tooltip={t.back_to_app}>
                        <Store />
                        <span className="group-data-[collapsible=icon]:hidden">{t.back_to_app}</span>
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
