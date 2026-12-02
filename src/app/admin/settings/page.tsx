import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-serif text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Configure admin preferences and site settings
        </p>
      </div>

      <Alert variant="info" className="mb-4">
        <AlertDescription>
          Most settings are configured via environment variables in
          <code className="font-mono text-xs">.env.local</code> (Supabase keys,
          Gemini API key, contact email). These fields are read-only here and
          reflect the defaults; change <code className="font-mono text-xs">.env.local</code>
          and restart the dev server to apply new values.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="general" className="w-full">
        <TabsList>
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="batch">Batch Job</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Site Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="site-name">Site Name</Label>
                <Input id="site-name" defaultValue="Gist" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email">Contact Email</Label>
                <Input
                  id="contact-email"
                  type="email"
                  placeholder="admin@example.com"
                  disabled
                />
              </div>
              <Button disabled>
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="batch" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Batch Job Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="batch-topics">Topics per Run</Label>
                <Input id="batch-topics" type="number" defaultValue="10" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gemini-model">Gemini Model</Label>
                <Input id="gemini-model" defaultValue="gemini-2.5-flash" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="delay-ms">Delay Between Calls (ms)</Label>
                <Input id="delay-ms" type="number" defaultValue="6000" disabled />
              </div>
              <Button disabled>
                Save Configuration
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Content Moderation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="auto-unpublish-threshold">Auto-Unpublish Threshold (reports)</Label>
                <Input id="auto-unpublish-threshold" type="number" defaultValue="5" disabled />
                <p className="text-sm text-muted-foreground">
                  Number of reports before auto-unpublishing (set in schema.sql trigger)
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="min-word-count">Minimum Summary Words</Label>
                <Input id="min-word-count" type="number" defaultValue="150" disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max-word-count">Maximum Summary Words</Label>
                <Input id="max-word-count" type="number" defaultValue="450" disabled />
              </div>
              <Button disabled>
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
