import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import { mimeFromFilename, resolveUploadFile } from "@/lib/uploads";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ path: string[] }>;
};

export async function GET(_request: Request, context: RouteContext) {
  const { path: parts } = await context.params;
  const filePath = await resolveUploadFile(parts);

  if (!filePath) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const data = await readFile(filePath);
    const filename = parts[parts.length - 1] ?? "file";
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": mimeFromFilename(filename),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}
