import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import { getData as getPdfWorkerData } from "pdf-parse/worker";

export type ResumeFileType = "PDF" | "DOCX" | "JPG" | "PNG";

export function fileTypeFromName(fileName: string): ResumeFileType {
  const ext = fileName.split(".").pop()?.toLowerCase();

  if (ext === "pdf") {
    return "PDF";
  }

  if (ext === "docx") {
    return "DOCX";
  }

  if (ext === "jpg" || ext === "jpeg") {
    return "JPG";
  }

  if (ext === "png") {
    return "PNG";
  }

  throw new Error("Unsupported file type");
}

export async function extractText(
  fileType: Extract<ResumeFileType, "PDF" | "DOCX">,
  buffer: Buffer,
): Promise<string> {
  if (fileType === "PDF") {
    PDFParse.setWorker(getPdfWorkerData());
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      return result.text.trim();
    } finally {
      await parser.destroy();
    }
  }

  const result = await mammoth.extractRawText({ buffer });
  return result.value.trim();
}
