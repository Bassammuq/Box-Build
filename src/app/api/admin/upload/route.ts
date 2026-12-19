import { writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { saveMediaRecordAction } from "@/lib/admin/actions";
import {
  ensureUploadDir,
  extensionFromMime,
  publicUploadUrl,
  resolveImageMime,
  sanitizeUploadFolder,
} from "@/lib/uploads";

const MAX_BYTES = 5 * 1024 * 1024;

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid upload payload" },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const folder = sanitizeUploadFolder(
    String(formData.get("folder") ?? "general")
  );

  if (!(file instanceof File)) {
    return NextResponse.json(
      { success: false, error: "No file provided" },
      { status: 400 }
    );
  }

  const mime = resolveImageMime(file);
  if (!mime) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid file type. Use JPG, JPEG, PNG, or WEBP.",
      },
      { status: 400 }
    );
  }

  if (file.size <= 0) {
    return NextResponse.json(
      { success: false, error: "Empty file" },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { success: false, error: "File too large (max 5MB)" },
      { status: 400 }
    );
  }

  const ext = extensionFromMime(mime) ?? "jpg";
  const buffer = Buffer.from(await file.arrayBuffer());
  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

  if (isSupabaseConfigured()) {
    const admin = createAdminClient();
    if (!admin) {
      return NextResponse.json(
        { success: false, error: "Storage not configured" },
        { status: 500 }
      );
    }
    const filePath = `${folder}/${safeName}`;
    const { error: uploadError } = await admin.storage
      .from("media")
      .upload(filePath, buffer, {
        contentType: mime,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { success: false, error: uploadError.message },
        { status: 500 }
      );
    }

    const { data: publicData } = admin.storage
      .from("media")
      .getPublicUrl(filePath);
    const url = publicData.publicUrl;

    await saveMediaRecordAction({
      file_name: file.name,
      file_url: url,
      file_path: filePath,
      mime_type: mime,
      size_bytes: file.size,
      alt_en: null,
      alt_ar: null,
      folder,
      created_by: session.userId ?? null,
    });

    return NextResponse.json({ success: true, url, path: filePath });
  }

  try {
    const uploadsDir = await ensureUploadDir(folder);
    const diskPath = path.join(uploadsDir, safeName);
    await writeFile(diskPath, buffer);
    const url = publicUploadUrl(folder, safeName);

    await saveMediaRecordAction({
      file_name: file.name,
      file_url: url,
      file_path: `${folder}/${safeName}`,
      mime_type: mime,
      size_bytes: file.size,
      alt_en: null,
      alt_ar: null,
      folder,
      created_by: session.userId ?? null,
    });

    return NextResponse.json({ success: true, url });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save uploaded file";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
