"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CAMERA, ELL, LETTERS, TWO } from "./Logo";

type Scene =
  | { id: string; n: string; label: string; type: "vector" }
  | { id: string; n: string; label: string; type: "image"; image: string };

const SCENES: Scene[] = [
  { id: "logo", n: "01", label: "2L Studio", type: "vector" },
  { id: "set", n: "02", label: "Set de Rodagem", type: "image", image: "/images/cinema-set.jpg" },
  { id: "estreia", n: "03", label: "Estreia", type: "image", image: "/images/process-estreia.jpg" },
];

const SIZE = 3;
const EMPTY = 8;
const SOLVED = [0, 1, 2, 3, 4, 5, 6, 7, 8];
// 6 inversões (par) -> estado inicial 100% determinístico para SSR e garantidamente resolvível.
const INITIAL_BOARD = [1, 2, 5, 0, 4, 3, 6, 7, 8];

function isSolved(board: number[]) {
  return board.every((v, i) => v === i);
}

function isAdjacent(a: number, b: number) {
  const ra = Math.floor(a / SIZE);
  const ca = a % SIZE;
  const rb = Math.floor(b / SIZE);
  const cb = b % SIZE;
  return Math.abs(ra - rb) + Math.abs(ca - cb) === 1;
}

function createShuffledBoard(steps = 22) {
  const next = [...SOLVED];
  let emptyPos = next.indexOf(EMPTY);
  let prevPos = -1;

  for (let s = 0; s < steps; s++) {
    const r = Math.floor(emptyPos / SIZE);
    const c = emptyPos % SIZE;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(emptyPos - SIZE);
    if (r < SIZE - 1) neighbors.push(emptyPos + SIZE);
    if (c > 0) neighbors.push(emptyPos - 1);
    if (c < SIZE - 1) neighbors.push(emptyPos + 1);

    const choices = neighbors.filter((n) => n !== prevPos);
    const pick = choices[Math.floor(Math.random() * choices.length)];
    [next[emptyPos], next[pick]] = [next[pick], next[emptyPos]];
    prevPos = emptyPos;
    emptyPos = pick;
  }

  return isSolved(next) ? [...INITIAL_BOARD] : next;
}

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function LogoPosterArt({ tileIndex }: { tileIndex?: number }) {
  const unit = 400 / SIZE;
  const viewBox =
    tileIndex === undefined
      ? "0 0 400 400"
      : `${(tileIndex % SIZE) * unit} ${Math.floor(tileIndex / SIZE) * unit} ${unit} ${unit}`;

  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id="pz-glow" cx="72%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#e5352b" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1a1718" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="#1a1718" />
      <rect width="400" height="400" fill="url(#pz-glow)" />
      <rect x="22" y="22" width="356" height="356" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1.5" />
      <path d="M22 46V22H46M354 22H378V46M378 354V378H354M46 378H22V354" fill="none" stroke="#e5352b" strokeWidth="2.5" />
      <line x1="22" y1="200" x2="36" y2="200" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
      <line x1="364" y1="200" x2="378" y2="200" stroke="rgba(255,255,255,0.28)" strokeWidth="1.5" />
      <g transform="translate(73.15 74.85) scale(0.86) translate(-274 -152)">
        <path d={TWO} fill="#ffffff" />
        <path d={ELL} fill="#ffffff" />
        <path d={CAMERA} fill="#e5352b" />
        {LETTERS.map((d) => (
          <path key={d} fillRule="evenodd" d={d} fill="#ffffff" />
        ))}
      </g>
    </svg>
  );
}

function TileVisual({ scene, tileIndex }: { scene: Scene; tileIndex?: number }) {
  if (scene.type === "vector") {
    return <LogoPosterArt tileIndex={tileIndex} />;
  }
  if (tileIndex === undefined) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={scene.image} alt={scene.label} draggable={false} />;
  }
  return (
    <div
      className="pz-tile-photo"
      style={{
        backgroundImage: `url(${scene.image})`,
        backgroundSize: `${SIZE * 100}% ${SIZE * 100}%`,
        backgroundPosition: `${(tileIndex % SIZE) * 50}% ${Math.floor(tileIndex / SIZE) * 50}%`,
      }}
    />
  );
}

