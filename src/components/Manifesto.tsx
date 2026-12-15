"use client";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const FRAMES = [
  {
    code: "01A",
    line: "Há empresas muito boas que ninguém conhece.",
    image: "/images/cinema-brand.jpg",
    spec: "35mm · f/2.8",
  },
  {
    code: "02A",
    line: "O problema nunca foi a empresa.",
    image: "/images/cinema-color.jpg",
    spec: "50mm · f/2.0",
  },
  {
    code: "03A",
    line: "Foi a imagem.",
    image: "/images/cinema-photo.jpg",
    spec: "85mm · f/1.4",
  },
  {
    code: "04A",
    line: "Pedidos e aniversários ficam para outros. Aqui, filmamos marcas.",
    image: "/images/cinema-set.jpg",
    spec: "35mm · f/1.4",
  },
];

const SCALE = ["∞", "10", "5", "3", "2", "1.5", "1", "0.7"];

export function Manifesto() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const parts = gsap.utils.toArray<HTMLElement>(".mf-line");
      const photos = gsap.utils.toArray<HTMLElement>(".mf-photo");

      const OUT_LINE = { filter: "blur(9px)", opacity: 0.16 };
      const IN_LINE = { filter: "blur(0px)", opacity: 1 };
      const OUT_PHOTO = { autoAlpha: 0, filter: "blur(12px)", scale: 1.12 };
      const IN_PHOTO = { autoAlpha: 1, filter: "blur(0px)", scale: 1 };

      gsap.set(parts, OUT_LINE);
      gsap.set(photos, OUT_PHOTO);

      const tl = gsap.timeline({
        defaults: { ease: "power1.inOut", duration: 1 },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: `+=${parts.length * 90}%`,
          pin: true,
          scrub: 0.5,
        },
      });

      parts.forEach((p, i) => {
        const start = i * 1.6;
        tl.to(p, IN_LINE, start);
        if (photos[i]) tl.to(photos[i], IN_PHOTO, start);
        if (i < parts.length - 1) {
          const exit = start + 1.3;
          tl.to(p, OUT_LINE, exit);
          if (photos[i]) tl.to(photos[i], OUT_PHOTO, exit);
        }
      });

      tl.fromTo(".mf-needle", { top: "0%" }, { top: "100%", ease: "none", duration: tl.duration() }, 0);
    },
    { scope: root },
  );

  return (
    <section className="mf paper" ref={root} id="manifesto" data-scene="03 / Foco">
      <div className="mf-grid">
        <div className="mf-col">
          <span className="mono mf-eyebrow">03 / Foco · Regra da casa</span>
          <p className="mf-text">
            {FRAMES.map((f) => (
              <span className="mf-line" key={f.code}>
                {f.line}{" "}
              </span>
            ))}
          </p>
        </div>

        <div className="mf-stage" aria-hidden="true">
          <div className="mf-monitor">
            {FRAMES.map((f) => (
              <figure className="mf-photo" key={f.code}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={f.image} alt="" />
                <figcaption className="mf-hud mono">
                  <span className="mf-hud-code">{f.code}</span>
                  <span>{f.spec}</span>
                </figcaption>
              </figure>
            ))}
            <span className="mf-corners">
              <i /><i /><i /><i />
            </span>
          </div>
        </div>
      </div>

      <div className="mf-scale mono" aria-hidden="true">
        <i className="mf-needle" />
        {SCALE.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </section>
  );
}
