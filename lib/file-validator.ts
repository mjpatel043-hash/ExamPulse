// Allowed Academic & Image Extensions
export const ALLOWED_DOCUMENT_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "txt",
  "csv",
  "zip",
] as const;

export const ALLOWED_IMAGE_EXTENSIONS = [
  "jpg",
  "jpeg",
  "png",
  "webp",
] as const;

export const ALLOWED_EXTENSIONS = [
  ...ALLOWED_DOCUMENT_EXTENSIONS,
  ...ALLOWED_IMAGE_EXTENSIONS,
] as const;

export const DANGEROUS_EXTENSIONS = [
  "exe", "bat", "cmd", "sh", "bash", "ps1", "vbs", "js", "mjs", "cjs", "jsx",
  "ts", "tsx", "py", "pyc", "php", "phtml", "rb", "pl", "cgi", "jar", "apk",
  "com", "scr", "pif", "msi", "app", "dmg", "deb", "rpm", "html", "htm", "svg"
];

// File Size Limits
export const MAX_DOCUMENT_SIZE = 25 * 1024 * 1024; // 25 MB
export const MAX_IMAGE_SIZE = 10 * 1024 * 1024;     // 10 MB
export const MAX_IMAGES_LIMIT = 4;                 // Maximum 4 images per upload/request

export type AllowedExtension = (typeof ALLOWED_EXTENSIONS)[number];

/**
 * Extracts clean lowercase extension from filename.
 */
export function getFileExtension(filename: string): string {
  if (!filename || typeof filename !== "string") return "";
  const parts = filename.toLowerCase().trim().split(".");
  return parts.length > 1 ? parts.pop() || "" : "";
}

/**
 * Sanitizes filename to prevent directory traversal and dangerous characters.
 */
