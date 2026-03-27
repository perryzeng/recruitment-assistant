import type { Prisma } from "@prisma/client";

export function buildJobSearchWhere(
  query: string,
): Prisma.JobWhereInput | undefined {
  const keyword = query.trim();

  if (!keyword) {
    return undefined;
  }

  return {
    OR: [
      {
        title: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        description: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        department: {
          name: {
            contains: keyword,
            mode: "insensitive",
          },
        },
      },
      {
        resumes: {
          some: {
            candidateName: {
              contains: keyword,
              mode: "insensitive",
            },
          },
        },
      },
    ],
  };
}
