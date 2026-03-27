import { createElement } from "react";

export function NavigationPlaceholderPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return createElement(
    "main",
    { className: "prototype-page" },
    createElement(
      "section",
      { className: "prototype-header-card" },
      createElement(
        "div",
        null,
        createElement("div", { className: "prototype-title" }, title),
        createElement("p", { className: "prototype-subtitle" }, description),
      ),
      createElement(
        "div",
        { className: "prototype-header-actions" },
        createElement("span", { className: "neutral-tag" }, "功能建设中"),
      ),
    ),
  );
}
