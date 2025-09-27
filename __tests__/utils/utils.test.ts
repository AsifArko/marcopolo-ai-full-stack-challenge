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

import { cn } from "@/lib/utils";

describe("Utils", () => {
  describe("cn function", () => {
    it("merges class names correctly", () => {
      const result = cn("px-2 py-1", "px-4");
      expect(result).toBe("py-1 px-4");
    });

    it("handles conditional classes", () => {
      const isActive = true;
      const result = cn("base-class", isActive && "active-class");
      expect(result).toBe("base-class active-class");
    });

    it("handles false conditional classes", () => {
      const isActive = false;
      const result = cn("base-class", isActive && "active-class");
      expect(result).toBe("base-class");
    });

    it("handles undefined and null values", () => {
      const result = cn("base-class", undefined, null, "valid-class");
      expect(result).toBe("base-class valid-class");
    });

    it("handles empty strings", () => {
      const result = cn("base-class", "", "valid-class");
      expect(result).toBe("base-class valid-class");
    });

    it("handles arrays of classes", () => {
      const result = cn(["class1", "class2"], "class3");
      expect(result).toBe("class1 class2 class3");
    });

    it("handles objects with boolean values", () => {
      const result = cn({
        class1: true,
        class2: false,
        class3: true,
      });
      expect(result).toBe("class1 class3");
    });

    it("merges conflicting Tailwind classes", () => {
      const result = cn("px-2 py-1", "px-4 py-2");
      expect(result).toBe("px-4 py-2");
    });

    it("handles complex combinations", () => {
      const isActive = true;
      const isDisabled = false;
      const result = cn(
        "base-class",
        isActive && "active-class",
        isDisabled && "disabled-class",
        "px-2",
        "px-4"
      );
      expect(result).toBe("base-class active-class px-4");
    });

    it("handles no arguments", () => {
      const result = cn();
      expect(result).toBe("");
    });

    it("handles single argument", () => {
      const result = cn("single-class");
      expect(result).toBe("single-class");
    });
  });
});
