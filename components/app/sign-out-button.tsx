"use client";

import { createElement } from "react";
import { signOut } from "next-auth/react";

export function SignOutButton() {
  return createElement(
    "button",
    {
      type: "button",
      className: "secondary-button topbar-ghost-btn",
      onClick: () => signOut({ callbackUrl: "/login" }),
    },
    "退出登录",
  );
}
