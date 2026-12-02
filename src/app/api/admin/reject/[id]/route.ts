import { supabaseAdmin } from "@/lib/supabase-admin";
import { requireAdmin } from "@/lib/require-admin";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const formData = await request.formData();
  const reason = formData.get("reason") as string;

  const { error } = await supabaseAdmin
    .from("summaries")
    .update({ status: "rejected" })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Optionally log the rejection reason
  if (reason) {
    await supabaseAdmin.from("reports").insert({
      summary_id: Number(id),
      reason: `Admin rejection: ${reason}`,
    });
  }

  return NextResponse.redirect(
    new URL("/admin/drafts?ok=rejected", request.url)
  );
}
