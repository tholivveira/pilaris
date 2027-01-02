import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

export const KINDS = ["residencial", "comercial", "industrial"];
export const STATUSES = ["em_andamento", "concluido"];

const mine = (context) => ({ created_by_id: context.user.id });

/** A RLS deixa o administrador ler tudo: o recorte aqui é sempre do próprio autor. */
async function ownProject(context, id) {
  const project = await context
    .getBase44()
    .entities.StructureProject.get(id)
    .catch((error) => {
      if (error?.status === 404) return null;
      throw error;
    });
  if (!project || project.created_by_id !== context.user.id) {
    throw Object.assign(new Error("Projeto não encontrado."), { status: 404 });
  }
  return project;
}

const Fields = z.object({
  title: z.string().trim().min(1).max(80),
  location: z.string().trim().max(80).optional(),
  kind: z.enum(KINDS),
  stage: z.string().trim().max(60).optional(),
  progress: z.number().int().min(0).max(100).optional(),
  model: z.string().max(40000).optional(),
  report_generated: z.boolean().optional(),
});

export const listProjects = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const page = await context
      .getBase44()
      .entities.StructureProject.filter(mine(context), { sort: "-updated_date", limit: 100 });
    return page.items;
  });

/** Sem `id`, salva por cima de um projeto do mesmo autor com o mesmo nome, sem duplicar. */
export const saveProject = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(Fields.extend({ id: z.string().min(1).max(64).optional() }))
  .handler(async ({ data: { id, report_generated, ...fields }, context }) => {
    const { StructureProject } = context.getBase44().entities;
    const patch = {
      ...fields,
      ...(report_generated ? { report_generated_at: new Date().toISOString() } : {}),
    };

    if (id) {
      await ownProject(context, id);
      return StructureProject.update(id, patch);
    }

    const same = await StructureProject.filter({ ...mine(context), title: fields.title }, { limit: 1 });
    if (same.items[0]) return StructureProject.update(same.items[0].id, patch);

    return StructureProject.create({
      ...patch,
      status: "em_andamento",
      progress: fields.progress ?? 0,
    });
  });

/** Avanço da obra; chegar a 100% conclui o projeto. */
export const setProjectProgress = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), progress: z.number().int().min(0).max(100) }))
  .handler(async ({ data, context }) => {
    await ownProject(context, data.id);
    return context
      .getBase44()
      .entities.StructureProject.update(data.id, {
        progress: data.progress,
        status: data.progress >= 100 ? "concluido" : "em_andamento",
      });
  });

export const setProjectStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64), status: z.enum(STATUSES) }))
  .handler(async ({ data, context }) => {
    await ownProject(context, data.id);
    const progress = data.status === "concluido" ? 100 : undefined;
    return context
      .getBase44()
      .entities.StructureProject.update(data.id, { status: data.status, ...(progress === undefined ? {} : { progress }) });
  });

export const markProjectReport = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    await ownProject(context, data.id);
    return context
      .getBase44()
      .entities.StructureProject.update(data.id, { report_generated_at: new Date().toISOString() });
  });

export const deleteProject = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    await ownProject(context, data.id);
    await context.getBase44().entities.StructureProject.delete(data.id);
    return { ok: true };
  });