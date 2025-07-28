import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="dark bg-background text-foreground min-h-screen">
      <header className="p-4 border-b border-border flex items-center">
        <Link href="/" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" />
          Voltar para o App
        </Link>
      </header>
      <main className="p-4 md:p-8">
        {children}
      </main>
    </div>
  )
}
