"use server";

import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { put, del } from "@vercel/blob";

export async function updateWardrobeItem(
  itemId: number,
  formData: FormData
) {
  const name = formData.get("name");
  const category = formData.get("category");
  const image = formData.get("image");
  const removeImage = formData.get("removeImage") === "true";

  if (removeImage && image instanceof File && image.size > 0) {
    throw new Error(
      "Please choose either to replace or remove the photograph."
    );
  }

  if (typeof name !== "string" || name.trim() === "") {
    throw new Error("Item name is required");
  }

  if (typeof category !== "string" || category.trim() === "") {
    throw new Error("Category is required");
  }

  if (!Number.isSafeInteger(itemId) || itemId <= 0) {
    throw new Error("Invalid wardrobe item ID");
  }

  if (image instanceof File && image.size > 0) {
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ];

    if (!allowedTypes.includes(image.type)) {
      throw new Error(
        "Only JPEG, PNG, WebP and AVIF images are allowed"
      );
    }

    if (image.size > 750 * 1024) {
      throw new Error("Image must be smaller than 750 KB");
    }
  }

  const items = await db.orm.public.WardrobeItem
    .select("id", "userId", "imageUrl")
    .where({ id: itemId })
    .all();

  const item = items[0];

  if (!item) {
    throw new Error("Wardrobe item not found");
  }

  const oldImageUrl = item.imageUrl;
  let newImageUrl = removeImage ? null : oldImageUrl;

  if (image instanceof File && image.size > 0) {
  const blob = await put(
    `wardrobe/${item.userId}/${image.name}`,
    image,
    {
      access: "private",
      addRandomSuffix: true,
    }
  );

  newImageUrl = blob.url;
}

// Attempt to update the wardrobe item in the database

try {
  await db.orm.public.WardrobeItem
    .where({ id: itemId })
    .update({
      name: name.trim(),
      category: category.trim(),
      imageUrl: newImageUrl,
    });
} catch (error) {
  if (newImageUrl && newImageUrl !== oldImageUrl) {
    try {
      await del(newImageUrl);
    } catch (cleanupError) {
      console.error("Image cleanup failed", cleanupError);
    }
  }

  throw error;
}

// If a new image was uploaded and the old image exists, delete the old image

if (oldImageUrl && oldImageUrl !== newImageUrl) {
  try {
    await del(oldImageUrl);
  } catch (error) {
    console.error("Failed to delete original image", error);
  }
}

  redirect("/wardrobe");
}
