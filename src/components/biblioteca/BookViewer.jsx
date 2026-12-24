import { useEffect, useRef, useState } from "react";
import { BookOpen, RefreshCw, RotateCcw } from "lucide-react";
import GlassButton from "@/components/glass/GlassButton";
import BookCover from "@/components/biblioteca/BookCover";
import { useAppearance } from "@/components/theme/ThemeProvider";
import { createStage, disposeModel } from "@/lib/stage3d";
import { BOOK_FLOOR, CLOSED_RADIUS, OPEN_RADIUS, buildBook } from "@/lib/book-model";

const CLOSED = { yaw: 0.55, pitch: 0.16 };
const OPENED = { yaw: 0, pitch: 0.24 };
const FONTS = ['600 60px "Playfair Display"', '600 40px "Plus Jakarta Sans"'];

export default function BookViewer({ book }) {
  const { resolvedTheme } = useAppearance();
  const dark = resolvedTheme !== "light";
  const hostRef = useRef(null);
  const stageRef = useRef(null);
  const openRef = useRef(false);
  const backRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [back, setBack] = useState(false);
  const [supported, setSupported] = useState(true);

  const frameView = () => {
    const view = openRef.current ? OPENED : CLOSED;
    stageRef.current?.frame(openRef.current ? OPEN_RADIUS : CLOSED_RADIUS);
    stageRef.current?.view(view.yaw + (backRef.current ? Math.PI : 0), view.pitch);
  };

  useEffect(() => {
    const stage = createStage(hostRef.current, {
      ...CLOSED,
      dark,
      motion: "sway",
      label: `Livro 3D interativo: ${book.title}. Use as setas para girar.`,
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
      let progress = openRef.current ? 1 : 0;
      stage.setOnFrame((dt) => {
        const target = openRef.current ? 1 : 0;
        const step = stage.reduced ? 1 : dt / 1.5;
        progress += Math.min(step, Math.max(-step, target - progress));
        model.setOpen(progress);
      });
    });

    return () => {
      cancelled = true;
      stageRef.current = null;
      if (model) disposeModel(model.root);
      stage.dispose();
    };
  }, [book, dark]);

  const show = (nextOpen, nextBack) => {
    openRef.current = nextOpen;
    backRef.current = nextBack;
    setOpen(nextOpen);
    setBack(nextBack);
    frameView();
  };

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
    <div>
      <div ref={hostRef} className="h-[340px] w-full [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] sm:h-[420px]" />
      <div className="flex items-center justify-center gap-2 pb-1">
        <GlassButton size="sm" onClick={() => show(!open, false)}>
          <BookOpen className="h-4 w-4" strokeWidth={2} />
          {open ? "Fechar livro" : "Abrir livro"}
        </GlassButton>
        <GlassButton variant="glass" size="sm" onClick={() => show(false, !back)}>
          <RefreshCw className="h-4 w-4" strokeWidth={2} />
          {back ? "Ver capa" : "Ver verso"}
        </GlassButton>
        <GlassButton variant="glass" size="icon" aria-label="Recentralizar vista" onClick={frameView}>
          <RotateCcw className="h-4 w-4" strokeWidth={1.9} />
        </GlassButton>
      </div>
    </div>
  );
}