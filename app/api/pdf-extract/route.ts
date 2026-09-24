import { NextRequest, NextResponse } from "next/server";
import { execFile } from "child_process";
import fs from "fs";
import path from "path";
import os from "os";

function runNodeWorker(filePath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const workerScript = path.join(process.cwd(), "lib", "extract-worker.js");
    const nodeBin = process.execPath || "node";

    execFile(
      nodeBin,
      [workerScript, filePath],
      { maxBuffer: 10 * 1024 * 1024, timeout: 15000 },
      (err, stdout, stderr) => {
        if (err) {
          console.error("Worker error:", err, stderr);
          return reject(err);
        }
        resolve(stdout || "");
      }
    );
  });
}

export async function POST(req: NextRequest) {
  let tempFilePath = "";
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided for upload." }, { status: 400 });
    }

    const filename = file.name || "document.pdf";
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Save to temp file with original extension so worker knows format
    const tempDir = os.tmpdir();
    const uniqueName = `sprint_upload_${Date.now()}_${path.basename(filename)}`;
    tempFilePath = path.join(tempDir, uniqueName);
    fs.writeFileSync(tempFilePath, buffer);

    // Run isolated worker
    let extractedText = await runNodeWorker(tempFilePath);

    // Clean up extracted text
    extractedText = (extractedText || "")
      .replace(/--\s*\d+\s+of\s+\d+\s*--/gi, "")
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n\s*\n+/g, "\n\n")
      .trim();

    const words = extractedText.split(/\s+/).filter((w) => w.length > 0);
    const nonNumberWords = words.filter((w) => !/^\d+$/.test(w));

    if (nonNumberWords.length < 8 || extractedText.length < 25) {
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
      extractedText,
      wordCount: words.length,
      fileType: filename.split(".").pop() || "doc",
    });
  } catch (err: any) {
    console.error("Universal Document Extract Route Error:", err);
    return NextResponse.json(
      {
        error:
          "Unable to read this file. You can copy the text directly and paste it into Tab 1 (Paste Notes)!",
        details: err?.message,
      },
      { status: 500 }
    );
  } finally {
    if (tempFilePath && fs.existsSync(tempFilePath)) {
      try {
        fs.unlinkSync(tempFilePath);
      } catch {}
    }
  }
}
