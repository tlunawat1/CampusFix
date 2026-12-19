import { render, screen } from "@testing-library/react";
import { FluentProvider, webLightTheme } from "@fluentui/react-components";
import { describe, expect, it } from "vitest";
import { PriorityBadge } from "../components/PriorityBadge";

describe("PriorityBadge", () => {
  it("shows score and band", () => {
    render(<FluentProvider theme={webLightTheme}><PriorityBadge priority={{ severity: 50, safetyImpact: 45, age: 13, total: 108, band: "Critical" }} /></FluentProvider>);
    expect(screen.getByText("108")).toBeInTheDocument();
    expect(screen.getByText(/Critical/)).toBeInTheDocument();
  });
});
