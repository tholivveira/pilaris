import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Bell, BookOpen, ChevronRight, FileCheck2, Trash2, TrendingUp, Trophy } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { dismissNotifications, listNotifications } from "@/lib/server-fns";

const ICONS = {
  lesson: BookOpen,
  quiz: FileCheck2,
  result: TrendingUp,
  done: Trophy,
};

export default function NotificationBell() {
  const client = useQueryClient();
  const [open, setOpen] = useState(false);
  const fetchNotifications = useServerFn(listNotifications);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => fetchNotifications(),
    staleTime: 30_000,
  });

  const sendDismiss = useServerFn(dismissNotifications);
  const dismiss = useMutation({
    mutationFn: async (ids) => {
      await sendDismiss({ data: { ids } });
      // Há avisos além dos exibidos: busca de novo para completar a lista.
      if (data.ids.length > data.items.length && ids.length < data.ids.length) {
        await refetch();
        return;
      }
      client.setQueryData(["notifications"], (current) => {
        const left = current.items.filter((item) => !ids.includes(item.id));
        return {
          items: left,
          ids: current.ids.filter((id) => !ids.includes(id)),
          pending: left.filter((item) => item.kind === "lesson" || item.kind === "quiz").length,
        };
      });
    },
    onError: () => toast.error("Não foi possível apagar. Tente de novo."),
  });

  const items = data?.items ?? [];
  const pending = data?.pending ?? 0;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) refetch();
      }}
    >
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label={pending ? `Notificações (${pending} pendentes)` : "Notificações"}
          className="glass glass-control relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink transition-transform duration-200 hover:scale-[1.04] active:scale-95"
        >
          <Bell className="h-[18px] w-[18px]" strokeWidth={1.6} />
          {pending ? (
            <span className="num absolute right-1.5 top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-brand2 px-1 text-[9.5px] font-bold text-brand-ink">
              {pending}
            </span>
          ) : null}
        </button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-full max-w-[400px] border-0 bg-surface-solid/85 p-0 backdrop-blur-2xl sm:max-w-[400px]"
      >
        <SheetHeader className="border-b border-ink/10 px-5 py-4 text-left">
          <SheetTitle className="font-heading text-[15px] font-extrabold tracking-[-0.02em] text-ink">
            Notificações
          </SheetTitle>
          <p className="text-[11.5px] text-ink-muted">
            {pending ? `${pending} pendente${pending > 1 ? "s" : ""} no seu estudo` : "Tudo em dia por aqui"}
          </p>
          {items.length ? (
            <button
              type="button"
              disabled={dismiss.isPending}
              onClick={() => dismiss.mutate(data.ids)}
              className="inline-flex min-h-[40px] items-center gap-1.5 self-start text-[12.5px] font-semibold text-ink-soft transition-colors hover:text-ink disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={2} />
              {dismiss.isPending ? "Apagando" : "Apagar todas"}
            </button>
          ) : null}
        </SheetHeader>

        <div className="max-h-[calc(100dvh-9rem)] overflow-y-auto px-2 py-2">
          {isLoading ? (
            <div className="space-y-2 p-2">
              {[0, 1, 2].map((key) => (
                <div key={key} className="h-14 animate-pulse rounded-[18px] bg-ink/5" />
              ))}
            </div>
          ) : items.length ? (
            items.map((item) => {
              const Icon = ICONS[item.kind] ?? Bell;
              return (
                <div key={item.id} className="flex items-center">
                <Link
                  to={item.to}
                  params={item.params}
                  onClick={() => setOpen(false)}
                  className="flex min-w-0 flex-1 items-start gap-3 rounded-[18px] p-3 transition-colors hover:bg-ink/5"
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink/5 text-ink">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] font-bold leading-snug text-ink">{item.title}</span>
                    <span className="mt-0.5 block text-[11.5px] leading-snug text-ink-muted">{item.detail}</span>
                  </span>
                </Link>
                <button
                  type="button"
                  aria-label={`Apagar aviso: ${item.title}`}
                  disabled={dismiss.isPending}
                  onClick={() => dismiss.mutate([item.id])}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.9} />
                </button>
                </div>
              );
            })
          ) : (
            <div className="px-3 py-10 text-center">
              <p className="text-[12.5px] font-semibold text-ink">Nada pendente</p>
              <p className="mt-1 text-[11.5px] text-ink-muted">
                Comece uma trilha ou faça um simulado para receber avisos aqui.
              </p>
              <Link
                to="/cursos"
                onClick={() => setOpen(false)}
                className="mt-4 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-brand px-4 text-[12px] font-bold text-brand-ink"
              >
                Ver cursos
                <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
              </Link>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}