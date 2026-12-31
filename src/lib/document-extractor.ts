
import { extractText } from "unpdf";
import * as mammoth from "mammoth";
import * as XLSX from "xlsx";

const MAX_TEXT_LENGTH = 50000;

export async function extractDocumentText(
  buffer: Buffer,
  fileName: string,
  mimeType: string
) {
  const extension = fileName.split(".").pop()?.toLowerCase();

  let text = "";

  if (mimeType === "application/pdf" || extension === "pdf") {
    const result = await extractText(
      new Uint8Array(buffer),
      { mergePages: true }
    );

    const extractedText: unknown = result.text;
    text = typeof extractedText === "string"
      ? extractedText
      : Array.isArray(extractedText)
        ? extractedText.join("\n")
        : "";
  } else if (
    extension === "docx" ||
    mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {
    const result = await mammoth.extractRawText({ buffer });
    text = result.value;
  } else if (
    extension === "xlsx" ||
    extension === "xls" ||
    mimeType.includes("spreadsheet") ||
    mimeType === "application/vnd.ms-excel"
  ) {
    const workbook = XLSX.read(buffer, {
      type: "buffer",
      sheetRows: 1000,
    });

    text = workbook.SheetNames.slice(0, 10)
      .map((sheetName) => {
        const sheet = workbook.Sheets[sheetName];

        return `Sheet: ${sheetName}\n${XLSX.utils.sheet_to_csv(sheet)}`;
      })
      .join("\n\n");
  } else if (
    extension === "txt" ||
    extension === "csv" ||
    mimeType.startsWith("text/")
  ) {
    text = buffer.toString("utf-8");
  } else {
    throw new Error("This file type does not support text extraction");
  }

  const cleanText = text
    .replace(/\u0000/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleanText) {
    throw new Error(
      "No readable text found. This may be a scanned document."
    );
  }

  return {
    text: cleanText.slice(0, MAX_TEXT_LENGTH),
    truncated: cleanText.length > MAX_TEXT_LENGTH,
  };
}
