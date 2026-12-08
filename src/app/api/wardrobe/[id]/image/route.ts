
import { get } from "@vercel/blob";
import { db } from "@/prisma/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  // Restrict this temporary route to local development
  if (process.env.NODE_ENV !== "development") {
    return new Response("Not found", { status: 404 });
  }

  const { id } = await params;
  const itemId = Number(id);

  // Validate the wardrobe item ID
  if (!Number.isSafeInteger(itemId) || itemId <= 0) {
    return new Response("Invalid item ID", { status: 400 });
  }

  try {
    // Retrieve the image URL from PostgreSQL
    const items = await db.orm.public.WardrobeItem
      .select("id", "imageUrl")
      .where({ id: itemId })
      .all();

    const item = items[0];

    if (!item?.imageUrl) {
      return new Response("Image not found", { status: 404 });
    }

    // Retrieve the private image from Vercel Blob
    const result = await get(item.imageUrl, {
      access: "private",
    });

    if (result?.statusCode !== 200) {
      return new Response("Image not found", { status: 404 });
    }

    // Return the image to the browser
    return new Response(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Failed to retrieve image", error);

    return new Response("Failed to retrieve image", {
      status: 500,
    });
  }
}
