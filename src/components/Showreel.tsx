"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { album, type AlbumPhoto } from "@/content/site";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { getLenis } from "./SmoothScroll";

const SLIDE_VARIANTS = {
  enter: (dir: number) => ({
    x: dir === 0 ? 0 : dir > 0 ? "18%" : "-18%",
    scale: dir === 0 ? 0.92 : 0.96,
    opacity: 0,
    filter: "blur(6px)",
  }),
  center: {
    x: "0%",
    scale: 1,
    opacity: 1,
    filter: "blur(0px)",
  },
  exit: (dir: number) => ({
    x: dir === 0 ? 0 : dir > 0 ? "-18%" : "18%",
    scale: 0.96,
    opacity: 0,
    filter: "blur(6px)",
  }),
};

function ArrowIcon({ dir }: { dir: "prev" | "next" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {dir === "prev" ? (
        <path d="M12.5 4.5L7 10L12.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      ) : (
        <path d="M7.5 4.5L13 10L7.5 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      )}
    </svg>
  );
}

function formatTime(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "00:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function PlayIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M4.5 2.8L13 8L4.5 13.2V2.8Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="3.5" y="3" width="3" height="10" />
      <rect x="9.5" y="3" width="3" height="10" />
    </svg>
  );
}

function VolumeOnIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 7.5H6.8L11.5 3.8V16.2L6.8 12.5H3V7.5Z" fill="currentColor" />
      <path d="M14.2 6.8C15.3 7.7 15.9 8.8 15.9 10C15.9 11.2 15.3 12.3 14.2 13.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
      <path d="M16.4 4.5C18.1 5.9 19 7.8 19 10C19 12.2 18.1 14.1 16.4 15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

function VolumeOffIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M3 7.5H6.8L11.5 3.8V16.2L6.8 12.5H3V7.5Z" fill="currentColor" />
      <path d="M14.2 7.2L18.4 12.8M18.4 7.2L14.2 12.8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

function FullscreenIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 5.8V2.5H5.8M10.2 2.5H13.5V5.8M13.5 10.2V13.5H10.2M5.8 13.5H2.5V10.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

function ExitFullscreenIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M5.8 2.5V5.8H2.5M13.5 5.8H10.2V2.5M10.2 13.5V10.2H13.5M2.5 10.2H5.8V13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
  );
}

const VIDEO_EXT = /\.(mp4|webm|mov|m4v)(\?|$)/i;

function CarouselVideoPlayer({ photo, onError }: { photo: AlbumPhoto; onError: () => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  }, []);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.muted || v.volume === 0) {
      v.muted = false;
      if (v.volume === 0) v.volume = 0.8;
    } else {
      v.muted = true;
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (document.fullscreenElement === el) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.error) {
      onError();
      return;
    }
    v.muted = false;
    v.play().catch(() => {
      v.muted = true;
      setMuted(true);
      v.play().catch(() => {});
    });
    return () => {
      v.pause();
    };
  }, [photo.src, onError]);

  useEffect(() => {
    const onFs = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (e.code === "Space" && tag !== "BUTTON" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "KeyM" && tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
        e.preventDefault();
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, toggleMute]);

  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="vp" ref={containerRef} onClick={(e) => e.stopPropagation()}>
      <div className="vp-stage">
        <video
          ref={videoRef}
          src={photo.src}
          loop
          playsInline
          preload="auto"
          onClick={togglePlay}
          onPlay={() => {
            setPlaying(true);
            setBuffering(false);
          }}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setDuration(e.currentTarget.duration);
            setBuffering(false);
          }}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onVolumeChange={(e) => {
            setMuted(e.currentTarget.muted || e.currentTarget.volume === 0);
            setVolume(e.currentTarget.volume);
          }}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => setBuffering(false)}
          onError={onError}
        />
        {(!playing || buffering) && (
          <div className="vp-overlay" aria-hidden="true">
            {!playing ? <PlayIcon size={22} /> : <span className="mono">A carregar...</span>}
          </div>
        )}
      </div>

      <div className="vp-controls">
        <button
          type="button"
          className="vp-btn"
          data-focus
          aria-label={playing ? "Pausar" : "Reproduzir"}
          onClick={togglePlay}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>

        <div className="vp-seek-wrap">
          <div className="vp-track" aria-hidden="true">
            <span className="vp-fill" style={{ width: `${pct}%` }} />
          </div>
          <input
            type="range"
            className="vp-seek"
            min={0}
            max={duration || 0}
            step={0.05}
            value={currentTime}
            aria-label="Posição do vídeo"
            onChange={(e) => {
              const t = Number(e.target.value);
              setCurrentTime(t);
              if (videoRef.current) videoRef.current.currentTime = t;
            }}
          />
        </div>

        <span className="vp-time mono">
          {formatTime(currentTime)} / {formatTime(duration)}
        </span>

        <div className="vp-vol">
          <button
            type="button"
            className="vp-btn"
            data-focus
            aria-label={muted ? "Ligar som" : "Silenciar"}
            onClick={toggleMute}
          >
            {muted ? <VolumeOffIcon /> : <VolumeOnIcon />}
          </button>
          <input
            type="range"
            className="vp-vol-range"
            min={0}
            max={1}
            step={0.05}
            value={muted ? 0 : volume}
            aria-label="Volume"
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!videoRef.current) return;
              videoRef.current.volume = v;
              videoRef.current.muted = v === 0;
            }}
          />
        </div>

        <button
          type="button"
          className="vp-btn"
          data-focus
          aria-label={isFullscreen ? "Sair de ecrã inteiro" : "Ecrã inteiro"}
          onClick={toggleFullscreen}
        >
          {isFullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
        </button>
      </div>
    </div>
  );
}

