import { useEffect, useRef } from "react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/tmppdf")({ ssr: false, component: Tmp });

function Tmp() {
  const ref = useRef(null);
  useEffect(() => {
    (async () => {
      const base = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";
      const lib = await import(/* @vite-ignore */ `${base}pdf.min.mjs`);
      lib.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.mjs`;
      ref.current.innerHTML = "";
      const pdf = await lib.getDocument("/tmp-perf-andares.pdf").promise;
      for (let k = 1; k <= Math.min(6, pdf.numPages); k += 1) {
        const page = await pdf.getPage(k);
        const viewport = page.getViewport({ scale: 1.05 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        ref.current.appendChild(canvas);
        await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
      }
    })();
  }, []);
  return <div ref={ref} className="grid grid-cols-3 gap-2" />;
}