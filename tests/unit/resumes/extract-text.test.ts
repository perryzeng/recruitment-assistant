import { beforeEach, describe, expect, it, vi } from "vitest";

const { setWorkerMock, getPdfWorkerDataMock, getTextMock, destroyMock, PDFParseMock, extractRawTextMock } =
  vi.hoisted(() => ({
    setWorkerMock: vi.fn(),
    getPdfWorkerDataMock: vi.fn(() => "data:worker"),
    getTextMock: vi.fn(),
    destroyMock: vi.fn(),
    PDFParseMock: vi.fn(function thisPdfParse() {
      return {
        getText: getTextMock,
        destroy: destroyMock,
      };
    }),
    extractRawTextMock: vi.fn(),
  }));

vi.mock("pdf-parse", () => ({
  PDFParse: Object.assign(PDFParseMock, {
    setWorker: setWorkerMock,
  }),
}));

vi.mock("pdf-parse/worker", () => ({
  getData: getPdfWorkerDataMock,
}));

vi.mock("mammoth", () => ({
  default: {
    extractRawText: extractRawTextMock,
  },
}));

import { extractText, fileTypeFromName } from "../../../lib/resumes/extract-text";

describe("fileTypeFromName", () => {
  it("maps supported extensions", () => {
    expect(fileTypeFromName("resume.pdf")).toBe("PDF");
    expect(fileTypeFromName("resume.docx")).toBe("DOCX");
    expect(fileTypeFromName("resume.png")).toBe("PNG");
  });
});

describe("extractText", () => {
  beforeEach(() => {
    setWorkerMock.mockClear();
    getPdfWorkerDataMock.mockClear();
    PDFParseMock.mockClear();
    getTextMock.mockReset();
    destroyMock.mockReset();
    extractRawTextMock.mockReset();
  });

  it("extracts text from pdf pages via pdf-parse", async () => {
    getTextMock.mockResolvedValue({
      text: "第一页 内容\n第二页 内容",
    });
    destroyMock.mockResolvedValue(undefined);

    await expect(extractText("PDF", Buffer.from("fake"))).resolves.toBe(
      "第一页 内容\n第二页 内容",
    );

    expect(getPdfWorkerDataMock).toHaveBeenCalledTimes(1);
    expect(setWorkerMock).toHaveBeenCalledWith("data:worker");
    expect(PDFParseMock).toHaveBeenCalledWith({
      data: Buffer.from("fake"),
    });
    expect(destroyMock).toHaveBeenCalledTimes(1);
  });

  it("extracts text from docx via mammoth", async () => {
    extractRawTextMock.mockResolvedValue({
      value: "DOCX 文本",
    });

    await expect(extractText("DOCX", Buffer.from("fake"))).resolves.toBe(
      "DOCX 文本",
    );
  });
});
