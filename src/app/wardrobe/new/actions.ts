"use server";

import { redirect } from "next/navigation";
import { db } from "@/prisma/db";
import { put, del } from "@vercel/blob";

export async function createWardrobeItem(formData: FormData) {
  const name = formData.get("name");
  const category = formData.get("category");
  const image = formData.get("image");

  // Validate item name
  if (typeof name !== "string" || name.trim() === "") {
    throw new Error("Item name is required");
  }

  // Validate category
  if (typeof category !== "string" || category.trim() === "") {
    throw new Error("Category is required");
  }

  // Validate image
  if (image instanceof File && image.size > 0) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(image.type)) {
      throw new Error("Only JPEG, PNG, WebP and AVIF images are allowed");
    }

    if (image.size > 750 * 1024) {
      throw new Error("Image must be smaller than 750 KB");
    }
  }

  // Retrieve or create the development user
  const devUser = await db.orm.public.User.upsert({
    create: {
      email: "dev@closet.local",
      name: "Dev User",
    },
    update: {
      name: "Dev User",
    },
    conflictOn: {
      email: "dev@closet.local",
    },
  });

  // Upload image to Vercel Blob
  let imageUrl: string | null = null;

  if (image instanceof File && image.size > 0) {
    const blob = await put(
      `wardrobe/${devUser.id}/${image.name}`,
      image,
      {
        access: "private",
        addRandomSuffix: true,
      }
    );

    imageUrl = blob.url;
  }

  // Save wardrobe item to PostgreSQL
  try{
    await db.orm.public.WardrobeItem.create({
      userId: devUser.id,
      name: name.trim(),
      category: category.trim(),
      imageUrl,
  });
  } catch (error) {
    // Remove uploaded image if database operation fails
    if (imageUrl) {
      try{
        await del(imageUrl);
      } catch (cleanupError) {
        console.error("Image cleanup failed:", cleanupError);
      }
    }
    throw error;
  }

  //Return to wardrobe page
  redirect("/wardrobe");
}