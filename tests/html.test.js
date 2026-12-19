/** @jest-environment jsdom */
const fs = require("fs");
const path = require("path");

const html = fs.readFileSync(path.join(__dirname, "../client/index.html"), "utf8");
const doc = new DOMParser().parseFromString(html, "text/html");
const hasClass = (el, re) => !!el && Array.from(el.classList).some((c) => re.test(c));

describe("Client: index.html and Tailwind", () => {
    test("1. a proper skeleton: doctype, lang, charset, viewport and a real title", () => {
        expect(html.trim().toLowerCase().startsWith("<!doctype html>")).toBe(true);
        expect(doc.documentElement.getAttribute("lang")).toBeTruthy();
        expect(doc.querySelector("meta[charset]")).not.toBeNull();
        expect(doc.querySelector('meta[name="viewport"]')).not.toBeNull();
        expect(doc.title.trim().length).toBeGreaterThan(3);
    });

    test("2. uses header, nav, main and footer once each", () => {
        ["header", "nav", "main", "footer"].forEach((tag) => expect(doc.querySelectorAll(tag).length).toBe(1));
    });

    test("3. the React root (#root) sits inside main", () => {
        expect(doc.querySelector("main #root")).not.toBeNull();
    });

    test("4. the nav links are in a list, and point to #bread and #basket", () => {
        const links = doc.querySelectorAll("nav ul li a");
        expect(links.length).toBeGreaterThanOrEqual(2);
        const hrefs = Array.from(links).map((a) => a.getAttribute("href").slice(1));
        ["bread", "basket"].forEach((id) => expect(hrefs).toContain(id));
    });

    test("5. Tailwind is loaded and the navbar is a flex row with logo left and links right", () => {
        expect(doc.querySelector('script[src*="tailwindcss"]')).not.toBeNull();
        const nav = doc.querySelector("nav");
        expect(hasClass(nav, /^flex$/) && hasClass(nav, /^justify-between$/) && hasClass(nav, /^items-center$/)).toBe(true);
    });

    test("6. the menu is hidden on phones and shown from md", () => {
        const menu = doc.querySelector("nav ul");
        expect(hasClass(menu, /^hidden$/) && hasClass(menu, /^md:flex$/)).toBe(true);
    });

    test("7. the footer has a background, light text and centred text", () => {
        const footer = doc.querySelector("footer");
        expect(hasClass(footer, /^bg-/) && hasClass(footer, /^text-center$/) && hasClass(footer, /^text-(white|gray-[1-3]00)$/)).toBe(true);
    });
});
