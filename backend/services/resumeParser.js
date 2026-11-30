const { PDFParse } = require("pdf-parse");

/**
 * Extract plain text from a PDF buffer.
 * pdf-parse v2 exposes a PDFParse class instead of the old default function.
 */
const extractResumeText = async (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error("Empty PDF file");
  }

  const parser = new PDFParse({ data: buffer });

  try {
    const result = await parser.getText();
    const text = (result?.text || "")
      // pdf-parse appends page separators such as "-- 1 of 2 --".
      .replace(/^--\s*\d+\s+of\s+\d+\s*--\s*$/gim, "")
      // Normalize repeated whitespace/newlines while keeping section breaks readable.
      .replace(/\r\n/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    if (text.length < 30) {
      throw new Error(
        "We couldn't read any text from this PDF. It may be a scanned image — please upload a text-based PDF."
      );
    }

    return text;
  } finally {
    // Release pdf.js resources/memory.
    await parser.destroy().catch(() => {});
  }
};

module.exports = { extractResumeText };
