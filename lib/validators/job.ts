import { z } from "zod";

export const createJobSchema = z.object({
  title: z.string().trim().min(1, "职位名称不能为空"),
  description: z.string().trim().min(1, "岗位描述不能为空"),
  requirements: z.string().trim().min(1, "任职要求不能为空"),
  departmentId: z.string().trim().min(1, "请选择部门"),
});

export type JobInput = z.infer<typeof createJobSchema>;
