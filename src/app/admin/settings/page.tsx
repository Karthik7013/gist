import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AdminHeader } from "@/components/admin-header";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <AdminHeader
        title="Settings"
        description="Environment and batch configuration"
      />

      <Card>
        <CardHeader>
          <CardTitle>Configuration via environment variables</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Supabase keys, the Gemini API key, and the contact email are configured
          in <code>.env.local</code>. Batch settings are configured in GitHub
          Actions variables. Change those values in their source and restart or
          redeploy the relevant service to apply them.
        </CardContent>
      </Card>
    </div>
  );
}
