import { createElement } from "react";
import { LoginForm } from "../../components/auth/login-form";

export default function LoginPage() {
  return createElement(
    "main",
    { className: "auth-shell" },
    createElement(
      "section",
      { className: "auth-card" },
      createElement("p", { className: "eyebrow" }, "招聘助手"),
      createElement("h1", null, "登录"),
      createElement(LoginForm),
    ),
  );
}
