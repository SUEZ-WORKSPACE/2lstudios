"use client";
import { useRef, useState, type FormEvent } from "react";
import { animate, svg } from "animejs";
import { contact, services } from "@/content/site";
import { ScrollTrigger, useGSAP } from "@/lib/gsap";
import { CAMERA, ELL, MARK_VIEWBOX, TWO } from "./Logo";

const STRIPES = Array.from({ length: 12 }, (_, i) => i);

type SocialKind = "whatsapp" | "instagram" | "facebook" | "tiktok" | "linkedin";

function SocialIcon({ name }: { name: SocialKind }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      {name === "whatsapp" && (
        <>
          <path
            d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L4 20l1.1-3.8A8.5 8.5 0 1 1 20.5 11.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.6 8.8c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5a5.8 5.8 0 0 0 2.5 2.5c.2.1.4.1.5 0l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.5.5-2.6.1a9.4 9.4 0 0 1-4.8-4.8c-.4-1.1-.2-2.1.1-2.6Z"
            fill="currentColor"
          />
        </>
      )}
      {name === "instagram" && (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="3.8" fill="none" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
        </>
      )}
      {name === "facebook" && (
        <path
          d="M14.5 20v-7h2.4l.4-2.8h-2.8V8.4c0-.8.2-1.4 1.4-1.4h1.5V4.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H9v2.8h2.5v7h3Z"
          fill="currentColor"
        />
      )}
      {name === "tiktok" && (
        <path
          d="M14.5 4h2.4c.3 1.9 1.5 3.3 3.4 3.7v2.5a6.2 6.2 0 0 1-3.4-1.1v5.3a5.2 5.2 0 1 1-4.5-5.1v2.6a2.7 2.7 0 1 0 2.1 2.6V4Z"
          fill="currentColor"
        />
      )}
      {name === "linkedin" && (
        <>
          <rect x="3.5" y="3.5" width="17" height="17" rx="2.5" fill="none" stroke="currentColor" strokeWidth="1.75" />
          <circle cx="8" cy="8.2" r="1.1" fill="currentColor" />
          <path
            d="M7 11h2v6H7v-6Zm4 0h1.9v.9c.4-.6 1.2-1.1 2.2-1.1 1.7 0 2.9 1.1 2.9 3.1V17h-2v-2.8c0-.9-.4-1.5-1.3-1.5s-1.5.6-1.5 1.5V17H11v-6Z"
            fill="currentColor"
          />
        </>
      )}
    </svg>
  );
}

function Stick({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 600 44" preserveAspectRatio="none" aria-hidden="true">
      <rect width="600" height="44" fill="#fff" />
      {STRIPES.map((i) => (
        <polygon key={i} points={`${i * 56 - 22},44 ${i * 56 + 6},44 ${i * 56 + 34},0 ${i * 56 + 6},0`} fill="#231f20" />
      ))}
    </svg>
  );
}

