import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "招聘助手",
  description: "对齐脑暴原型的招聘工作台，覆盖岗位、简历、AI 面试与谈薪流程。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
