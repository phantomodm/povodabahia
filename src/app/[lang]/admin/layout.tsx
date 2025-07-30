
'use client';

import { AdminSidebar } from "@/components/AdminSidebar";
import { Locale } from "@/i18n-config";
import withAuth from "@/components/withAuth";


function AdminLayout({ children, lang, dictionary }: { children: React.ReactNode, lang: Locale, dictionary: any }) {
    if (!dictionary) {
        return <div>Loading...</div>; // Or a proper loading state
    }
  
    return (
        <div className="dark bg-background text-foreground min-h-screen">
          <AdminSidebar lang={lang} dictionary={dictionary}>
            {children}
          </AdminSidebar>
        </div>
      )
}

// We wrap the authorized layout with withAuth HOC to protect the admin section
// In a real app, withAuth would be enhanced to check for a specific "admin" role.
export default withAuth(AdminLayout);