export function sanitizeFileName(filename: string): string {
  if (!filename) return "unnamed_file";
  // Remove path separators (prevent path traversal)
  let clean = filename.replace(/[/\\?%*:|"<>]/g, "_").trim();
  // Strip null bytes
  clean = clean.replace(/\0/g, "");
  // Replace spaces and multiple underscores
  clean = clean.replace(/\s+/g, "_").replace(/_+/g, "_");
  // Limit length while preserving extension
  const ext = getFileExtension(clean);
  const base = ext ? clean.slice(0, -(ext.length + 1)) : clean;
  const safeBase = (base || "file").slice(0, 60);
  return ext ? `${safeBase}.${ext}` : safeBase;
}

/**
 * Checks if the file extension is an allowed image.
 */
export function isImageExtension(ext: string): boolean {
  return (ALLOWED_IMAGE_EXTENSIONS as readonly string[]).includes(ext.toLowerCase());
}

/**
 * Checks if the file extension is an allowed academic document.
 */
export function isDocumentExtension(ext: string): boolean {
  return (ALLOWED_DOCUMENT_EXTENSIONS as readonly string[]).includes(ext.toLowerCase());
}

/**
 * Safe MIME type mapping
 */
export const EXTENSION_MIME_MAP: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  txt: "text/plain",
  csv: "text/csv",
  zip: "application/zip",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

/**
 * Resolves standard MIME type safely from extension if browser MIME is missing or generic.
 */
export function resolveSafeMimeType(filename: string, browserMime?: string): string {
  const ext = getFileExtension(filename);
  if (browserMime && browserMime !== "application/octet-stream" && browserMime !== "") {
    return browserMime;
  }
  return EXTENSION_MIME_MAP[ext] || "application/octet-stream";
}

/**
 * Validates magic bytes against known signatures to prevent dangerous disguised executables.
 */
export function verifyBufferMagicBytes(
  buffer: Buffer,
  extension: string
): { valid: boolean; error?: string } {
  if (!buffer || buffer.length === 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }

  // Windows PE Executable check: MZ header (0x4D, 0x5A)
  if (buffer.length >= 2 && buffer[0] === 0x4d && buffer[1] === 0x5a) {
    return { valid: false, error: "File type is not supported." };
  }

  // Linux ELF executable: 0x7F, 'E', 'L', 'F'
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x7f &&
    buffer[1] === 0x45 &&
    buffer[2] === 0x4c &&
    buffer[3] === 0x46
  ) {
    return { valid: false, error: "File type is not supported." };
  }

  const ext = extension.toLowerCase();

  // PDF: %PDF- (0x25, 0x50, 0x44, 0x46)
  if (ext === "pdf") {
    if (buffer.length >= 4) {
      const header = buffer.subarray(0, 4).toString("ascii");
      if (header !== "%PDF") {
        return { valid: false, error: "File appears to be corrupted or not a valid PDF document." };
      }
    }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (ext === "png") {
    if (buffer.length >= 8) {
      if (
        buffer[0] !== 0x89 ||
        buffer[1] !== 0x50 ||
        buffer[2] !== 0x4e ||
        buffer[3] !== 0x47
      ) {
        return { valid: false, error: "File is not a valid PNG image." };
      }
    }
  }

  // JPEG: FF D8 FF
  if (ext === "jpg" || ext === "jpeg") {
    if (buffer.length >= 3) {
      if (buffer[0] !== 0xff || buffer[1] !== 0xd8 || buffer[2] !== 0xff) {
        return { valid: false, error: "File is not a valid JPEG image." };
      }
    }
  }

  // WEBP: RIFF....WEBP
  if (ext === "webp") {
    if (buffer.length >= 12) {
      const riff = buffer.subarray(0, 4).toString("ascii");
      const webp = buffer.subarray(8, 12).toString("ascii");
      if (riff !== "RIFF" || webp !== "WEBP") {
        return { valid: false, error: "File is not a valid WEBP image." };
      }
    }
  }

  // ZIP / DOCX / PPTX / XLSX: PK\x03\x04 or PK\x05\x06 or PK\x07\x08
  if (["zip", "docx", "pptx", "xlsx"].includes(ext)) {
    if (buffer.length >= 4) {
      const isPk = buffer[0] === 0x50 && buffer[1] === 0x4b;
      if (!isPk) {
        return { valid: false, error: `File is not a valid ${ext.toUpperCase()} archive/document.` };
      }
    }
  }

  // Legacy Office (DOC, PPT, XLS): OLE Compound File 0xD0, 0xCF, 0x11, 0xE0
  if (["doc", "ppt", "xls"].includes(ext)) {
    if (buffer.length >= 4) {
      const isOle =
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0;
      // Some simple exports might not be OLE, so allow unless clearly malicious
      if (!isOle && buffer.subarray(0, 4).toString("ascii") === "<htm") {
        return { valid: false, error: "HTML disguised as Office file is not supported." };
      }
    }
  }

  return { valid: true };
}

/**
 * Validates file metadata and size.
 */
export function validateFileMetadata(
  filename: string,
  size: number
): { valid: boolean; error?: string; category: "document" | "image"; extension: string } {
  const ext = getFileExtension(filename);

  if (!ext || !(ALLOWED_EXTENSIONS as readonly string[]).includes(ext)) {
    return {
      valid: false,
      error: "File type is not supported.",
      category: "document",
      extension: ext,
    };
  }

  if (DANGEROUS_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: "File type is not supported.",
      category: "document",
      extension: ext,
    };
  }

  const isImg = isImageExtension(ext);
  const category = isImg ? "image" : "document";
  const maxSize = isImg ? MAX_IMAGE_SIZE : MAX_DOCUMENT_SIZE;

  if (size > maxSize) {
    const maxMb = Math.round(maxSize / (1024 * 1024));
    return {
      valid: false,
      error: `File is too large. Maximum allowed size for ${category}s is ${maxMb}MB.`,
      category,
      extension: ext,
    };
  }

  return {
    valid: true,
    category,
    extension: ext,
  };
}
