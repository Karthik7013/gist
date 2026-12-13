import { supabaseAdmin } from "@/lib/supabase-admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AdminHeader } from "@/components/admin-header";
import { format } from "date-fns";

export default async function AdminUsagePage() {
  const [todayUsage, weeklyUsage, dailyUsage] = await Promise.all([
    getTodayUsage(),
    getWeeklyUsage(),
    getDailyUsage(30),
  ]);

  return (
    <div className="space-y-6 max-w-4xl">
      <AdminHeader
        title="Usage Monitoring"
        description="API call tracking and daily limits"
      />

      <Tabs defaultValue="today" className="w-full">
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="week">This Week</TabsTrigger>
          <TabsTrigger value="month">Last 30 Days</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Usage</CardTitle>
            </CardHeader>
            <CardContent>
              {todayUsage.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No usage recorded today</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Provider</TableHead>
                      <TableHead>Kind</TableHead>
                      <TableHead className="text-right">Calls</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {todayUsage.map((row) => (
                      <TableRow key={`${row.provider}-${row.kind}`}>
                        <TableCell>{row.provider}</TableCell>
                        <TableCell>{row.kind}</TableCell>
                        <TableCell className="text-right font-mono">{row.calls}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="week" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {weeklyUsage.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No usage this week</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Kind</TableHead>
                      <TableHead className="text-right">Calls</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {weeklyUsage.map((row) => (
                      <TableRow key={`${row.day}-${row.provider}-${row.kind}`}>
                        <TableCell>{format(new Date(row.day), "MMM d, yyyy")}</TableCell>
                        <TableCell>{row.provider}</TableCell>
                        <TableCell>{row.kind}</TableCell>
                        <TableCell className="text-right font-mono">{row.calls}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="month" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Daily Usage (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {dailyUsage.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">No usage data</p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Provider</TableHead>
                      <TableHead>Kind</TableHead>
                      <TableHead className="text-right">Calls</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dailyUsage.map((row) => (
                      <TableRow key={`${row.day}-${row.provider}-${row.kind}`}>
                        <TableCell>{format(new Date(row.day), "MMM d, yyyy")}</TableCell>
                        <TableCell>{row.provider}</TableCell>
                        <TableCell>{row.kind}</TableCell>
                        <TableCell className="text-right font-mono">{row.calls}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

async function getTodayUsage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const { data, error } = await supabaseAdmin
    .from("usage_log")
    .select("*")
    .eq("day", today)
    .order("calls", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function getWeeklyUsage() {
  const weekAgo = format(new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), "yyyy-MM-dd");
  const { data, error } = await supabaseAdmin
    .from("usage_log")
    .select("*")
    .gte("day", weekAgo)
    .order("day", { ascending: false })
    .order("calls", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function getDailyUsage(days: number) {
  const startDate = format(new Date(Date.now() - days * 24 * 60 * 60 * 1000), "yyyy-MM-dd");
  const { data, error } = await supabaseAdmin
    .from("usage_log")
    .select("*")
    .gte("day", startDate)
    .order("day", { ascending: false })
    .order("calls", { ascending: false });
  if (error) throw error;
  return data ?? [];
}