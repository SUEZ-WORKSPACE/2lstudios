"use client";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { services } from "@/content/site";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { Tri } from "./Logo";

export function Services() {
  const [open, setOpen] = useState(0);
  const [lastActive, setLastActive] = useState(0);
  const root = useRef<HTMLElement>(null);

  const activeIndex = open >= 0 ? open : lastActive;
  const activeService = services[activeIndex];

  const selectService = (index: number) => {
    setOpen(index);
    setLastActive(index);
  };

  useGSAP(
    () => {
      const split = SplitText.create(".sv-head h2", { type: "lines", mask: "lines", linesClass: "ln" });
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".sv-head", start: "top 80%" },
      });
      gsap.from(".sv-row", {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        stagger: 0.07,
        scrollTrigger: { trigger: ".sv-list", start: "top 85%" },
      });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section className="sv paper" ref={root} id="servicos" data-scene="04 / Serviços">
      <header className="sv-head">
        <h2>Oito frentes. Uma só equipa.</h2>
      </header>

      <div className="sv-layout">
        <aside className="sv-stage" aria-hidden="true">
          <div className="sv-monitor">
            <AnimatePresence mode="sync" initial={false}>
              <motion.figure
                key={activeService.take}
                className="sv-monitor-slide"
                initial={{ opacity: 0, scale: 1.07 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={activeService.image} alt="" />
              </motion.figure>
            </AnimatePresence>
            <span className="sv-monitor-corners">
              <i /><i /><i /><i />
            </span>
            <div className="sv-monitor-hud">
              <span className="mono sv-monitor-take">{activeService.take}</span>
              <strong className="sv-monitor-name">{activeService.name}</strong>
            </div>
          </div>
        </aside>

        <ul className="sv-list">
          {services.map((s, i) => {
            const isOpen = open === i;
            return (
              <li className={`sv-row${isOpen ? " is-open" : ""}`} key={s.take}>
                <button
                  type="button"
                  className="sv-btn"
                  aria-expanded={isOpen}
                  onClick={() => (isOpen ? setOpen(-1) : selectService(i))}
                  onPointerEnter={(e) => e.pointerType === "mouse" && selectService(i)}
                  data-focus
                >
                  <span className="mono sv-take">{s.take}</span>
                  <span className="sv-name">{s.name}</span>
                  <Tri className="sv-tri" />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      className="sv-body"
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.55, ease: [0.76, 0, 0.24, 1] }}
                    >
                      <div className="sv-inner">
                        <div className="sv-mobile-media">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.image} alt={s.name} loading="lazy" />
                        </div>
                        <p>{s.text}</p>
                        <ul className="sv-tags mono">
                          {s.items.map((it) => (
                            <li key={it}>{it}</li>
                          ))}
                        </ul>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
