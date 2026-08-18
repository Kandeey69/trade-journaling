import { createSupabaseServerClient, requireUser } from "@/lib/supabase/server";
import type { ScreenshotCategory } from "@/types/domain";

const allowedTypes = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);
const maxFileSize = 8 * 1024 * 1024;

export async function uploadTradeScreenshots(input: {
  journalEntryId: string;
  category: ScreenshotCategory;
  files: File[];
}) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const uploaded: string[] = [];

  for (const file of input.files) {
    if (!file.size) continue;
    if (!allowedTypes.has(file.type)) {
      throw new Error(`${file.name} is not a supported image format.`);
    }
    if (file.size > maxFileSize) {
      throw new Error(`${file.name} is larger than 8 MB.`);
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "-");
    const storagePath = `${user.id}/${input.journalEntryId}/${input.category}/${Date.now()}-${safeName}`;
    const { error: uploadError } = await supabase.storage
      .from("trade-screenshots")
      .upload(storagePath, file, { upsert: false, contentType: file.type });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { error: insertError } = await supabase.from("trade_screenshots").insert({
      user_id: user.id,
      journal_entry_id: input.journalEntryId,
      category: input.category,
      storage_path: storagePath
    });

    if (insertError) {
      await supabase.storage.from("trade-screenshots").remove([storagePath]);
      throw new Error(insertError.message);
    }

    uploaded.push(storagePath);
  }

  return uploaded;
}

export async function deleteTradeScreenshot(id: string) {
  const user = await requireUser();
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase is not configured.");

  const { data, error } = await supabase
    .from("trade_screenshots")
    .select("storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return;

  await supabase.storage.from("trade-screenshots").remove([data.storage_path as string]);
  const { error: deleteError } = await supabase
    .from("trade_screenshots")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (deleteError) throw new Error(deleteError.message);
}