export function Contact() {
  const root = useRef<HTMLElement>(null);
  const [sent, setSent] = useState(false);

  const clap = (then?: () => void) => {
    const stick = root.current!.querySelector(".cl-top");
    const board = root.current!.querySelector(".cl-board");
    animate(stick!, { rotate: [-17, 0], duration: 210, ease: "inQuad" });
    animate(board!, {
      translateY: [{ to: 7, duration: 60, delay: 200 }, { to: 0, duration: 340 }],
      ease: "outElastic(1, .4)",
      onComplete: () => then?.(),
    });
  };

  useGSAP(
    () => {
      const stick = root.current!.querySelector<HTMLElement>(".cl-top")!;
      stick.style.transform = "rotate(-17deg)";
      ScrollTrigger.create({ trigger: ".cl-board", start: "top 70%", once: true, onEnter: () => clap() });

      const drawables = svg.createDrawable(root.current!.querySelectorAll(".ft-mark path"));
      animate(drawables, { draw: "0 0", duration: 1 });
      ScrollTrigger.create({
        trigger: ".ft-mark",
        start: "top 90%",
        once: true,
        onEnter: () => {
          animate(drawables, { draw: "0 1", duration: 1800, ease: "inOutQuart" });
          animate(root.current!.querySelectorAll(".ft-mark path"), {
            fillOpacity: [0, 1],
            duration: 900,
            delay: 1300,
            ease: "outQuad",
          });
        },
      });
    },
    { scope: root },
  );

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = [
      `Empresa: ${f.get("empresa")}`,
      `Serviço: ${f.get("servico")}`,
      `Contacto: ${f.get("contacto")}`,
      `Ideia: ${f.get("ideia") || "-"}`,
    ].join("\n");
    const whatsappDigits = contact.whatsapp.replace(/\D/g, "");
    const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(body)}`;

    const stick = root.current!.querySelector<HTMLElement>(".cl-top")!;
    animate(stick, {
      rotate: -17,
      duration: 260,
      ease: "outQuad",
      onComplete: () =>
        clap(() => {
          setSent(true);
          window.location.href = url;
        }),
    });
  };

  const whatsappDigits = contact.whatsapp.replace(/\D/g, "");
  const socials: { name: SocialKind; label: string; href: string }[] = [
    { name: "whatsapp", label: `WhatsApp ${contact.whatsappLabel}`, href: `https://wa.me/${whatsappDigits}` },
    { name: "instagram", label: "Instagram", href: contact.instagram },
    { name: "facebook", label: "Facebook", href: contact.facebook },
    { name: "tiktok", label: "TikTok", href: contact.tiktok },
    { name: "linkedin", label: "LinkedIn", href: contact.linkedin },
  ];

  const today = new Intl.DateTimeFormat("pt-PT", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());

  return (
    <section className="ct" ref={root} id="contacto" data-scene="08 / Acção">
      {contact.bgImage && (
        <div className="ct-bg" aria-hidden="true">
          <div className="ct-bg-sticky">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={contact.bgImage} alt="" />
          </div>
        </div>
      )}
      <div className="ct-grid">
        <header className="ct-copy">
          <span className="ct-eyebrow mono">08 / Contacto directo</span>
          <h2 className="ct-title">
            <span className="block">Luz. Câmara.</span>
            <em>Falta a sua marca.</em>
          </h2>
          <div className="ct-lead">
            <p className="ct-lead-kicker mono">Preencha a claquete e carregue em Acção</p>
            <p className="ct-lead-body">
              A mensagem segue directamente para o nosso WhatsApp. Respondemos com uma ideia, não com uma tabela de preços.
            </p>
          </div>
        </header>

        <form className="cl-board" onSubmit={submit}>
          <div className="cl-sticks">
            <Stick className="cl-top" />
            <Stick className="cl-bottom" />
          </div>
          <div className="cl-body">
            <label className="cl-wide">
              <span className="mono">Produção</span>
              <input name="empresa" required placeholder="Nome da empresa" autoComplete="organization" />
            </label>
            <label>
              <span className="mono">Serviço</span>
              <select name="servico" defaultValue={services[0].name}>
                {services.map((s) => (
                  <option key={s.take}>{s.name}</option>
                ))}
              </select>
            </label>
            <label>
              <span className="mono">Contacto</span>
              <input name="contacto" required placeholder="Telefone ou email" />
            </label>
            <label className="cl-wide">
              <span className="mono">A ideia</span>
              <textarea name="ideia" rows={2} placeholder="O que precisa de mostrar?" />
            </label>
            <div className="cl-meta mono">
              <span>Dir. 2L Studio</span>
              <span suppressHydrationWarning>Data {today}</span>
              <span>Cena 01 · Take 01</span>
            </div>
            <button className="cl-go" type="submit" data-focus>
              {sent ? "Corta! A abrir o WhatsApp" : "Acção"}
            </button>
          </div>
        </form>

        <div className="ct-links mono">
          {socials.map((s) => {
            const external = s.href !== "#";
            return (
              <a
                key={s.name}
                className="ct-link"
                href={s.href}
                target={external ? "_blank" : undefined}
                rel={external ? "noreferrer" : undefined}
                data-focus
              >
                <SocialIcon name={s.name} />
                <span>{s.label}</span>
              </a>
            );
          })}
        </div>
      </div>

      <footer className="ft">
        <svg className="ft-mark" viewBox={MARK_VIEWBOX} role="img" aria-label="2L Studio">
          <path d={TWO} />
          <path d={ELL} />
          <path d={CAMERA} />
        </svg>
        <div className="ft-row mono">
          <span>© {new Date().getFullYear()} 2L Studio</span>
          <span>Fim de bobina</span>
          <a href="https://suez.co.ao" target="_blank" rel="noopener" data-focus>
            Desenvolvido por Suez Inovações
          </a>
          <a href="#inicio" data-focus>Rebobinar</a>
        </div>
      </footer>
    </section>
  );
}
