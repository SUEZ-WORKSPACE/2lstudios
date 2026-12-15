"use client";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Tri } from "./Logo";

const TOP_ITEMS = [
  { word: "Audiovisual", thumb: "/images/cinema-set.jpg" },
  { word: "Comunicação", thumb: null },
  { word: "Marketing digital", thumb: "/images/cinema-color.jpg" },
  { word: "Branding", thumb: null },
  { word: "Design", thumb: "/images/cinema-brand.jpg" },
  { word: "Fotografia", thumb: "/images/cinema-photo.jpg" },
  { word: "Redes sociais", thumb: null },
  { word: "Publicidade", thumb: null },
];

const BOTTOM_SPECS = [
  "4K RAW",
  "25 FPS",
  "35MM",
  "COLOR GRADING",
  "SOUND DESIGN",
  "LUANDA",
  "2L STUDIO",
  "DIRECÇÃO CRIATIVA",
];

export function Marquee() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const fwd = gsap.to(".mq-track.fwd", { xPercent: -50, duration: 40, ease: "none", repeat: -1 });
      const rev = gsap.fromTo(
        ".mq-track.rev",
        { xPercent: -50 },
        { xPercent: 0, duration: 48, ease: "none", repeat: -1 },
      );

      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate(self) {
          const v = self.getVelocity() / 260;
          const speed = gsap.utils.clamp(-7, 7, v === 0 ? 1 : v);
          gsap.to(fwd, {
            timeScale: speed,
            duration: 0.2,
            overwrite: true,
            onComplete: () => {
              gsap.to(fwd, { timeScale: 1, duration: 1 });
            },
          });
          gsap.to(rev, {
            timeScale: speed,
            duration: 0.2,
            overwrite: true,
            onComplete: () => {
              gsap.to(rev, { timeScale: 1, duration: 1 });
            },
          });
        },
      });
      return () => st.kill();
    },
    { scope: root },
  );

  const topRow = (key: string, hidden?: boolean) =>
    TOP_ITEMS.map((item) => (
      <span className="mq-item" key={key + item.word} aria-hidden={hidden || undefined}>
        <span>{item.word}</span>
   
        <Tri className="mq-tri" />
      </span>
    ));

  const bottomRow = (key: string, hidden?: boolean) =>
    BOTTOM_SPECS.map((spec) => (
      <span className="mq-item mq-item--ghost" key={key + spec} aria-hidden={hidden || undefined}>
        <span>{spec}</span>
        <span className="mq-dot" aria-hidden="true" />
      </span>
    ));

  return (
    <div className="mq" ref={root}>
      <div className="mq-row">
        <div className="mq-track fwd">
          {topRow("a")}
          {topRow("b", true)}
        </div>
      </div>
  
    </div>
  );
}