export function Table() {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [board, setBoard] = useState<number[]>(INITIAL_BOARD);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [won, setWon] = useState(false);

  const scene = SCENES[sceneIndex];
  const emptyPos = board.indexOf(EMPTY);

  useEffect(() => {
    if (!started || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [started, won]);

  const resetWithBoard = (nextBoard: number[], nextWon = false) => {
    setBoard(nextBoard);
    setMoves(0);
    setSeconds(0);
    setStarted(false);
    setWon(nextWon);
  };

  const handleTileClick = (pos: number) => {
    if (won || !isAdjacent(pos, emptyPos)) return;
    const next = [...board];
    [next[pos], next[emptyPos]] = [next[emptyPos], next[pos]];
    setBoard(next);
    setMoves((m) => m + 1);
    setStarted(true);
    if (isSolved(next)) setWon(true);
  };

  const selectScene = (index: number) => {
    setSceneIndex(index);
    resetWithBoard(createShuffledBoard(20));
  };

  return (
    <section className="tb paper" id="artes" data-scene="07 / Passatempo">
      <header className="tb-head">
        <span className="mono tb-eyebrow">07 / Pausa criativa · Quebra-cabeças</span>
        <h2>Monta o plano.</h2>
      </header>

      <div className="pz-stage">
        <div className="pz-board-wrap">
          <div
            className={`pz-board${won ? " is-won" : ""}`}
            role="grid"
            aria-label={`Quebra-cabeças ${scene.label}`}
          >
            {board.map((tile, pos) => {
              if (tile === EMPTY && !won) {
                return <div key="empty" className="pz-empty" aria-hidden="true" />;
              }
              const canMove = !won && isAdjacent(pos, emptyPos);
              return (
                <motion.button
                  key={tile}
                  type="button"
                  layout
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className={`pz-tile${canMove ? " can-move" : ""}`}
                  onClick={() => handleTileClick(pos)}
                  disabled={!canMove}
                  data-cursor={canMove ? "Mover" : undefined}
                  aria-label={`Peça ${tile + 1}`}
                >
                  <TileVisual scene={scene} tileIndex={tile} />
                  {showNumbers && !won && (
                    <span className="pz-tile-num mono">{String(tile + 1).padStart(2, "0")}</span>
                  )}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence>
            {won && (
              <motion.div
                className="pz-win"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div>
                  <span className="mono pz-win-tag">Plano fechado</span>
                  <strong>{scene.label} montado em {moves} jogadas · {formatTime(seconds)}</strong>
                </div>
                <div className="pz-win-btns">
                  <button
                    type="button"
                    className="pz-action mono"
                    data-focus
                    onClick={() => resetWithBoard(createShuffledBoard(22))}
                  >
                    Jogar novamente
                  </button>
                  <button
                    type="button"
                    className="pz-action pz-action--accent mono"
                    data-focus
                    onClick={() => selectScene((sceneIndex + 1) % SCENES.length)}
                  >
                    Próxima cena
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <aside className="pz-panel">
          <div className="pz-block">
            <span className="mono pz-label">Escolher cena</span>
            <div className="pz-scenes">
              {SCENES.map((s, i) => {
                const isActive = i === sceneIndex;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`pz-scene-btn${isActive ? " is-active" : ""}`}
                    data-focus
                    aria-pressed={isActive}
                    onClick={() => selectScene(i)}
                  >
                    <span className="pz-scene-thumb">
                      <TileVisual scene={s} />
                    </span>
                    <span className="pz-scene-meta">
                      <span className="mono pz-scene-n">{s.n}</span>
                      <strong>{s.label}</strong>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pz-stats">
            <div>
              <span className="mono pz-label">Jogadas</span>
              <strong>{String(moves).padStart(2, "0")}</strong>
            </div>
            <div>
              <span className="mono pz-label">Tempo</span>
              <strong>{formatTime(seconds)}</strong>
            </div>
            <div>
              <span className="mono pz-label">Estado</span>
              <strong>{won ? "Concluído" : "A montar"}</strong>
            </div>
          </div>

          <div className="pz-ref">
            <div className="pz-ref-thumb">
              <TileVisual scene={scene} />
            </div>
            <div className="pz-ref-copy">
              <span className="mono pz-label">Referência · {scene.n}</span>
              <p>Clica numa peça junto ao espaço vazio para deslizar até completares o quadro.</p>
            </div>
          </div>

          <div className="pz-actions">
            <button
              type="button"
              className="pz-action mono"
              data-focus
              onClick={() => resetWithBoard(createShuffledBoard(24))}
            >
              Baralhar
            </button>
            <button
              type="button"
              className="pz-action mono"
              data-focus
              aria-pressed={showNumbers}
              onClick={() => setShowNumbers((n) => !n)}
            >
              Números: {showNumbers ? "ON" : "OFF"}
            </button>
            <button
              type="button"
              className="pz-action mono"
              data-focus
              onClick={() => resetWithBoard(SOLVED, true)}
            >
              Resolver
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
