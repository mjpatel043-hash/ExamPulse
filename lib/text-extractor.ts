import mammoth from "mammoth";
import * as xlsx from "xlsx";
import AdmZip from "adm-zip";
// @ts-ignore
import officeParser from "officeparser";

export interface ExtractionResult {
  text: string;
  wordCount: number;
  extractedSheetsCount?: number;
  previewSnippet?: string;
  hasText: boolean;
}

/**
 * Clean and normalize extracted text for revision notes
 */
function cleanExtractedText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/--\s*\d+\s+of\s+\d+\s*--/gi, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n\s*\n+/g, "\n\n")
    .trim();
}

/**
 * Recursively extract text from officeParser content nodes
 */
function extractOfficeContentText(content: any): string {
  if (!content) return "";
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content.map(extractOfficeContentText).filter(Boolean).join("\n");
  }
  if (typeof content === "object") {
    if (content.text) return content.text;
    if (content.children) return extractOfficeContentText(content.children);
  }
  return "";
}

/**
 * Extract using officeParser with explicit fileType hint to avoid buffer autodetection issues
 */
async function parseWithOfficeParser(buffer: Buffer, fileType: string): Promise<string> {
  try {
    const res = await officeParser.parseOffice(buffer, { fileType: fileType as any });
    const text = extractOfficeContentText(res?.content || res);
    return text || "";
  } catch (err) {
    console.warn(`officeParser error for ${fileType}:`, err);
    return "";
  }
}

/**
 * Extract text from PPTX directly using AdmZip slide XML parsing (reliable pure-JS)
 */
function extractFromPptxZip(buffer: Buffer): string {
  try {
    const zip = new AdmZip(buffer);
    const entries = zip.getEntries();
    const slideTexts: string[] = [];

    const slideEntries = entries
      .filter((e) => e.entryName.startsWith("ppt/slides/slide") && e.entryName.endsWith(".xml"))
      .sort((a, b) => a.entryName.localeCompare(b.entryName));

    for (const entry of slideEntries) {
      const xml = zip.readAsText(entry);
      const textMatches = xml.match(/<a:t[^>]*>([^<]+)<\/a:t>/g);
      if (textMatches) {
        const slideText = textMatches
          .map((m) => m.replace(/<[^>]+>/g, "").trim())
          .filter((t) => t.length > 0)
          .join(" ");
        if (slideText) {
          slideTexts.push(slideText);
        }
      }
    }

    return slideTexts.join("\n\n");
  } catch (err) {
    console.warn("PPTX zip extract fallback error:", err);
    return "";
  }
}

/**
 * Universal In-Process Document Text Extractor
 */
export async function extractTextFromBuffer(
  buffer: Buffer,
  extension: string,
  filename: string
): Promise<ExtractionResult> {
  const ext = extension.toLowerCase();
  let rawText = "";

  try {
    // 1. Plain Text, CSV, Markdown
    if (["txt", "csv", "md", "rtf"].includes(ext)) {
      rawText = buffer.toString("utf-8");
    }

    // 2. Microsoft Word (.docx)
    else if (ext === "docx") {
      try {
        const result = await mammoth.extractRawText({ buffer });
        rawText = result.value || "";
      } catch (mammothErr) {
        console.warn("Mammoth extraction warning:", mammothErr);
        rawText = await parseWithOfficeParser(buffer, "docx");
      }
    }

    // 3. Adobe PDF (.pdf)
    else if (ext === "pdf") {
      try {
        const { PDFParse } = await import("pdf-parse");
        const parser = new PDFParse({ data: buffer });
        const res = await parser.getText();
        rawText = res?.text || "";
      } catch (pdfErr) {
        console.warn("PDFParse extraction warning:", pdfErr);
        rawText = await parseWithOfficeParser(buffer, "pdf");
      }
    }

    // 4. Excel Spreadsheets (.xlsx, .xls)
    else if (["xlsx", "xls"].includes(ext)) {
      try {
        const workbook = xlsx.read(buffer, { type: "buffer" });
        const textParts: string[] = [];
        for (const sheetName of workbook.SheetNames) {
          const worksheet = workbook.Sheets[sheetName];
          if (worksheet) {
            const csv = xlsx.utils.sheet_to_csv(worksheet);
            if (csv.trim()) {
              textParts.push(`--- Sheet: ${sheetName} ---\n${csv}`);
            }
          }
        }
        rawText = textParts.join("\n\n");
      } catch (xlsxErr) {
        console.warn("XLSX extraction warning:", xlsxErr);
      }
    }

    // 5. PowerPoint Presentations (.pptx, .ppt)
    else if (["pptx", "ppt"].includes(ext)) {
      if (ext === "pptx") {
        rawText = extractFromPptxZip(buffer);
      }
      if (!rawText.trim()) {
        rawText = await parseWithOfficeParser(buffer, ext);
      }
    }

    // 6. Legacy Word (.doc)
    else if (ext === "doc") {
      rawText = await parseWithOfficeParser(buffer, "doc");
    }

    // 7. Zip Archives (.zip)
    else if (ext === "zip") {
      try {
        const zip = new AdmZip(buffer);
        const entries = zip.getEntries();
        const zipParts: string[] = [
          `Archive "${filename}" Contents (${entries.length} files):`,
        ];

        const fileList = entries
          .map((e) => `• ${e.entryName} (${Math.round(e.header.size / 1024)} KB)`)
          .slice(0, 30);
        zipParts.push(fileList.join("\n"));

        for (const entry of entries) {
          if (!entry.isDirectory) {
            const entryExt = entry.entryName.split(".").pop()?.toLowerCase();
            if (["txt", "md", "csv"].includes(entryExt || "")) {
              const content = zip.readAsText(entry);
              if (content.trim()) {
                zipParts.push(
                  `\n--- File: ${entry.entryName} ---\n${content.slice(0, 3000)}`
                );
              }
            }
          }
        }
        rawText = zipParts.join("\n");
      } catch (zipErr) {
        console.warn("ZIP extraction warning:", zipErr);
      }
    }

    // 8. Images (JPG, JPEG, PNG, WEBP)
    else if (["jpg", "jpeg", "png", "webp"].includes(ext)) {
      rawText = `[Study Image: ${filename}]`;
    }
  } catch (err) {
    console.error(`Error in text extraction for ${filename}:`, err);
  }

  const cleaned = cleanExtractedText(rawText);
  const words = cleaned ? cleaned.split(/\s+/).filter((w) => w.length > 0) : [];

  return {
    text: cleaned,
    wordCount: words.length,
    previewSnippet: cleaned.slice(0, 300),
    hasText: words.length >= 2,
  };
}
