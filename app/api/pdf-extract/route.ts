import { NextRequest, NextResponse } from "next/server";
import {
  getFileExtension,
  sanitizeFileName,
  validateFileMetadata,
  verifyBufferMagicBytes,
} from "@/lib/file-validator";
import { extractTextFromBuffer } from "@/lib/text-extractor";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided for upload." },
        { status: 400 }
      );
    }

    const filename = sanitizeFileName(file.name || "document.pdf");
    const ext = getFileExtension(filename);

    const check = validateFileMetadata(filename, file.size);
    if (!check.valid) {
      return NextResponse.json(
        { error: check.error || "File type is not supported." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const magicCheck = verifyBufferMagicBytes(buffer, ext);
    if (!magicCheck.valid) {
      return NextResponse.json(
        { error: magicCheck.error || "File type is not supported." },
        { status: 400 }
      );
    }

    const extraction = await extractTextFromBuffer(buffer, ext, filename);

    if (!extraction.hasText || extraction.wordCount < 5) {
      return NextResponse.json(
        {
          error:
            "Could not detect readable text in this file. If it is an image scan, please copy the syllabus text and paste it into Tab 1 (Paste Notes)!",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      success: true,
      filename,
      extractedText: extraction.text,
      wordCount: extraction.wordCount,
      fileType: ext || "doc",
    });
  } catch (err: any) {
    console.error("Universal Document Extract Route Error:", err);
    return NextResponse.json(
      {
        error:
          "Unable to read this file. You can copy the text directly and paste it into Tab 1 (Paste Notes)!",
      },
      { status: 500 }
    );
  }
}
