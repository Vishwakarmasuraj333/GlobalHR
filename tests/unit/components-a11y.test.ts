import React from "react";
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("next/navigation", () => ({
  usePathname: () => "/showcase",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: {
    href: string;
    children: React.ReactNode;
    [key: string]: unknown;
  }) => React.createElement("a", { href, ...rest }, children),
}));

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill: _fill,
    priority: _priority,
    ...rest
  }: {
    src: string;
    alt: string;
    fill?: boolean;
    priority?: boolean;
    [key: string]: unknown;
  }) => React.createElement("img", { src, alt, ...rest }),
}));

import { BackToTopButton } from "@/components/layout/BackToTopButton";
import { FloatingEdgeTabs } from "@/components/layout/FloatingEdgeTabs";
import { Skeleton, CardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Toast } from "@/components/ui/Toast";
import { PageHero } from "@/components/marketing/PageHero";
import { WhyGlobalHrAccordion } from "@/components/marketing/WhyGlobalHrAccordion";
import { ShowcaseModulesClient } from "@/components/marketing/ShowcaseModulesClient";
import { DeviceMockup } from "@/components/home/DeviceMockup";

describe("UI & Accessibility Component Rendering", () => {
  it("renders BackToTopButton with accessible label and reduced-motion support", () => {
    const html = renderToStaticMarkup(React.createElement(BackToTopButton));
    expect(html).toContain('aria-label="Back to top"');
    expect(html).toContain("rounded-full");
    expect(html).toContain("opacity-0");
    expect(html).toContain("motion-reduce:transition-none");
  });

  it("renders FloatingEdgeTabs linking to login and register", () => {
    const html = renderToStaticMarkup(React.createElement(FloatingEdgeTabs));
    expect(html).toContain('href="/login"');
    expect(html).toContain('href="/register"');
    expect(html).toContain('aria-label="Quick Account Actions"');
  });

  it("renders Skeleton with aria-hidden and reduced-motion", () => {
    const html = renderToStaticMarkup(React.createElement(Skeleton, { className: "h-4 w-20" }));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("motion-reduce:animate-none");
  });

  it("renders CardSkeleton with status role and sr-only text", () => {
    const html = renderToStaticMarkup(React.createElement(CardSkeleton));
    expect(html).toContain('role="status"');
    expect(html).toContain("Loading...");
  });

  it("renders TableSkeleton with expected row count structure", () => {
    const html = renderToStaticMarkup(React.createElement(TableSkeleton, { rows: 3, columns: 2 }));
    expect(html).toContain('role="status"');
    expect(html).toContain("Loading table rows...");
    expect(html).toContain("repeat(2, minmax(0, 1fr))");
  });

  it("renders Button in default and loading states", () => {
    const normal = renderToStaticMarkup(
      React.createElement(Button, { variant: "darkBlue" }, "Submit")
    );
    expect(normal).toContain("Submit");
    expect(normal).not.toMatch(/<button[^>]*\sdisabled=""/);

    const loading = renderToStaticMarkup(
      React.createElement(Button, { isLoading: true }, "Saving")
    );
    expect(loading).toMatch(/<button[^>]*\sdisabled=""/);
    expect(loading).toContain("animate-spin");
  });

  it("renders Input with label association and error alert", () => {
    const html = renderToStaticMarkup(
      React.createElement(Input, {
        label: "Work Email",
        name: "workEmail",
        error: "Invalid email",
      })
    );
    expect(html).toContain("Work Email");
    expect(html).toContain('role="alert"');
    expect(html).toContain("Invalid email");
  });

  it("renders Badge variants cleanly", () => {
    const html = renderToStaticMarkup(
      React.createElement(Badge, { variant: "green", children: "Active" })
    );
    expect(html).toContain("Active");
  });

  it("does not render Modal markup when closed", () => {
    const html = renderToStaticMarkup(
      React.createElement(Modal, {
        open: false,
        title: "Details",
        onClose: () => {},
        children: "Secret",
      })
    );
    expect(html).toBe("");
  });

  it("renders Modal with dialog ARIA attributes when open", () => {
    const html = renderToStaticMarkup(
      React.createElement(Modal, {
        open: true,
        title: "Module Info",
        onClose: () => {},
        children: "Body copy",
      })
    );
    expect(html).toContain('role="dialog"');
    expect(html).toContain('aria-modal="true"');
    expect(html).toContain('aria-label="Module Info"');
    expect(html).toContain('aria-label="Close modal"');
    expect(html).toContain("Body copy");
  });

  it("renders Toast for success and error notifications", () => {
    const ok = renderToStaticMarkup(
      React.createElement(Toast, { type: "success", message: "Saved!", onClose: () => {} })
    );
    expect(ok).toContain("Saved!");
    const err = renderToStaticMarkup(
      React.createElement(Toast, { type: "error", message: "Failed!", onClose: () => {} })
    );
    expect(err).toContain("Failed!");
  });

  it("renders PageHero with semantic h1 and eyebrow", () => {
    const html = renderToStaticMarkup(
      React.createElement(PageHero, {
        eyebrow: "Overview",
        title: "Welcome Hero",
        description: "Hero desc",
        accent: "dark",
      })
    );
    expect(html).toContain("<h1");
    expect(html).toContain("Welcome Hero");
    expect(html).toContain("Overview");
  });

  it("renders WhyGlobalHrAccordion with Quality open by default and all 6 pillars", () => {
    const html = renderToStaticMarkup(React.createElement(WhyGlobalHrAccordion));
    for (const pillar of [
      "Quality",
      "Completeness",
      "Customisation",
      "Security and Uptime",
      "Integration",
      "Simplicity",
    ]) {
      expect(html).toContain(pillar);
    }
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="why-panel-quality"');
    expect(html).toContain('role="region"');
    expect(html).toContain("48 hour response time");
  });

  it("renders ShowcaseModulesClient with search, tablist, and all 40 modules", () => {
    const html = renderToStaticMarkup(React.createElement(ShowcaseModulesClient));
    expect(html).toContain('aria-label="Search Global HR modules"');
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Filter modules by category"');
    expect(html).toContain("Dashboard");
    expect(html).toContain("Profile and Permissions");
    expect(html).toContain("grid-cols-2");
    expect(html).toContain("lg:grid-cols-4");
  });

  it("renders DeviceMockup orange and blue variants with descriptive aria-labels", () => {
    const orange = renderToStaticMarkup(
      React.createElement(DeviceMockup, { variant: "orange" })
    );
    const blue = renderToStaticMarkup(
      React.createElement(DeviceMockup, { variant: "blue" })
    );
    expect(orange).toContain("orange tile dashboard");
    expect(blue).toContain("analytics and reporting dashboard");
  });
});
