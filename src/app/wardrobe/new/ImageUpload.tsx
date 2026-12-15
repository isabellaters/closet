
"use client";

import { useEffect, useState } from "react";

export default function ImageUpload() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      setPreviewUrl(null);
      return;
    }

    if (!file.type.startsWith("image/")) {
      event.target.value = "";
      setPreviewUrl(null);
      return;
    }

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  }

  return (
    <div className="space-y-3">
      <label
        htmlFor="image"
        className="block text-sm font-medium"
      >
        Clothing photo
      </label>

      <input
        id="image"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleImageChange}
        className="block w-full rounded-lg border p-2 text-sm
            file:mr-4 file:rounded-md file:border-0
            file:bg-black file:px-4 file:py-2
            file:font-medium file:text-white
            file:cursor-pointer hover:file:bg-gray-700"
      />

      {previewUrl && (
        <div className="overflow-hidden rounded-xl border">
          {/* A temporary local preview of the selected file */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Selected clothing item preview"
            className="h-64 w-full object-contain"
          />
        </div>
      )}
    </div>
  );
}
