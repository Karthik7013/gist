import { supabaseAdmin } from "@/lib/supabase-admin";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext } from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge as BadgeComponent } from "@/components/ui/badge";
import { Search, Eye, CheckCircle, XCircle, Loader2 } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

const PAGE_SIZE = 20;

interface DraftSummary {
  id: number;
  slug: string;
  title: string;
  hook: string;
  body: string;
  key_points: string[];
  category: { name: string; slug: string } | null;
  source_title: string;
  source_url: string;
  license: string;
  author: string | null;
  image_url: string | null;
  image_credit: string | null;
  status: string;
  created_at: string;
}

export default async function AdminDraftsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; status?: string }>;
}) {
  const { page, q, status } = await searchParams;
  const pageNum = Math.max(1, parseInt(page ?? "1", 10));
  const from = (pageNum - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabaseAdmin
    .from("summaries")
    .select("*, category:categories(name, slug)", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (status && status !== "all") {
    query = query.eq("status", status);
  } else {
    query = query.neq("status", "published");
  }

  if (q) {
    query = query.or(`title.ilike.%${q}%,hook.ilike.%${q}%,body.ilike.%${q}%`);
  }

  const { data, error, count } = await query.returns<DraftSummary[]>();

  if (error) {
    return <div className="text-red-500">Error loading drafts: {error.message}</div>;
  }

  const drafts = data ?? [];
  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);
  const hasNextPage = pageNum < totalPages;
  const hasPrevPage = pageNum > 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl font-bold">Drafts Review</h1>
          <p className="text-muted-foreground">Review and publish AI-generated summaries</p>
        </div>
        <div className="flex gap-2">
          <select
            defaultValue={status ?? "all"}
            onChange={(e) => {
              const params = new URLSearchParams(window.location.search);
              params.set("status", e.target.value);
              params.delete("page");
              window.location.search = params.toString();
            }}
            className="border rounded-md px-3 py-2 text-sm"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="rejected">Rejected</option>
            <option value="unpublished">Unpublished</option>
          </select>
        </div>
      </div>

      {drafts.length === 0 ? (
        <Card className="py-12">
          <CardContent className="text-center">
            <Search className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No drafts found</h3>
            <p className="text-muted-foreground mt-1">
              {q ? `No drafts match "${q}".` : "Run the batch job to generate new drafts."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8">#</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="hidden lg:table-cell">Source</TableHead>
                  <TableHead className="w-32">Status</TableHead>
                  <TableHead className="w-36">Created</TableHead>
                  <TableHead className="w-48">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {drafts.map((draft, index) => (
                  <TableRow key={draft.id}>
                    <TableCell className="text-muted-foreground">{from + index + 1}</TableCell>
                    <TableCell className="max-w-xs truncate font-medium">{draft.title}</TableCell>
                    <TableCell className="hidden md:table-cell">
                      {draft.category && (
                        <Badge variant="secondary">{draft.category.name}</Badge>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell max-w-xs truncate">{draft.source_title}</TableCell>
                    <TableCell>
                      <StatusBadge status={draft.status} />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatDistanceToNow(new Date(draft.created_at), { addSuffix: true })}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Preview">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>{draft.title}</DialogTitle>
                              <DialogDescription>{draft.source_title} — {draft.license}</DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                              <p className="text-muted-foreground">{draft.hook}</p>
                              <div className="space-y-3 font-serif text-lg leading-8">
                                {draft.body.split(/\n\s*\n/).filter(Boolean).map((p, i) => (
                                  <p key={i}>{p}</p>
                                ))}
                              </div>
                              {draft.key_points.length > 0 && (
                                <div>
                                  <h4 className="font-semibold mb-2">Key Points</h4>
                                  <ul className="list-disc pl-5 space-y-1">
                                    {draft.key_points.map((k, i) => (
                                      <li key={i}>{k}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>

                        {draft.status === "draft" && (
                          <>
                            <PublishAction draftId={draft.id} />
                            <RejectAction draftId={draft.id} />
                          </>
                        )}

                        {draft.status === "rejected" && (
                          <PublishAction draftId={draft.id} />
                        )}

                        {draft.status === "published" && (
                          <UnpublishAction draftId={draft.id} />
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {totalPages > 1 && (
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  {hasPrevPage ? (
                    <PaginationPrevious
                      href={`/admin/drafts?page=${pageNum - 1}${q ? `&q=${q}` : ""}${status ? `&status=${status}` : ""}`}
                    />
                  ) : (
                    <PaginationPrevious className="opacity-50 pointer-events-none" aria-disabled="true" />
                  )}
                </PaginationItem>
                <PaginationItem>
                  {hasNextPage ? (
                    <PaginationNext
                      href={`/admin/drafts?page=${pageNum + 1}${q ? `&q=${q}` : ""}${status ? `&status=${status}` : ""}`}
                    />
                  ) : (
                    <PaginationNext className="opacity-50 pointer-events-none" aria-disabled="true" />
                  )}
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
    draft: "secondary",
    published: "default",
    rejected: "destructive",
    unpublished: "outline",
  };
  return <Badge variant={variants[status] || "secondary"}>{status}</Badge>;
}

function PublishAction({ draftId }: { draftId: number }) {
  return (
    <form action={`/api/admin/publish/${draftId}`} method="POST">
      <Button type="submit" size="icon" variant="ghost" className="text-green-600 hover:text-green-700" title="Publish">
        <CheckCircle className="h-4 w-4" />
      </Button>
    </form>
  );
}

function RejectAction({ draftId }: { draftId: number }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-red-600 hover:text-red-700" title="Reject">
          <XCircle className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reject summary?</AlertDialogTitle>
          <AlertDialogDescription>
            This will mark the summary as rejected. You can add a reason (optional).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={`/api/admin/reject/${draftId}`} method="POST">
          <div className="space-y-4">
            <textarea
              name="reason"
              placeholder="Reason for rejection (optional)"
              className="border rounded-md p-3 text-sm w-full min-h-[80px] resize-none"
            />
            <div className="flex justify-end gap-2">
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction type="submit">Reject</AlertDialogAction>
            </div>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}

function UnpublishAction({ draftId }: { draftId: number }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" className="text-orange-600 hover:text-orange-700" title="Unpublish">
          <Loader2 className="h-4 w-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Unpublish summary?</AlertDialogTitle>
          <AlertDialogDescription>
            This will change the status to "unpublished" and remove it from the public feed.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <form action={`/api/admin/unpublish/${draftId}`} method="POST">
          <div className="flex justify-end gap-2">
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction type="submit">Unpublish</AlertDialogAction>
          </div>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}