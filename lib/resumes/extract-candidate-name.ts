type ExtractCandidateNameInput = {
  fallbackName: string;
  resumeText: string;
};

const CHINESE_NAME_PATTERN = /^[\u4e00-\u9fa5·]{2,5}$/;
const ENGLISH_NAME_PATTERN =
  /^[A-Za-z][A-Za-z.'-]{0,19}(?:\s+[A-Za-z][A-Za-z.'-]{0,19}){1,2}$/;

const NOISE_PATTERNS = [
  "简历",
  "工程师",
  "开发",
  "前端",
  "后端",
  "产品",
  "设计",
  "运营",
  "工作经验",
  "工作",
  "电话",
  "手机",
  "邮箱",
  "微信",
  "学历",
  "年龄",
  "求职",
  "期望",
  "现居",
  "个人信息",
  "近期",
  "荣誉",
  "项目",
  "经历",
  "内容",
  "教育",
  "技能",
  "男",
  "女",
] as const;

function sanitizeLine(line: string) {
  return line.replace(/\s+/g, " ").trim();
}

function looksLikeNoise(value: string) {
  return NOISE_PATTERNS.some((pattern) => value.includes(pattern));
}

function isPlausibleName(value: string) {
  if (value.length < 2 || value.length > 40 || looksLikeNoise(value)) {
    return false;
  }

  return CHINESE_NAME_PATTERN.test(value) || ENGLISH_NAME_PATTERN.test(value);
}

function extractNamedField(line: string) {
  const match = line.match(/^(?:姓名|Name)[:：\s]+(.+)$/i);

  if (!match) {
    return null;
  }

  const candidate = sanitizeLine(match[1]);
  return isPlausibleName(candidate) ? candidate : null;
}

export function extractCandidateName({
  fallbackName,
  resumeText,
}: ExtractCandidateNameInput): string {
  const normalizedFallback = sanitizeLine(fallbackName) || "候选人";
  const lines = resumeText
    .split(/\r?\n/)
    .map(sanitizeLine)
    .filter(Boolean)
    .slice(0, 12);

  for (const line of lines) {
    const namedField = extractNamedField(line);

    if (namedField) {
      return namedField;
    }
  }

  for (const line of lines) {
    if (isPlausibleName(line)) {
      return line;
    }
  }

  return normalizedFallback;
}
