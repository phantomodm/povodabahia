import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="dark bg-background text-foreground min-h-screen">
      <AppHeader showBackButton />
      <main className="p-4 md:p-8">
        {children}
      </main>
    </div>
  )
}