function AlbumMedia({
  photo,
  mode = "card",
  paused = false,
}: {
  photo: AlbumPhoto;
  mode?: "card" | "full" | "thumb";
  paused?: boolean;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [missing, setMissing] = useState(false);
  const isVideo = VIDEO_EXT.test(photo.src);

  useEffect(() => {
    setMissing(false);
  }, [photo.src]);

  useEffect(() => {
    if (isVideo) {
      const v = videoRef.current;
      if (!v) return;
      if (v.error) setMissing(true);

      if (mode === "card") {
        let visible = false;
        const sync = () => {
          if (visible && !paused) v.play().catch(() => {});
          else v.pause();
        };
        const io = new IntersectionObserver(
          ([e]) => {
            visible = e.isIntersecting;
            sync();
          },
          { threshold: 0.25 },
        );
        io.observe(v);
        sync();
        return () => {
          io.disconnect();
          v.pause();
        };
      }

      return;
    }

    const img = imgRef.current;
    if (!img) return;
    // O erro pode ter disparado antes de o React ligar o onError.
    if (img.complete && img.naturalWidth === 0) setMissing(true);
  }, [photo.src, missing, isVideo, mode, paused]);

  if (missing) {
    return (
      <div className={`album-fallback album-fallback--${mode}`}>
        <span className="album-fallback-code mono">{photo.n}A</span>
        {mode !== "thumb" && <span className="album-fallback-hint mono">{photo.hint}</span>}
      </div>
    );
  }

  if (isVideo) {
    if (mode === "full") {
      return <CarouselVideoPlayer photo={photo} onError={() => setMissing(true)} />;
    }
    return (
      <video
        ref={videoRef}
        src={`${photo.src}#t=1.5`}
        muted
        loop={mode === "card"}
        playsInline
        preload="metadata"
        onError={() => setMissing(true)}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={photo.src}
      alt={photo.title}
      loading={mode === "full" ? "eager" : "lazy"}
      draggable={false}
      onError={() => setMissing(true)}
    />
  );
}

export function Showreel() {
  const root = useRef<HTMLElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState(0);

  useGSAP(
    () => {
      const split = SplitText.create(".reel-head h2", { type: "lines", mask: "lines", linesClass: "ln" });
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.1,
        scrollTrigger: { trigger: ".reel-head", start: "top 80%" },
      });

      const tl = gsap.timeline({
        scrollTrigger: { trigger: ".album-grid", start: "top 84%", once: true },
      });
      tl.fromTo(
        ".album-card",
        { y: 56, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 1.0,
          ease: "expo.out",
          stagger: { amount: 0.42, from: "start" },
          clearProps: "transform",
        },
        0,
      )
        .fromTo(
          ".album-media",
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
            ease: "power4.out",
            stagger: { amount: 0.42, from: "start" },
            clearProps: "clipPath",
          },
          0,
        )
        .fromTo(
          ".album-media-inner",
          { scale: 1.22 },
          {
            scale: 1,
            duration: 1.3,
            ease: "expo.out",
            stagger: { amount: 0.42, from: "start" },
            clearProps: "transform",
          },
          0,
        )
        .fromTo(
          ".album-meta",
          { y: 14, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.7,
            ease: "power3.out",
            stagger: { amount: 0.42, from: "start" },
            clearProps: "transform",
          },
          0.24,
        );

      return () => split.revert();
    },
    { scope: root },
  );

  const openAt = useCallback((index: number, trigger: HTMLButtonElement) => {
    lastTriggerRef.current = trigger;
    setDirection(0);
    setActiveIndex(index);
  }, []);

  const close = useCallback(() => {
    setActiveIndex(null);
    requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const go = useCallback((step: number) => {
    setDirection(step);
    setActiveIndex((prev) => {
      if (prev === null) return null;
      return (prev + step + album.length) % album.length;
    });
  }, []);

  const jumpTo = useCallback(
    (index: number) => {
      setDirection(activeIndex !== null && index < activeIndex ? -1 : 1);
      setActiveIndex(index);
    },
    [activeIndex],
  );

  useEffect(() => {
    if (activeIndex === null) return;
    const el = thumbsRef.current?.querySelector<HTMLElement>(".carousel-thumb.is-active");
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [activeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;

    getLenis()?.stop();
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      if (!document.documentElement.classList.contains("is-loading")) {
        getLenis()?.start();
      }
    };
  }, [activeIndex, close, go]);

  const current = activeIndex !== null ? album[activeIndex] : null;
  const totalLabel = String(album.length).padStart(2, "0");

  return (
    <section className="reel" ref={root} id="showreel" data-scene="02 / Showreel">
      <header className="reel-head">
        <span className="mono reel-eyebrow">Showreel · {totalLabel} vídeos</span>
        <h2>Cada clique, um plano.</h2>
      </header>

      <div className="album-grid">
        {album.map((photo, i) => (
          <button
            type="button"
            className="album-card"
            key={photo.id}
            onClick={(e) => openAt(i, e.currentTarget)}
            data-cursor="Reproduzir"
            aria-label={`Reproduzir vídeo ${photo.n}`}
          >
            <div className="album-media">
              <div className="album-media-inner">
                <AlbumMedia photo={photo} mode="card" paused={activeIndex !== null} />
              </div>
              <span className="album-play-badge" aria-hidden="true">
                <PlayIcon size={12} />
              </span>
              <span className="album-corners" aria-hidden="true">
                <i /><i /><i /><i />
              </span>
              <span className="album-bar" aria-hidden="true" />
            </div>
            <div className="album-meta">
              <span className="mono album-n">{photo.n}A</span>
              <span className="mono album-cat">{photo.n} / {totalLabel}</span>
            </div>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {current && activeIndex !== null && (
          <motion.div
            className="carousel"
            role="dialog"
            aria-modal="true"
            aria-label="Carrossel de vídeos"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <div className="carousel-top">
              <span className="mono carousel-counter">
                {String(activeIndex + 1).padStart(2, "0")} / {totalLabel}
              </span>
              <button
                type="button"
                className="carousel-close mono"
                data-focus
                onClick={close}
              >
                Fechar [ESC]
              </button>
              <span className="carousel-progress" aria-hidden="true">
                <motion.span
                  className="carousel-progress-bar"
                  animate={{ scaleX: (activeIndex + 1) / album.length }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </div>

            <motion.div
              className="carousel-stage"
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.97, opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.target === e.currentTarget && close()}
              onTouchStart={(e) => {
                touchStartX.current = e.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={(e) => {
                const startX = touchStartX.current;
                const endX = e.changedTouches[0]?.clientX;
                touchStartX.current = null;
                if (startX === null || endX === undefined) return;
                const delta = startX - endX;
                if (Math.abs(delta) >= 45) go(delta > 0 ? 1 : -1);
              }}
            >
              <button
                type="button"
                className="carousel-nav prev"
                data-focus
                aria-label="Vídeo anterior"
                onClick={() => go(-1)}
              >
                <ArrowIcon dir="prev" />
                <span className="mono">Anterior</span>
              </button>

              <div className="carousel-viewport">
                <AnimatePresence initial={false} mode="sync" custom={direction}>
                  <motion.figure
                    key={current.id}
                    className="carousel-slide"
                    custom={direction}
                    variants={SLIDE_VARIANTS}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <AlbumMedia photo={current} mode="full" />
                  </motion.figure>
                </AnimatePresence>
              </div>

              <button
                type="button"
                className="carousel-nav next"
                data-focus
                aria-label="Vídeo seguinte"
                onClick={() => go(1)}
              >
                <span className="mono">Seguinte</span>
                <ArrowIcon dir="next" />
              </button>
            </motion.div>

            <div className="carousel-foot">
              <div className="carousel-caption">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={current.id}
                    className="carousel-caption-info"
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -10, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className="mono carousel-caption-code">{current.n}A</span>
                    <strong className="carousel-caption-title">
                      {String(activeIndex + 1).padStart(2, "0")} / {totalLabel}
                    </strong>
                  </motion.div>
                </AnimatePresence>
                <div className="carousel-mobile-nav">
                  <button
                    type="button"
                    className="carousel-mobile-btn mono"
                    aria-label="Vídeo anterior"
                    onClick={() => go(-1)}
                  >
                    <ArrowIcon dir="prev" />
                    <span>Anterior</span>
                  </button>
                  <button
                    type="button"
                    className="carousel-mobile-btn mono"
                    aria-label="Vídeo seguinte"
                    onClick={() => go(1)}
                  >
                    <span>Seguinte</span>
                    <ArrowIcon dir="next" />
                  </button>
                </div>
              </div>

              <div className="carousel-thumbs" ref={thumbsRef} aria-label="Miniaturas dos vídeos">
                {album.map((p, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <button
                      type="button"
                      key={p.id}
                      className={`carousel-thumb${isActive ? " is-active" : ""}`}
                      data-focus
                      aria-label={`Ver vídeo ${p.n}`}
                      aria-current={isActive ? "true" : undefined}
                      onClick={() => jumpTo(i)}
                    >
                      <span className="carousel-thumb-img">
                        <AlbumMedia photo={p} mode="thumb" />
                        <span className="carousel-thumb-play" aria-hidden="true">
                          <PlayIcon size={10} />
                        </span>
                      </span>
                      <span className="mono carousel-thumb-n">{p.n}A</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
