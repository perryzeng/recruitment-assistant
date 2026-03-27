import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import LoginPage from "../../../app/login/page";

describe("login page", () => {
  it("renders the login form labels", () => {
    const html = renderToStaticMarkup(createElement(LoginPage));

    expect(html).toContain("邮箱");
    expect(html).toContain("密码");
    expect(html).toContain("登录");
  });
});
