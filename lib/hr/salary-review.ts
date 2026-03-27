export function buildSalaryReviewContent(input: {
  currentSalary: string;
  expectedSalary: string;
  proposedOffer: string;
  decision: string;
  summary: string;
}) {
  return [
    `当前薪资：${input.currentSalary}`,
    `期望薪资：${input.expectedSalary}`,
    `建议 Offer：${input.proposedOffer}`,
    `结论：${input.decision}`,
    `综合印象：${input.summary}`,
  ].join("\n");
}

export function parseSalaryReviewContent(content: string) {
  const parsed = {
    currentSalary: "",
    expectedSalary: "",
    proposedOffer: "",
    decision: "",
    summary: "",
  };

  for (const line of content.split("\n")) {
    if (line.startsWith("当前薪资：")) {
      parsed.currentSalary = line.slice("当前薪资：".length).trim();
    } else if (line.startsWith("期望薪资：")) {
      parsed.expectedSalary = line.slice("期望薪资：".length).trim();
    } else if (line.startsWith("建议 Offer：")) {
      parsed.proposedOffer = line.slice("建议 Offer：".length).trim();
    } else if (line.startsWith("结论：")) {
      parsed.decision = line.slice("结论：".length).trim();
    } else if (line.startsWith("综合印象：")) {
      parsed.summary = line.slice("综合印象：".length).trim();
    }
  }

  return parsed;
}

export function parseSalaryAmount(value: string) {
  const normalized = value.trim();
  const match = normalized.match(/(\d+(?:\.\d+)?)/);

  if (!match) {
    return null;
  }

  const number = Number(match[1]);

  if (!Number.isFinite(number)) {
    return null;
  }

  return /k/i.test(normalized) ? number * 1000 : number;
}
