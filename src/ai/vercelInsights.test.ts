import { describe, expect, it } from "vitest";
import { sanitizeUrl } from "./vercelInsights";

describe("sanitizeUrl", () => {
  it("drops query values, so a shared task id never reaches Vercel", () => {
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/?vlastni-vyzva=e12MYcMAHwTT")).toBe("https://role-lab-gamma.vercel.app/?vlastni-vyzva");
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/?testovani#x")).toBe("https://role-lab-gamma.vercel.app/?testovani");
  });

  it("hides a shared task's id in the path of the new link too, and leaves other paths alone", () => {
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/vlastni-vyzva/e12MYcMAHwTT")).toBe("https://role-lab-gamma.vercel.app/vlastni-vyzva/sdilena");
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/vlastni-vyzva")).toBe("https://role-lab-gamma.vercel.app/vlastni-vyzva");
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/ukol/vlastni/zadani")).toBe("https://role-lab-gamma.vercel.app/ukol/vlastni/zadani");
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/role/project-manager?utm_source=mail")).toBe("https://role-lab-gamma.vercel.app/role/project-manager?utm_source=mail");
  });

  it("masks the id however the shared path is written, and a custom id in a role or task path", () => {
    for (const path of ["//vlastni-vyzva/e12MYcMAHwTT", "/vlastni-vyzva%2Fe12MYcMAHwTT", "/Vlastni-Vyzva/e12MYcMAHwTT/", "/vlastni-vyzva//e12MYcMAHwTT"]) {
      expect(sanitizeUrl(`https://role-lab-gamma.vercel.app${path}`)).toBe("https://role-lab-gamma.vercel.app/vlastni-vyzva/sdilena");
    }
    for (const path of ["/role/custom-e12MYcMAHwTT", "/ukol/custom-e12MYcMAHwTT/zadani"]) {
      expect(sanitizeUrl(`https://role-lab-gamma.vercel.app${path}`)).toBe("https://role-lab-gamma.vercel.app/ukol/vlastni");
    }
    expect(sanitizeUrl("https://role-lab-gamma.vercel.app/vlastni-vyzva/%E0%A4%A")).toBe("https://role-lab-gamma.vercel.app/vlastni-vyzva/sdilena");
  });

  it("keeps campaign labels, but only short plain ones", () => {
    expect(sanitizeUrl("https://x.test/?utm_source=testeri&a=1")).toBe("https://x.test/?utm_source=testeri&a");
    expect(sanitizeUrl("https://x.test/?utm_source=jan.novak%40firma.cz")).toBe("https://x.test/?utm_source");
  });

  it("survives a broken address", () => {
    expect(sanitizeUrl("::")).toBe("/");
  });

  it("masks a custom id in hand-made addresses with mixed language words or prefixes", () => {
    const base = "https://role-lab-gamma.vercel.app";
    for (const [path, masked] of [
      ["/ukol/en-custom-e12MYcMAHwTT", "/ukol/vlastni"],
      ["/role/en-custom-e12MYcMAHwTT", "/ukol/vlastni"],
      ["/ro/ukol/custom-e12MYcMAHwTT", "/ukol/vlastni"],
      ["/en/ukol/en-custom-e12MYcMAHwTT", "/en/task/custom"],
      ["/en/vlastni-vyzva/e12MYcMAHwTT", "/en/custom-task/shared"],
    ]) {
      expect(sanitizeUrl(base + path)).toBe(base + masked);
    }
  });
});
