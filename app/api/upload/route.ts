import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import {
  ALLOWED_EXTENSIONS,
  ALLOWED_IMAGE_EXTENSIONS,
  MAX_DOCUMENT_SIZE,
  MAX_IMAGE_SIZE,
  MAX_IMAGES_LIMIT,
  getFileExtension,
  isImageExtension,
  resolveSafeMimeType,
  sanitizeFileName,
  validateFileMetadata,
  verifyBufferMagicBytes,
} from "@/lib/file-validator";
import { extractTextFromBuffer } from "@/lib/text-extractor";
import { UploadedFileRecord } from "@/lib/types";

// Maximum 25MB body size allowed on Next.js Edge / Node server
export const dynamic = "force-dynamic";

/**
 * GET /api/upload
 * Diagnostics and storage configuration status
 */
export async function GET() {
  const hasBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const storageRequired = process.env.STORAGE_REQUIRED === "true";

  return NextResponse.json({
    status: "ok",
    storageConfigured: hasBlobToken,
    storageProvider: hasBlobToken ? "vercel-blob" : "local-persistent",
    storageRequired,
    limits: {
      maxDocumentSizeBytes: MAX_DOCUMENT_SIZE,
      maxDocumentSizeMB: 25,
      maxImageSizeBytes: MAX_IMAGE_SIZE,
      maxImageSizeMB: 10,
      maxImagesLimit: MAX_IMAGES_LIMIT,
    },
    allowedExtensions: ALLOWED_EXTENSIONS,
  });
}

/**
 * POST /api/upload
 * Robust, Vercel-compatible file & image upload handler
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    // Collect all files from formData
    const rawFiles: File[] = [];
    const filesParam = formData.getAll("files");
    const singleFile = formData.get("file");

    if (filesParam && filesParam.length > 0) {
      for (const item of filesParam) {
        if (item instanceof File) {
          rawFiles.push(item);
        }
      }
    } else if (singleFile instanceof File) {
      rawFiles.push(singleFile);
    }

    if (rawFiles.length === 0) {
      return NextResponse.json(
        { error: "No files provided for upload." },
        { status: 400 }
      );
    }

    // 1. Separate documents & images to enforce image limit
    const imageFiles: File[] = [];
    const docFiles: File[] = [];

    for (const f of rawFiles) {
      const ext = getFileExtension(f.name);
      if (isImageExtension(ext)) {
        imageFiles.push(f);
      } else {
        docFiles.push(f);
      }
    }

    // Enforce Rule: Maximum 4 images per upload/request
    if (imageFiles.length > MAX_IMAGES_LIMIT) {
      return NextResponse.json(
        {
          error: "You can upload a maximum of 4 images at a time.",
          maxImagesLimit: MAX_IMAGES_LIMIT,
          receivedImages: imageFiles.length,
        },
        { status: 400 }
      );
    }

    // Check storage configuration
    const hasBlobToken = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
    const storageRequired = process.env.STORAGE_REQUIRED === "true";

    if (storageRequired && !hasBlobToken) {
      return NextResponse.json(
        {
          error: "Storage is not configured. Please check the server configuration.",
        },
        { status: 503 }
      );
    }

    const uploadedResults: UploadedFileRecord[] = [];

    for (const file of rawFiles) {
      const originalName = file.name || "unnamed";
      const sanitized = sanitizeFileName(originalName);
      const ext = getFileExtension(sanitized);

      // Validate metadata & size
      const metaCheck = validateFileMetadata(sanitized, file.size);
      if (!metaCheck.valid) {
        return NextResponse.json(
          {
            error: metaCheck.error || "File type is not supported.",
            filename: originalName,
          },
          { status: 400 }
        );
      }

      // Convert to buffer
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      // Validate magic bytes safely (do not reject simply because browser MIME is unusual)
      const magicCheck = verifyBufferMagicBytes(buffer, ext);
      if (!magicCheck.valid) {
        return NextResponse.json(
          {
            error: magicCheck.error || "File type is not supported.",
            filename: originalName,
          },
          { status: 400 }
        );
      }

      const mimeType = resolveSafeMimeType(sanitized, file.type);
      const isImg = isImageExtension(ext);
      const fileId = `file_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      let finalUrl = "";
      let previewUrl = "";
      let storageProvider: "vercel-blob" | "local-persistent" = "local-persistent";

      // If Vercel Blob is configured with token, upload directly to Vercel Blob
      if (hasBlobToken) {
        try {
          const blobPath = `exampulse/${fileId}_${sanitized}`;
          const blob = await put(blobPath, buffer, {
            access: "public",
            contentType: mimeType,
          });
          finalUrl = blob.url;
          if (isImg) {
            previewUrl = blob.url;
          }
          storageProvider = "vercel-blob";
        } catch (blobErr: any) {
          console.error("Vercel Blob put error:", blobErr);
          // If storage upload fails when token is invalid
          return NextResponse.json(
            {
              error: "Storage is not configured. Please check the server configuration.",
              details: blobErr?.message,
            },
            { status: 500 }
          );
        }
      }

      // Fallback or companion data URL preview
      const base64Data = buffer.toString("base64");
      const dataUrl = `data:${mimeType};base64,${base64Data}`;

      if (!finalUrl) {
        finalUrl = dataUrl;
      }
      if (isImg && !previewUrl) {
        previewUrl = dataUrl;
      }

      // Extract text content for academic study files
      let extractedText = "";
      let wordCount = 0;

      if (!isImg) {
        const extraction = await extractTextFromBuffer(buffer, ext, sanitized);
        extractedText = extraction.text;
        wordCount = extraction.wordCount;
      }

      const record: UploadedFileRecord = {
        id: fileId,
        name: sanitized,
        originalName,
        size: file.size,
        type: ext,
        mimeType,
        category: isImg ? "image" : "document",
        url: finalUrl,
        previewUrl,
        uploadedAt: Date.now(),
        status: "uploaded",
        progress: 100,
        extractedText,
        wordCount,
        storageProvider,
      };

      uploadedResults.push(record);
    }

    return NextResponse.json({
      success: true,
      message: "Upload successful ✓",
      files: uploadedResults,
    });
  } catch (err: any) {
    console.error("Upload API Error:", err);
    return NextResponse.json(
      {
        error: "Upload failed. Please try again.",
        details: err?.message || String(err),
      },
      { status: 500 }
    );
  }
}
