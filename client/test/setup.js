import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

window.scrollTo = vi.fn();
window.Element.prototype.scrollIntoView = vi.fn();

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.removeItem("bep-nha-theme");
  delete document.documentElement.dataset.theme;
  window.location.hash = "#/";
});
