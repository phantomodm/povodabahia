
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { getRemoteConfigSettings, updateRemoteConfigSettings } from "@/app/actions/settings";
import { FeatureFlagManager } from "@/components/FeatureFlagManager";

export default async function AdminSettingsPage() {
    const { parameters, error } = await getRemoteConfigSettings();

    if (error) {
        return <p className="text-destructive p-4">{error}</p>
    }

    return (
        <div className="p-4 md:p-6 space-y-6">
             <CardHeader className="p-0">
                <CardTitle className="text-3xl font-headline text-primary">Configurações e Feature Flags</CardTitle>
                <CardDescription>
                    Gerencie as configurações e ative ou desative funcionalidades do aplicativo em tempo real usando o Firebase Remote Config.
                </CardDescription>
            </CardHeader>
            <Card>
                <CardContent className="pt-6">
                    <FeatureFlagManager initialParameters={parameters} />
                </CardContent>
            </Card>
        </div>
    )
}
