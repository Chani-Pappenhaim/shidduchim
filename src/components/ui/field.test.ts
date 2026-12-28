import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CheckboxField, type FieldProps, TextField } from "./field";
import { PasswordField } from "./password-field";

const render = <P extends object>(field: FunctionComponent<P>, props: P) => renderToStaticMarkup(createElement(field, props));

describe("form fields", () => {
  it.each([
    ["text", TextField],
    ["password", PasswordField],
  ])("ties the error to the %s field and marks it invalid", (_, Field) => {
    const html = render<FieldProps & { name: string }>(Field, { label: "שם", name: "name", error: ["חסר שם"], hint: "רמז" });
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-describedby="name-message"');
    expect(html).toMatch(/<p id="name-message"[^>]*>חסר שם<\/p>/);
    expect(html).not.toContain("רמז");
  });

  it("ties a hint to a valid field", () => {
    const html = render(TextField, { label: "שם", name: "name", hint: "רמז" });
    expect(html).toContain('aria-describedby="name-message"');
    expect(html).not.toContain("aria-invalid");
  });

  it("points at no message when there is none", () => {
    expect(render(TextField, { label: "שם", name: "name" })).not.toContain("aria-describedby");
  });

  it("marks only required fields", () => {
    expect(render(TextField, { label: "שם", name: "name", required: true })).toContain(" *</span>");
    expect(render(TextField, { label: "שם", name: "name" })).not.toContain(" *</span>");
  });

  it("ties a hint to a checkbox", () => {
    expect(render(CheckboxField, { label: "כן", name: "yes", hint: "רמז" })).toContain('aria-describedby="yes-message"');
  });
});
