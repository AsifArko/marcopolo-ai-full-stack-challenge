/**
 * PROPRIETARY SOFTWARE - CODING CHALLENGE SUBMISSION
 * 
 * Copyright (c) 2025 Asif Imtiyaz Chowdhury. All rights reserved.
 * 
 * This software is proprietary and confidential. It is provided solely for 
 * evaluation purposes in connection with a coding challenge/technical assessment.
 * 
 * RESTRICTIONS:
 * - NO COMMERCIAL USE
 * - NO COPYING, MODIFICATION, OR DISTRIBUTION
 * - NO DERIVATIVE WORKS
 * - NO REVERSE ENGINEERING
 * 
 * By accessing this file, you agree to be bound by the terms of the LICENSE file.
 * Any unauthorized use is strictly prohibited and may result in legal action.
 */


import React from "react";
import { render, screen } from "@testing-library/react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

describe("Card Components", () => {
  describe("Card", () => {
    it("renders with default props", () => {
      render(<Card>Card content</Card>);
      const card = screen.getByText("Card content");
      expect(card).toBeInTheDocument();
      expect(card).toHaveClass("rounded-xl", "border", "bg-card");
    });

    it("renders with different variants", () => {
      const { rerender } = render(<Card variant="elevated">Elevated</Card>);
      expect(screen.getByText("Elevated")).toHaveClass("shadow-lg");

      rerender(<Card variant="flat">Flat</Card>);
      expect(screen.getByText("Flat")).toHaveClass("shadow-none", "border-0");

      rerender(<Card variant="outlined">Outlined</Card>);
      expect(screen.getByText("Outlined")).toHaveClass(
        "shadow-none",
        "border-2"
      );

      rerender(<Card variant="filled">Filled</Card>);
      expect(screen.getByText("Filled")).toHaveClass(
        "shadow-none",
        "border-0",
        "bg-muted"
      );

      rerender(<Card variant="gradient">Gradient</Card>);
      expect(screen.getByText("Gradient")).toHaveClass(
        "shadow-none",
        "border-0",
        "bg-gradient-to-br"
      );
    });

    it("renders with different padding sizes", () => {
      const { rerender } = render(<Card padding="none">No padding</Card>);
      expect(screen.getByText("No padding")).toHaveClass("p-0");

      rerender(<Card padding="sm">Small padding</Card>);
      expect(screen.getByText("Small padding")).toHaveClass("p-4");

      rerender(<Card padding="lg">Large padding</Card>);
      expect(screen.getByText("Large padding")).toHaveClass("p-8");
    });

    it("applies custom className", () => {
      render(<Card className="custom-class">Custom</Card>);
      const card = screen.getByText("Custom");
      expect(card).toHaveClass("custom-class");
    });

    it("forwards ref correctly", () => {
      const ref = React.createRef<HTMLDivElement>();
      render(<Card ref={ref}>Ref test</Card>);
      expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe("CardHeader", () => {
    it("renders with correct classes", () => {
      render(
        <Card>
          <CardHeader>Header content</CardHeader>
        </Card>
      );
      const header = screen.getByText("Header content");
      expect(header).toHaveClass("flex", "flex-col", "space-y-1.5");
    });

    it("applies custom className", () => {
      render(
        <Card>
          <CardHeader className="custom-header">Custom header</CardHeader>
        </Card>
      );
      const header = screen.getByText("Custom header");
      expect(header).toHaveClass("custom-header");
    });
  });

  describe("CardTitle", () => {
    it("renders with correct classes", () => {
      render(
        <Card>
          <CardTitle>Title</CardTitle>
        </Card>
      );
      const title = screen.getByText("Title");
      expect(title).toHaveClass(
        "font-semibold",
        "leading-none",
        "tracking-tight"
      );
    });

    it("applies custom className", () => {
      render(
        <Card>
          <CardTitle className="custom-title">Custom title</CardTitle>
        </Card>
      );
      const title = screen.getByText("Custom title");
      expect(title).toHaveClass("custom-title");
    });
  });

  describe("CardDescription", () => {
    it("renders with correct classes", () => {
      render(
        <Card>
          <CardDescription>Description</CardDescription>
        </Card>
      );
      const description = screen.getByText("Description");
      expect(description).toHaveClass("text-sm", "text-muted-foreground");
    });

    it("applies custom className", () => {
      render(
        <Card>
          <CardDescription className="custom-description">
            Custom description
          </CardDescription>
        </Card>
      );
      const description = screen.getByText("Custom description");
      expect(description).toHaveClass("custom-description");
    });
  });

  describe("CardContent", () => {
    it("renders with correct classes", () => {
      render(
        <Card>
          <CardContent>Content</CardContent>
        </Card>
      );
      const content = screen.getByText("Content");
      expect(content).toHaveClass("pt-0");
    });

    it("applies custom className", () => {
      render(
        <Card>
          <CardContent className="custom-content">Custom content</CardContent>
        </Card>
      );
      const content = screen.getByText("Custom content");
      expect(content).toHaveClass("custom-content");
    });
  });

  describe("CardFooter", () => {
    it("renders with correct classes", () => {
      render(
        <Card>
          <CardFooter>Footer</CardFooter>
        </Card>
      );
      const footer = screen.getByText("Footer");
      expect(footer).toHaveClass("flex", "items-center", "pt-0");
    });

    it("applies custom className", () => {
      render(
        <Card>
          <CardFooter className="custom-footer">Custom footer</CardFooter>
        </Card>
      );
      const footer = screen.getByText("Custom footer");
      expect(footer).toHaveClass("custom-footer");
    });
  });

  describe("Complete Card Structure", () => {
    it("renders a complete card with all components", () => {
      render(
        <Card>
          <CardHeader>
            <CardTitle>Card Title</CardTitle>
            <CardDescription>Card description</CardDescription>
          </CardHeader>
          <CardContent>
            <p>Card content goes here</p>
          </CardContent>
          <CardFooter>
            <button>Action</button>
          </CardFooter>
        </Card>
      );

      expect(screen.getByText("Card Title")).toBeInTheDocument();
      expect(screen.getByText("Card description")).toBeInTheDocument();
      expect(screen.getByText("Card content goes here")).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Action" })
      ).toBeInTheDocument();
    });
  });
});
