import { NextResponse } from "next/server";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: Request) {
  try {
    const apiKey = process.env.IMGBB_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          message:
            "ImgBB is not configured yet. Add IMGBB_API_KEY to pixelmart/.env.local and restart the dev server.",
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPG, PNG, WEBP, or GIF images are allowed.",
        },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Image size must be smaller than 10 MB." },
        { status: 400 }
      );
    }

    const base64Image = Buffer.from(await file.arrayBuffer()).toString("base64");

    const imgbbForm = new FormData();
    imgbbForm.append("image", base64Image);

    const imgbbRes = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        body: imgbbForm,
      }
    );

    const body = await imgbbRes.json().catch(() => null);

    if (!imgbbRes.ok || !body?.success || !body?.data?.url) {
      const imgbbMessage =
        body?.error?.message ||
        (imgbbRes.status === 400 || imgbbRes.status === 401
          ? "ImgBB rejected the API key. Please check IMGBB_API_KEY."
          : "Failed to upload image to ImgBB. Please try again.");

      return NextResponse.json(
        { success: false, message: imgbbMessage },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      url: body.data.url as string,
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Image upload failed. Please try again." },
      { status: 500 }
    );
  }
}
