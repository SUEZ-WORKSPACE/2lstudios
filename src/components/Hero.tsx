"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { heroSlides } from "@/content/site";
import { gsap, useGSAP } from "@/lib/gsap";
import { onIntroDone } from "@/lib/intro";

type Lens = ReturnType<typeof import("./lensScene").createLens>;

const SLIDE_MS = 5800;

const SLIDE_POSES = [
  { align: "left", poseX: 2.35, poseY: -0.08, poseZ: 0, rotX: 0.18, rotY: -0.64, focusOffset: 0, irisScale: 1.0 },
  { align: "right", poseX: -2.35, poseY: 0.1, poseZ: 0.2, rotX: -0.12, rotY: 0.64, focusOffset: 0.85, irisScale: 0.74 },
] as const;

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const lens = useRef<Lens | null>(null);
  const progress = useRef(0);
  const inView = useRef(true);
  const [slideIndex, setSlideIndex] = useState(0);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    let alive = true;
    let cancelIntro = () => {};
    let removePointer = () => {};
    const offDone = onIntroDone(() => setIntroDone(true));

    import("./lensScene").then(({ createLens }) => {
      if (!alive || !canvas.current) return;
      const l = createLens(canvas.current);
      l.state.progress = progress.current;
      lens.current = l;

      cancelIntro = onIntroDone(() => gsap.to(l.state, { open: 1, duration: 2.1, ease: "expo.out" }));

      const move = (e: PointerEvent) =>
        l.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
      window.addEventListener("pointermove", move, { passive: true });
      removePointer = () => window.removeEventListener("pointermove", move);
    });

    return () => {
      alive = false;
      offDone();
      cancelIntro();
      removePointer();
      lens.current?.dispose();
      lens.current = null;
    };
  }, []);

  useEffect(() => {
    if (!introDone || !root.current) return;

    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting;
      },
      { threshold: 0.2 },
    );
    io.observe(root.current);

    const timer = window.setInterval(() => {
      if (inView.current && progress.current < 0.08) {
        setSlideIndex((i) => (i + 1) % heroSlides.length);
      }
    }, SLIDE_MS);

    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [introDone]);

  useEffect(() => {
    const l = lens.current;
    if (!l) return;
    const { align: _align, ...pose } = SLIDE_POSES[slideIndex];
    gsap.to(l.state, {
      ...pose,
      duration: 1.55,
      ease: "expo.inOut",
      overwrite: "auto",
    });
  }, [slideIndex]);

  useGSAP(
    () => {
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=140%",
            pin: true,
            scrub: true,
            onUpdate(self) {
              progress.current = self.progress;
              if (lens.current) lens.current.state.progress = self.progress;
            },
          },
        })
        .to(".hero-title-wrap", { yPercent: -18, autoAlpha: 0, ease: "power1.in", duration: 0.6 }, 0)
        .to(".hero-foot", { autoAlpha: 0, duration: 0.25 }, 0)
        .to([canvas.current, ".hero-bg"], { autoAlpha: 0, ease: "power2.in", duration: 0.28 }, 0.72);
    },
    { scope: root },
  );

  const slide = heroSlides[slideIndex];
  const pose = SLIDE_POSES[slideIndex];
  const totalLabel = String(heroSlides.length).padStart(2, "0");

  return (
    <section className="hero" ref={root} id="inicio" data-scene="01 / Abertura">
      <div className="hero-bg" aria-hidden="true">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={slide.id}
            className="hero-bg-slide"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={slide.image} alt="" />
          </motion.div>
        </AnimatePresence>
      </div>

      <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />

      <div className="hero-title-wrap">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            className={`hero-stage-copy hero-stage-copy--${pose.align}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
          >
            <h1 className="hero-title">
              {slide.lines.map((line, i) => (
                <span className="hero-line-mask" key={line}>
                  <motion.span
                    className="block"
                    initial={{ y: "110%" }}
                    animate={introDone ? { y: "0%" } : { y: "110%" }}
                    exit={{ y: "-105%" }}
                    transition={{ duration: 0.8, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="hero-foot">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={slide.id}
            initial={{ opacity: 0, y: 12 }}
            animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          >
            {slide.lead}
          </motion.p>
        </AnimatePresence>

        <motion.div
          className="hero-status"
          initial={{ opacity: 0, y: 12 }}
          animate={introDone ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={slide.id}
              className="hero-tag mono"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 0.84, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <i className="hero-tag-dot" aria-hidden="true" />
              <span>
                {slide.id} / {totalLabel} · {slide.tag}
              </span>
            </motion.span>
          </AnimatePresence>
          <div className="hero-bars" aria-hidden="true">
            {heroSlides.map((s, i) => (
              <span className="hero-bar" key={s.id}>
                {i === slideIndex && introDone && (
                  <motion.i
                    key={slide.id}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
                  />
                )}
              </span>
            ))}
          </div>
          <span className="mono">Rola para fechar o diafragma</span>
        </motion.div>
      </div>
    </section>
  );
}
