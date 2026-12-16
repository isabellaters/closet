
"use server";

import { revalidatePath } from "next/cache";
import { del } from "@vercel/blob";
import { db } from "@/prisma/db";

export async function deleteWardrobeItem(itemId: number) {
  // Validate item ID
  if (!Number.isSafeInteger(itemId) || itemId <= 0) {
    throw new Error("Invalid item ID");
  }

  // Retrieve the item and its image URL
  const items = await db.orm.public.WardrobeItem
    .select("id", "imageUrl")
    .where({ id: itemId })
    .all();

  const item = items[0];

  // Check that the item exists
  if (!item) {
    throw new Error("Wardrobe item not found");
  }

  // Delete the database record
  await db.orm.public.WardrobeItem
    .where({ id: itemId })
    .delete();

  // Delete the associated image from Vercel Blob
  if (item.imageUrl) {
    try {
      await del(item.imageUrl);
    } catch (error) {
      console.error("Failed to delete wardrobe image", error);
    }
  }

  // Refresh the wardrobe page
  revalidatePath("/wardrobe");
}
