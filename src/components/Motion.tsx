"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";

/**
 * GSAP animatsiyalari. Elementlarga data-atribut qo'yiladi:
 * - data-words: sarlavha so'zlar bo'yicha ko'tariladi
 * - data-reveal: yuqoridan paydo bo'ladi
 * - data-stagger: ichidagi bolalar ketma-ket paydo bo'ladi
 * Foydalanuvchi "kamroq harakat" sozlamasini yoqqan bo'lsa, animatsiya o'chiriladi.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      if (reduce) return;

      document.querySelectorAll<HTMLElement>("[data-words]").forEach((el) => {
        if (el.dataset.split === "done") return;
        const words = (el.textContent ?? "").trim().split(/\s+/);
        el.setAttribute("aria-label", words.join(" "));
        el.textContent = "";
        words.forEach((w, i) => {
          const span = document.createElement("span");
          span.textContent = w;
          span.setAttribute("aria-hidden", "true");
          span.style.display = "inline-block";
          span.style.marginRight = i < words.length - 1 ? "0.25em" : "0";
          el.appendChild(span);
        });
        el.dataset.split = "done";
        gsap.from(el.children, { yPercent: 110, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.06 });
      });

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          y: 30,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          delay: Number(el.dataset.delay ?? 0),
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((parent) => {
        gsap.from(parent.children, {
          y: 24,
          opacity: 0,
          duration: 0.6,
          ease: "power2.out",
          stagger: 0.08,
          delay: 0.1,
        });
      });
    });

    return () => ctx.revert();
  }, [pathname]);

  return null;
}
