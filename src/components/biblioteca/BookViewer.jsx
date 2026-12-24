import { useEffect, useRef, useState } from "react";
import StageControls from "@/components/glass/StageControls";
import BookCover from "@/components/biblioteca/BookCover";
import BookControls from "@/components/biblioteca/BookControls";
import PageTurner from "@/components/biblioteca/PageTurner";
import { useAppearance } from "@/components/theme/ThemeProvider";
import { cn } from "@/lib/utils";
import { createStage, disposeModel } from "@/lib/stage3d";
import { BOOK_FLOOR, CLOSED_HALF, CLOSED_RADIUS, OPEN_HALF, OPEN_RADIUS, buildBook } from "@/lib/book-model";

const VIEWS = {
  front: { yaw: 0.55, pitch: 0.16 },
  back: { yaw: 0.55 + Math.PI, pitch: 0.16 },
  spine: { yaw: 1.25, pitch: 0.12 },
  open: { yaw: 0, pitch: 0.24 },
};
const FONTS = ['600 60px "Playfair Display"', '600 40px "Plus Jakarta Sans"'];
const START = { open: false, spread: 1, side: "front", spin: false };

export default function BookViewer({ book }) {
  const { resolvedTheme } = useAppearance();
  const dark = resolvedTheme !== "light";
  const boxRef = useRef(null);
  const hostRef = useRef(null);
  const stageRef = useRef(null);
  const poseRef = useRef(START);
  const [pose, setPose] = useState(START);
  const [full, setFull] = useState(false);
  const [supported, setSupported] = useState(true);

  const frameView = () => {
    const { open, side, spin } = poseRef.current;
    const view = VIEWS[open ? "open" : side];
    if (open) stageRef.current?.frame(OPEN_RADIUS * 0.84, OPEN_HALF);
    else stageRef.current?.frame(CLOSED_RADIUS, CLOSED_HALF);
    stageRef.current?.view(view.yaw, view.pitch, open || spin);
  };

  useEffect(() => {
    const stage = createStage(hostRef.current, {
      ...VIEWS.front,
      dark,
      motion: "sway",
      label: `Livro 3D interativo: ${book.title}. Setas giram, mais e menos controlam o zoom.`,
    });
    if (!stage) {
      setSupported(false);
      return undefined;
    }
    stageRef.current = stage;
    stage.setFloor(BOOK_FLOOR, OPEN_RADIUS);
    frameView();

    let model = null;
    let cancelled = false;
    // As capas são desenhadas em canvas: as fontes precisam estar carregadas.
    Promise.allSettled(FONTS.map((font) => document.fonts.load(font))).then(() => {
      if (cancelled) return;
      model = buildBook(book, stage.maxAnisotropy);
      stage.scene.add(model.root);
      stage.setOnFrame((dt) => {
        model.update(dt, poseRef.current, stage.reduced);
        const { rotation } = model.root;
        if (poseRef.current.spin) rotation.y = (rotation.y + dt * 0.6) % (Math.PI * 2);
        else {
          // Ao parar, volta para a frente pelo caminho mais curto.
          if (rotation.y > Math.PI) rotation.y -= Math.PI * 2;
          rotation.y *= Math.exp(-dt * 6);
        }
      });
    });

    return () => {
      cancelled = true;
      stageRef.current = null;
      if (model) disposeModel(model.root);
      stage.dispose();
    };
  }, [book, dark]);

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === boxRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const change = (patch) => {
    const next = { ...poseRef.current, ...patch };
    const reframe = ["open", "side", "spin"].some((key) => next[key] !== poseRef.current[key]);
    poseRef.current = next;
    setPose(next);
    if (reframe) frameView();
  };

  const toggleFull = () => (full ? document.exitFullscreen() : boxRef.current.requestFullscreen());

  if (!supported) {
    return (
      <BookCover
        title={book.title}
        author={book.author}
        style={book.cover_style}
        pages={book.pages}
        className="mx-auto my-8 w-[168px]"
      />
    );
  }

  return (
    <div ref={boxRef} className={cn(full && "flex flex-col justify-center bg-surface p-4")}>
      <div className="relative">
        <div
          ref={hostRef}
          className={cn(
            "w-full [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)]",
            full ? "h-[calc(100dvh-210px)]" : "h-[360px] sm:h-[480px]",
          )}
        />
        <StageControls onZoom={(factor) => stageRef.current?.zoomBy(factor)} onReset={frameView} />
      </div>
      {pose.open ? <PageTurner book={book} spread={pose.spread} onSpread={(spread) => change({ spread })} /> : null}
      <BookControls pose={pose} full={full} onChange={change} onFull={toggleFull} />
      <p className="mt-3 text-center text-[11.5px] text-ink-muted">
        Arraste para girar. Clique no livro e use a roda, ou faça a pinça, para aproximar.
      </p>
    </div>
  );
}