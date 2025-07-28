

import MarketPage from "@/app/[lang]/market/page";
import { Locale } from "@/i18n-config";

export default function SellerProductsPage({ params: { lang } }: { params: { lang: Locale }}) {
    // We can reuse the main marketplace page component here to show the seller their products.
    // In a more advanced scenario, this page could have additional seller-specific controls.
    return (
        <div className="p-6">
           <MarketPage params={{ lang }} />
        </div>
    )
}
