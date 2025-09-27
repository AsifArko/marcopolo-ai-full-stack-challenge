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
import userEvent from "@testing-library/user-event";
import { Input } from "@/components/ui/input";

describe("Input Component", () => {
  it("renders with default props", () => {
    render(<Input placeholder="Enter text" />);
    const input = screen.getByPlaceholderText("Enter text");
    expect(input).toBeInTheDocument();
    expect(input).toHaveClass("border-input");
  });

  it("renders with different variants", () => {
    const { rerender } = render(
      <Input variant="filled" placeholder="Filled" />
    );
    expect(screen.getByPlaceholderText("Filled")).toHaveClass(
      "border-0",
      "bg-muted"
    );

    rerender(<Input variant="outlined" placeholder="Outlined" />);
    expect(screen.getByPlaceholderText("Outlined")).toHaveClass("border-2");

    rerender(<Input variant="ghost" placeholder="Ghost" />);
    expect(screen.getByPlaceholderText("Ghost")).toHaveClass(
      "border-0",
      "shadow-none"
    );

    rerender(<Input variant="success" placeholder="Success" />);
    expect(screen.getByPlaceholderText("Success")).toHaveClass(
      "border-green-500"
    );

    rerender(<Input variant="error" placeholder="Error" />);
    expect(screen.getByPlaceholderText("Error")).toHaveClass("border-red-500");

    rerender(<Input variant="warning" placeholder="Warning" />);
    expect(screen.getByPlaceholderText("Warning")).toHaveClass(
      "border-yellow-500"
    );
  });

  it("renders with different sizes", () => {
    const { rerender } = render(<Input size="sm" placeholder="Small" />);
    expect(screen.getByPlaceholderText("Small")).toHaveClass("h-8");

    rerender(<Input size="lg" placeholder="Large" />);
    expect(screen.getByPlaceholderText("Large")).toHaveClass("h-10");

    rerender(<Input size="xl" placeholder="Extra Large" />);
    expect(screen.getByPlaceholderText("Extra Large")).toHaveClass("h-12");
  });

  it("handles user input", async () => {
    const user = userEvent.setup();
    render(<Input placeholder="Type here" />);
    const input = screen.getByPlaceholderText("Type here");

    await user.type(input, "Hello World");
    expect(input).toHaveValue("Hello World");
  });

  it("can be disabled", () => {
    render(<Input disabled placeholder="Disabled" />);
    const input = screen.getByPlaceholderText("Disabled");
    expect(input).toBeDisabled();
    expect(input).toHaveClass("disabled:opacity-50");
  });

  it("forwards ref correctly", () => {
    const ref = React.createRef<HTMLInputElement>();
    render(<Input ref={ref} placeholder="Ref test" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
  });

  it("applies custom className", () => {
    render(<Input className="custom-class" placeholder="Custom" />);
    const input = screen.getByPlaceholderText("Custom");
    expect(input).toHaveClass("custom-class");
  });

  it("renders with different input types", () => {
    const { rerender } = render(<Input type="email" placeholder="Email" />);
    expect(screen.getByPlaceholderText("Email")).toHaveAttribute(
      "type",
      "email"
    );

    rerender(<Input type="password" placeholder="Password" />);
    expect(screen.getByPlaceholderText("Password")).toHaveAttribute(
      "type",
      "password"
    );

    rerender(<Input type="number" placeholder="Number" />);
    expect(screen.getByPlaceholderText("Number")).toHaveAttribute(
      "type",
      "number"
    );
  });

  it("handles focus events", async () => {
    const user = userEvent.setup();
    const handleFocus = jest.fn();
    render(<Input onFocus={handleFocus} placeholder="Focus test" />);
    const input = screen.getByPlaceholderText("Focus test");

    await user.click(input);
    expect(handleFocus).toHaveBeenCalledTimes(1);
  });

  it("handles blur events", async () => {
    const user = userEvent.setup();
    const handleBlur = jest.fn();
    render(<Input onBlur={handleBlur} placeholder="Blur test" />);
    const input = screen.getByPlaceholderText("Blur test");

    await user.click(input);
    await user.tab();
    expect(handleBlur).toHaveBeenCalledTimes(1);
  });

  it("handles change events", async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<Input onChange={handleChange} placeholder="Change test" />);
    const input = screen.getByPlaceholderText("Change test");

    await user.type(input, "a");
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("renders with value prop", () => {
    render(<Input value="Initial value" readOnly />);
    const input = screen.getByDisplayValue("Initial value");
    expect(input).toBeInTheDocument();
  });

  it("renders with defaultValue prop", () => {
    render(<Input defaultValue="Default value" />);
    const input = screen.getByDisplayValue("Default value");
    expect(input).toBeInTheDocument();
  });
});
