import { useCallback, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { todayKey } from "@/hooks/use-today";
import { logStudy } from "@/lib/session-fns";
import { dayKey } from "@/lib/study-metrics";

const TICK = 5;
const SAVE_EVERY = 60;
const IDLE_MS = 120_000;
const SETTLE_MS = 2500;
const SIGNS = ["pointerdown", "pointermove", "keydown", "scroll", "wheel"];

/**
 * Conta o tempo ativo na tela: para com a aba escondida ou após dois minutos sem uso.
 * Devolve `touchCalc`: uma sequência de ajustes seguida de pausa vale um cálculo.
 */
export function useStudyTimer(kind) {
  const client = useQueryClient();
  const send = useServerFn(logStudy);
  const pending = useRef({ seconds: 0, calcs: 0 });
  const settling = useRef(null);

  const flush = useCallback(async () => {
    const seconds = Math.min(pending.current.seconds, 3600);
    const calcs = Math.min(pending.current.calcs, 200);
    if (!seconds && !calcs) return;
    pending.current = { seconds: 0, calcs: 0 };
    const date = dayKey(new Date());
    try {
      await send({ data: { date, kind, seconds, calcs } });
    } catch {
      // Sem conexão: tenta de novo no próximo envio.
      pending.current.seconds += seconds;
      pending.current.calcs += calcs;
      return;
    }
    const item = { at: `${date}T12:00:00`, minutes: seconds / 60, calcs, reading: kind === "aula" };
    client.setQueryData(todayKey(date), (list) => list && [...list, item]);
  }, [client, kind, send]);

  useEffect(() => {
    let last = Date.now();
    const touch = () => {
      last = Date.now();
    };
    const onHide = () => document.hidden && flush();
    const timer = window.setInterval(() => {
      if (document.hidden || Date.now() - last > IDLE_MS) return;
      pending.current.seconds += TICK;
      if (pending.current.seconds >= SAVE_EVERY) flush();
    }, TICK * 1000);
    SIGNS.forEach((name) => window.addEventListener(name, touch, { passive: true, capture: true }));
    document.addEventListener("visibilitychange", onHide);

    return () => {
      window.clearInterval(timer);
      SIGNS.forEach((name) => window.removeEventListener(name, touch, { capture: true }));
      document.removeEventListener("visibilitychange", onHide);
      if (settling.current) {
        window.clearTimeout(settling.current);
        settling.current = null;
        pending.current.calcs += 1;
      }
      flush();
    };
  }, [flush]);

  return useCallback(() => {
    window.clearTimeout(settling.current);
    settling.current = window.setTimeout(() => {
      settling.current = null;
      pending.current.calcs += 1;
      flush();
    }, SETTLE_MS);
  }, [flush]);
}