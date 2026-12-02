import { supabaseAdmin } from "@/lib/supabase-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { TrendingUp, FileText, Users, Clock, Play, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  const [statusCounts, recentDrafts] = await Promise.all([
    getStatusCounts(),
    getRecentDrafts(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of content pipeline and system health
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Drafts Pending"
          value={statusCounts.draft}
          icon={<FileText className="h-5 w-5 text-blue-500" />}
          href="/admin/drafts?status=draft"
          description="Need review"
        />
        <StatCard
          title="Published"
          value={statusCounts.published}
          icon={<TrendingUp className="h-5 w-5 text-green-500" />}
          href="/admin/drafts?status=published"
          description="Live on site"
        />
        <StatCard
          title="Rejected"
          value={statusCounts.rejected}
          icon={<Clock className="h-5 w-5 text-red-500" />}
          href="/admin/drafts?status=rejected"
          description="Not approved"
        />
        <StatCard
          title="Unpublished"
          value={statusCounts.unpublished}
          icon={<Users className="h-5 w-5 text-gray-500" />}
          href="/admin/drafts?status=unpublished"
          description="Removed from feed"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <QuickActionCard
          title="Review Drafts"
          description="Pending summaries awaiting your approval"
          href="/admin/drafts?status=draft"
          icon={<FileText className="h-5 w-5" />}
          count={statusCounts.draft}
        />
        <QuickActionCard
          title="View Usage"
          description="API call tracking and daily limits"
          href="/admin/usage"
          icon={<BarChart3 className="h-5 w-5" />}
        />
        <QuickActionCard
          title="Batch Pipeline"
          description={
            <>
              Run <code>node scripts/batch.mjs</code> to generate drafts from
              requested topics.
            </>
          }
          href="/admin/settings"
          icon={<Play className="h-5 w-5" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Drafts</CardTitle>
            <Link href="/admin/drafts" className="text-sm text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentDrafts.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                No drafts yet. Run the batch job to generate summaries.
              </p>
            ) : (
              <div className="space-y-3">
                {recentDrafts.map((draft) => (
                  <Link
                    key={draft.id}
                    href="/admin/drafts"
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{draft.title}</p>
                      <p className="text-sm text-muted-foreground truncate">
                        {draft.source_title}
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(draft.status)}>
                      {draft.status}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Pipeline Commands</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <p className="text-sm font-medium">Generate drafts</p>
              <p className="text-xs text-muted-foreground">
                Fetches requested topics, summarizes with Gemini, and inserts
                drafts for review.
              </p>
            </div>
            <div className="bg-muted p-3 rounded-md text-xs font-mono overflow-x-auto">
              node scripts/batch.mjs
            </div>
            <div className="space-y-2 mt-2">
              <p className="text-sm font-medium">Content quality test</p>
              <p className="text-xs text-muted-foreground">
                Test Gemini summaries on default topics before running the
                batch.
              </p>
            </div>
            <div className="bg-muted p-3 rounded-md text-xs font-mono overflow-x-auto">
              npm run test:summaries
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

async function getStatusCounts() {
  const { data } = await supabaseAdmin
    .from("summaries")
    .select("status");

  const counts = { draft: 0, published: 0, rejected: 0, unpublished: 0 };
  data?.forEach((row) => {
    if (counts[row.status as keyof typeof counts] !== undefined) {
      counts[row.status as keyof typeof counts]++;
    }
  });
  return counts;
}

async function getRecentDrafts() {
  const { data } = await supabaseAdmin
    .from("summaries")
    .select("id, title, source_title, status, created_at")
    .neq("status", "published")
    .order("created_at", { ascending: false })
    .limit(5);
  return data ?? [];
}

function getStatusVariant(status: string) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    draft: "secondary",
    published: "default",
    rejected: "destructive",
    unpublished: "outline",
  };
  return variants[status] || "secondary";
}

function StatCard({
  title,
  value,
  icon,
  href,
  description,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  href: string;
  description: string;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <span className="text-2xl">{icon}</span>
      </CardHeader>
      <CardContent>
        <Link href={href} className="block">
          <div className="text-3xl font-bold">{value}</div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </Link>
      </CardContent>
    </Card>
  );
}

function QuickActionCard({
  title,
  description,
  href,
  icon,
  count,
}: {
  title: string;
  description: React.ReactNode | string;
  href: string;
  icon: React.ReactNode;
  count?: number;
}) {
  return (
    <Card>
      <CardContent className="flex items-start gap-3 p-5">
        <div className="flex-shrink-0 p-2 rounded-lg bg-accent text-accent-foreground">
          {icon}
        </div>
        <div className="flex-1">
          <CardTitle className="text-base">{title}</CardTitle>
          <p className="text-sm text-muted-foreground">{description}</p>
          {count !== undefined && (
            <p className="mt-1 text-xs font-medium text-muted-foreground">
              {count} item{count !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        <Link href={href} className="ml-2 flex-shrink-0">
          <RefreshCw className="h-4 w-4 text-muted-foreground hover:text-primary transition-colors" />
        </Link>
      </CardContent>
    </Card>
  );
}
