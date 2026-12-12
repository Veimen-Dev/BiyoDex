import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_IMAGE_SIZE = 8 * 1024 * 1024;

export async function POST(request: Request) {
  const actor = await getAdminSession();
  if (!actor) return NextResponse.json({ error: "Admin access required." }, { status: 401 });

  let body: HandleUploadBody;
  try {
    body = await request.json() as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  try {
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        let kind: "profile" | "album" = "album";
        try {
          const parsed = JSON.parse(clientPayload ?? "{}") as { kind?: string };
          if (parsed.kind === "profile") kind = "profile";
        } catch { /* use album as the safe default */ }

        const safePath = pathname.replace(/[^a-zA-Z0-9._/-]/g, "-").slice(-180);
        return {
          allowedContentTypes: IMAGE_TYPES,
          maximumSizeInBytes: MAX_IMAGE_SIZE,
          addRandomSuffix: true,
          tokenPayload: JSON.stringify({ adminId: actor.id, kind, safePath }),
        };
      },
      onUploadCompleted: async ({ blob, tokenPayload }) => {
        const payload = JSON.parse(tokenPayload ?? "{}") as { adminId?: string };
        if (payload.adminId !== actor.id || !blob.url.startsWith("https://")) {
          throw new Error("Upload authorization could not be confirmed.");
        }
      },
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Admin image upload failed", error);
    return NextResponse.json({ error: "Image upload failed. Check the file type and size, then retry." }, { status: 400 });
  }
}
