import "reflect-metadata";
import {
  Controller,
  Post,
  Param,
  Body,
  Req,
  Res,
  Module,
  HttpException,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { PrismaClient, Prisma } from "@prisma/client";
import { randomBytes, createHash } from "node:crypto";
import { hash, verify } from "argon2";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";

import { codings, modulations, muxes, transitions, optimal } from "./model";
import { runtimeUrl } from "./database";
const db = new PrismaClient({ datasourceUrl: runtimeUrl() });
const token = () => randomBytes(32).toString("hex");
const digest = (s: string) => createHash("sha256").update(s).digest("hex");
const secure = z.enum(["true", "false"]).parse(process.env.COOKIE_SECURE ?? "false") === "true";
const cookieName = secure ? "__Host-lab" : "lab";
const cookieOptions = { httpOnly: true, sameSite: "strict" as const, secure, path: "/" };
function sessionKey(req: any) {
  const pair = (req.headers.cookie || "").split(";")
    .map((part: string) => part.trim())
    .find((part: string) => part.startsWith(cookieName + "="));
  const value = pair?.slice(cookieName.length + 1);
  return digest(value && /^[a-f0-9]{64}$/.test(value) ? value : "");
}
const loginName = z.string().trim().min(1).max(200).toLowerCase();
const role = z.enum(["Aluno", "Professor", "Administrador"]);
let dummyHash: string;
const short = z.string().trim().min(1).max(120);
const password = z.string().min(10).max(128);
const account = z.object({
  name: short,
  email: z.email().max(200).toLowerCase(),
  reg: z
    .string()
    .regex(/^[a-zA-Z0-9._-]{1,40}$/)
    .toLowerCase(),
  password,
});
import { linkSchemas, linkQuestions, linkGrade } from "./enlace";
import { radioSchemas, radioGrade, radioQuestions } from "./wifi";
import { networkSchemas, networkGrade, networkQuestions } from "./network";
import { routingSchemas, routingGrade, routingQuestions } from "./routing";
import {
  transportSchemas,
  transportQuestions,
  transportGrade,
} from "./transportGrade";
import { webSchemas, webGrade, webQuestions } from "./webGrade";
import {
  advancedSchemas,
  advancedQuestions,
  advancedGrade,
} from "./advancedGrade";
import { defaults as advancedTargets } from "./exercises";
const labIndex = z
  .int()
  .min(0)
  .max(
    11 +
      linkSchemas.length +
      radioSchemas.length +
      networkSchemas.length +
      routingSchemas.length +
      transportSchemas.length +
      webSchemas.length +
      advancedSchemas.length,
  );
const bounded = (max: number, min = 0) => z.int().min(min).max(max);
const inputSchemas = [
  { step: bounded(8), msg: z.string().max(64) },
  {
    shape: z.enum(["Estrela", "Malha", "Anel", "Árvore", "Barramento"]),
    off: z.array(bounded(14)).max(15),
    down: z.array(bounded(5)).max(6),
  },
  {
    clients: bounded(10, 1),
    capacity: bounded(20, 1),
    seconds: bounded(20, 1),
  },
  { hop: bounded(5), delay: bounded(20, 1), path: z.enum(["Trânsito", "IX"]) },
  {
    size: bounded(1500, 100),
    rate: bounded(100, 1),
    km: bounded(5000),
    proc: bounded(10),
    queue: bounded(50),
    loss: bounded(100),
    answer: z.string().max(32),
  },
  {
    freq: bounded(10, 1),
    amp: bounded(8, 1),
    phase: bounded(360),
    velocity: bounded(3, 1),
    noise: bounded(5),
    digital: z.boolean(),
    answer: z.string().max(24),
  },
  {
    bits: z.string().regex(/^[01]{0,16}$/),
    coding: z.enum(codings),
    answer: z.string().max(24),
  },
  {
    mode: z.enum(modulations),
    bits: z.string().regex(/^[01]{0,16}$/),
    baud: bounded(10, 1),
    symbol: bounded(15),
    answer: z.string().max(24),
  },
  {
    mux: z.enum(muxes),
    channels: bounded(8, 2),
    slot: bounded(7),
    speed: bounded(10, 1),
    answer: z.string().max(24),
  },
  {
    bw: bounded(10, 1),
    power: bounded(32, 1),
    noise: bounded(10, 1),
    levels: z.union([z.literal(2), z.literal(4), z.literal(8), z.literal(16)]),
    answer: z.string().max(24),
  },
  {
    fiber: z.enum(["Monomodo", "Multimodo"]),
    km: bounded(10, 1),
    splices: bounded(10),
    angle: bounded(20),
    answer: z.string().max(24),
  },
  { medium: bounded(4), port: bounded(4) },
  ...linkSchemas,
  ...radioSchemas,
  ...networkSchemas,
  ...routingSchemas,
  ...transportSchemas,
  ...webSchemas,
  ...advancedSchemas,
].map((schema) =>
  z
    .object({ ...schema, note: z.string().max(3000), choice: bounded(2) })
    .partial(),
);
const select = {
  id: true,
  name: true,
  email: true,
  role: true,
  reg: true,
  active: true,
};
const policy = z.object({
  open: z.boolean(),
  from: z.string().max(32),
  until: z.string().max(32),
  limit: z.int().min(0).max(500),
  minutes: z.int().min(0).max(600),
  weight: z.number().min(0).max(100),
  prior: z.boolean(),
  show: z.boolean(),
  guide: z.string().max(3000),
  question: short.or(z.string().min(121).max(500)),
  options: z.array(short).length(3),
  key: z.int().min(0).max(2),
  target: z.int().min(2).max(8),
});
const defaults = [
  [
    "Qual PDU transporta o pacote IP em uma rede Ethernet?",
    "Segmento",
    "Quadro",
    "Mensagem",
    1,
  ],
  [
    "Na estrela simples, o que ocorre se o switch central falhar?",
    "Todos perdem comunicação entre si",
    "Só um terminal é isolado",
    "A rede se transforma em anel",
    0,
  ],
  [
    "Quando os pacotes tendem a se acumular na fila?",
    "Ao aumentar a capacidade disponível",
    "Quando a demanda sustentada supera o enlace",
    "Quando o tráfego cessa",
    1,
  ],
  [
    "Qual é o papel de um ponto de troca de tráfego?",
    "Distribuir IPs privados",
    "Criar mensagens HTTP",
    "Facilitar a interconexão entre redes",
    2,
  ],
  [
    "Qual atraso cresce com a distância, mantendo o meio?",
    "Propagação",
    "Processamento",
    "Transmissão de um quadro",
    0,
  ],
  [
    "Se a frequência dobrar e a velocidade for constante, o comprimento de onda…",
    "Dobra",
    "Cai à metade",
    "Permanece igual",
    1,
  ],
  [
    "Qual codificação sempre muda de nível no meio de cada bit?",
    "NRZ-L",
    "AMI",
    "Manchester",
    2,
  ],
  ["Quantos bits representa cada símbolo de 16-QAM?", "4", "8", "16", 0],
  [
    "Em WDM, o que diferencia os canais ópticos?",
    "Ordem dos bits",
    "Comprimentos de onda",
    "Duração do quadro",
    1,
  ],
  [
    "Se o ruído aumentar com banda e sinal constantes, o limite de Shannon…",
    "Aumenta",
    "Permanece constante",
    "Diminui",
    2,
  ],
  [
    "O que a dispersão modal provoca na fibra multimodo?",
    "Alargamento dos pulsos",
    "Aumento da potência",
    "Redução do comprimento do enlace",
    0,
  ],
  [
    "Qual meio oferece isolamento elétrico entre prédios?",
    "Par trançado blindado",
    "Fibra óptica dielétrica",
    "Cabo coaxial",
    1,
  ],
  ...linkQuestions,
  ...radioQuestions,
  ...networkQuestions,
  ...routingQuestions,
  ...transportQuestions,
  ...webQuestions,
  ...advancedQuestions,
].map(([question, a, b, c, key], i) =>
  policy.parse({
    question,
    options: [a, b, c],
    key,
    open: true,
    from: "",
    until: "",
    limit: 0,
    minutes: 0,
    weight: 1,
    prior: false,
    show: true,
    guide: "",
    target: [
      4,
      2,
      6,
      3,
      5,
      4,
      5,
      3,
      4,
      6,
      5,
      4,
      4,
      3,
      4,
      5,
      2,
      4,
      5,
      2,
      4,
      6,
      3,
      5,
      4,
      5,
      6,
      4,
      7,
      3,
      5,
      6,
      4,
      3,
      5,
      4,
      3,
      6,
      5,
      4,
      3,
      4,
      5,
      4,
      3,
      5,
      4,
      5,
      3,
      4,
      3,
      6,
      2,
      ...advancedTargets,
    ][i],
  }),
);
function check(ok: unknown, msg = "Acesso não autorizado.", status = 403) {
  if (!ok) throw new HttpException(msg, status);
}
// Mesclar no próprio UPDATE evita sobrescrever outras atividades da turma.
async function mergeRules(gid: string, patch: Record<string, unknown>) {
  const [updated] = await db.$queryRaw<Prisma.GroupGetPayload<{}>[]>`
 UPDATE "Group" SET rules=rules || ${JSON.stringify(patch)}::jsonb
 WHERE id=${gid} AND NOT archived RETURNING *`;
  check(updated, "Turma arquivada ou indisponível.");
  return updated;
}
function visible(p: any) {
  const { key, ...rest } = p;
  return rest;
}
function grade(i: number, x: any, p: any) {
  const t = p.target;
  const near = (expected: number) =>
    typeof x.answer === "string" &&
    /^\d+([.,]\d+)?$/.test(x.answer) &&
    Math.abs(Number(x.answer.replace(",", ".")) - expected) < 0.00501;
  const practical = [
    () =>
      x.step === 8 &&
      typeof x.msg === "string" &&
      Buffer.byteLength(x.msg) >= t,
    () =>
      x.shape === "Malha" &&
      Array.isArray(x.down) &&
      !x.down.length &&
      Array.isArray(x.off) &&
      new Set(x.off).size >= t &&
      x.off.every((k: any) => Number.isInteger(k) && k >= 0 && k < 15) &&
      connected(x.off),
    () =>
      x.clients === t && Number.isInteger(x.capacity) && x.capacity === t * 2,
    () => x.path === "IX" && x.hop === 4 && x.delay === t,
    () => x.size === 1000 && x.rate === t && near(8 / t),
    () =>
      x.freq === t &&
      x.phase === 90 &&
      x.velocity === 2 &&
      x.noise === 0 &&
      near(200 / t),
    () =>
      x.coding === "Manchester" &&
      x.bits?.length === 8 &&
      x.bits.split("1").length - 1 === t &&
      near(transitions(x.bits, x.coding)),
    () =>
      x.mode === "QPSK" &&
      x.baud === t &&
      x.bits?.length === 8 &&
      new Set(x.bits.match(/../g)).size === 4 &&
      near(t * 2),
    () => x.mux === "TDM" && x.channels === t && x.speed === 4 && near(t * 4),
    () =>
      x.bw === t &&
      x.power === 15 &&
      x.noise === 1 &&
      x.levels === 8 &&
      near(t * 4),
    () =>
      x.km === t &&
      x.fiber === "Monomodo" &&
      x.splices === 2 &&
      near(0.35 * t + 1.2),
    () => optimal(t, x.medium, x.port),
    ...linkSchemas.map((_, k) => () => !!linkGrade(k, x, t)),
    ...radioSchemas.map((_, k) => () => !!radioGrade(k, x, t)),
    ...networkSchemas.map((_, k) => () => !!networkGrade(k, x, t)),
    ...routingSchemas.map((_, k) => () => !!routingGrade(k, x, t)),
    ...transportSchemas.map((_, k) => () => !!transportGrade(k, x, t)),
    ...webSchemas.map((_, k) => () => !!webGrade(k, x, t)),
    ...advancedSchemas.map((_, k) => () => advancedGrade(k, x, t)),
  ][i]();
  return {
    practical,
    quiz: x.choice === p.key,
    auto: (practical ? 6 : 0) + (x.choice === p.key ? 4 : 0),
  };
}
function connected(off: number[]) {
  const seen = new Set([0]);
  for (let round = 0; round < 6; round++) {
    let k = 0;
    for (let a = 0; a < 6; a++)
      for (let b = a + 1; b < 6; b++)
        if (!off.includes(k++) && (seen.has(a) || seen.has(b))) {
          seen.add(a);
          seen.add(b);
        }
  }
  return seen.size === 6;
}
function expired(r: any) {
  return (
    r.policy.minutes > 0 &&
    Date.now() >= +new Date(r.start) + r.policy.minutes * 60000
  );
}
async function newAccount(input: any, role = "Aluno", gid?: string, code?: string) {
  const { password, ...a } = account.parse(input);
  return db.user.create({
    data: {
      ...a,
      hash: await hash(password),
      role,
      groups: gid ? { connect: { id: gid, archived: false, code } } : undefined,
    },
    select,
  });
}
@Controller("api")
class Lab {
  @Post(":action")
  async api(
    @Param("action") action: string,
    @Body() b: any,
    @Req() req: any,
    @Res({ passthrough: true }) res: any,
  ) {
    try {
      check(req.is("application/json") && req.get("X-Lab") === "1");
      const site = req.get("Sec-Fetch-Site");
      check(!site || site === "same-origin");
      check(b && typeof b === "object" && !Array.isArray(b), "Dados inválidos.", 400);
      const key = sessionKey(req);
      if (action === "login") {
        const login = loginName.parse(b.login);
        const provided = z.string().max(128).parse(b.password);
        const u = await db.user.findFirst({
          where: { OR: [{ reg: login }, { email: login }] },
        });
        // Execute Argon2 também quando não houver uma conta ativa.
        const valid = await verify(u?.active ? u.hash : dummyHash, provided);
        const denied = "Login ou senha inválidos.";
        check(valid && u?.active && role.safeParse(u.role).success, denied, 401);
        const id = token(),
          expires = new Date(Date.now() + 12 * 3600000);
        await db.$transaction(async (tx) => {
          // Serializa a emissão da sessão com redefinições de senha e bloqueios.
          const current = await tx.$queryRaw<{ id: string }[]>`
            SELECT id FROM "User" WHERE id=${u.id} AND active AND hash=${u.hash}
            FOR UPDATE`;
          check(current.length === 1, denied, 401);
          await tx.session.deleteMany({
            where: { OR: [{ expires: { lte: new Date() } }, { key }] },
          });
          await tx.session.create({ data: { uid: u.id, key: digest(id), expires } });
        });
        res.cookie(cookieName, id, { ...cookieOptions, expires });
        return { ok: true };
      }
      if (action === "signup") {
        const g = await db.group.findUnique({
          where: { code: short.parse(b.code).toUpperCase() },
        });
        check(g && !g.archived, "Código de turma inválido.");
        return await newAccount(b, "Aluno", g.id, g.code);
      }
      if (action === "logout") {
        await db.session.deleteMany({ where: { key } });
        res.clearCookie(cookieName, cookieOptions);
        return { ok: true };
      }
      const s = await db.session.findUnique({
        where: { key },
        include: { user: true },
      });
      check(s?.user.active && s.expires > new Date() && role.safeParse(s.user.role).success,
        "Entre novamente.", 401);
      const u = s.user,
        admin = u.role === "Administrador",
        staff = admin || u.role === "Professor";
      if (action === "password") {
        check(
          await verify(u.hash, z.string().min(1).max(128).parse(b.current)),
          "Senha atual incorreta.",
        );
        await db.user.update({
          where: { id: u.id, hash: u.hash, active: true, sessions: { some: { key, expires: { gt: new Date() } } } },
          data: {
            hash: await hash(password.parse(b.password)),
            sessions: { deleteMany: { key: { not: key } } },
          },
        });
        return { ok: true };
      }
      const scope = admin
        ? {}
        : staff
          ? { owner: u.id }
          : { members: { some: { id: u.id } } };
      if (action === "state") {
        const groups = await db.group.findMany({
          where: scope,
          include: {
            teacher: { select: { name: true } },
            members: staff ? { select } : false,
          },
          orderBy: { name: "asc" },
        });
        const users = admin
          ? await db.user.findMany({ select, orderBy: { name: "asc" } })
          : [];
        const ranks = {};
        for (const g of groups)
          if (g.rules["ranking"]) {
            const scores = await db.run.groupBy({
              by: ["uid", "lab"],
              where: { gid: g.id, end: { not: null } },
              _max: { score: true },
            });
            const totals = new Map<string, number>();
            for (const s of scores)
              totals.set(s.uid, (totals.get(s.uid) || 0) + s._max.score);
            ranks[g.id] = [...totals]
              .sort((a, b) => b[1] - a[1])
              .map(([id, total]) => ({
                alias:
                  id === u.id
                    ? "Você"
                    : "Participante " + digest(g.id + id).slice(0, 5),
                total,
              }));
          }
        const runs = await db.run.findMany({
          where: { group: scope, ...(staff ? {} : { uid: u.id }) },
          orderBy: { start: "desc" },
        });
        return {
          ranks,
          me: await db.user.findUnique({ where: { id: u.id }, select }),
          users,
          groups: groups.map((g) => ({
            ...g,
            code: staff ? g.code : undefined,
            rules: defaults.map((p, i) => {
              const rule = g.rules[i] || p;
              return staff ? rule : visible(rule);
            }),
          })),
          runs: runs.map((r) => {
            const p: any = r.policy;
            return {
              ...r,
              expired: expired(r),
              policy: staff || (r.end && p.show) ? p : visible(p),
              result:
                r.end && (staff || p.show)
                  ? grade(r.lab, r.data, p)
                  : undefined,
            };
          }),
          defaults: staff ? defaults : undefined,
        };
      }
      if (action === "createUser") {
        check(admin);
        return await newAccount(b, role.parse(b.role));
      }
      if (action === "user") {
        check(admin && short.parse(b.id) !== u.id);
        return await db.user.update({
          where: { id: b.id },
          data: {
            ...(b.password
              ? { hash: await hash(password.parse(b.password)) }
              : { active: z.boolean().parse(b.active) }),
            sessions: { deleteMany: {} },
          },
          select,
        });
      }
      if (action === "group") {
        check(staff);
        const source = b.source
          ? await db.group.findFirst({
              where: { id: short.parse(b.source), ...scope },
            })
          : null;
        if (b.source) check(source, "Turma de origem indisponível.");
        const owner = admin && b.owner ? short.parse(b.owner) : u.id;
        check(
          await db.user.findFirst({
            where: { id: owner, active: true, role: { in: ["Administrador", "Professor"] } },
          }),
        );
        return await db.group.create({
          data: {
            name: short.parse(b.name),
            owner,
            code: token().slice(0, 10).toUpperCase(),
            rules: source?.rules || {},
          },
        });
      }
      const g = await db.group.findFirst({
        where: { id: short.parse(b.gid), ...scope },
      });
      check(g);
      if (action === "archive" || action === "code") {
        check(staff);
        return await db.group.update({
          where: { id: g.id },
          data:
            action === "archive"
              ? { archived: !g.archived }
              : { code: token().slice(0, 10).toUpperCase() },
        });
      }
      if (action === "review") {
        check(staff);
        return await db.run.update({
          where: { id: short.parse(b.id), gid: g.id, end: { not: null } },
          data: {
            score: z.number().min(0).max(10).parse(b.score),
            comment: z.string().max(3000).parse(b.comment),
          },
        });
      }
      check(!g.archived, "Turma arquivada.");
      if (action === "ranking") {
        check(staff);
        return await mergeRules(g.id, {
          ranking: z.boolean().parse(b.enabled),
        });
      }
      if (action === "enroll") {
        check(staff);
        if (b.id) {
          check(
            admin &&
              (await db.user.findFirst({
                where: { id: short.parse(b.id), role: "Aluno" },
              })),
          );
          return await db.group.update({
            where: { id: g.id },
            data: { members: { connect: { id: b.id } } },
          });
        }
        return await newAccount(b, "Aluno", g.id);
      }
      const lab = labIndex.parse(b.lab);
      if (action === "rules") {
        check(staff);
        const rule = policy.parse(b.rule);
        check(
          [rule.from, rule.until].every(
            (d) => !d || Number.isFinite(Date.parse(d)),
          ) &&
            (!rule.from ||
              !rule.until ||
              Date.parse(rule.from) < Date.parse(rule.until)),
          "Confira as datas.",
        );
        return await mergeRules(g.id, { [lab]: rule });
      }
      check(!staff);
      const p = g.rules[lab] || defaults[lab],
        now = Date.now();
      check(
        p.open &&
          (!p.from || Date.parse(p.from) <= now) &&
          (!p.until || Date.parse(p.until) > now),
        "Atividade indisponível neste momento.",
      );
      const where = { uid: u.id, gid: g.id, lab };
      const r = await db.run.findFirst({ where, orderBy: { seq: "desc" } });
      if (action === "begin") {
        if (r && !r.end && !expired(r)) return { id: r.id };
        check(
          !p.limit || (r?.seq || 0) < p.limit,
          "Limite de tentativas atingido.",
        );
        if (p.prior && lab)
          check(
            await db.run.findFirst({
              where: { ...where, lab: lab - 1, end: { not: null } },
            }),
            "Entregue a atividade anterior primeiro.",
          );
        const seq = (r?.seq || 0) + 1;
        try {
          return await db.run.create({
            data: { ...where, seq, policy: p },
            select: { id: true },
          });
        } catch (error) {
          if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
          ) {
            const same = await db.run.findFirst({
              where: { ...where, seq, end: null },
            });
            if (same && !expired(same)) return { id: same.id };
          }
          throw error;
        }
      }
      check(
        ["save", "submit"].includes(action) &&
          r &&
          r.id === b.id &&
          !r.end &&
          !expired(r),
        "Tentativa encerrada ou tempo esgotado. Atualize a página.",
      );
      const parsed = inputSchemas[lab].safeParse(b.data);
      if (!parsed.success)
        throw new HttpException(
          "Dados da atividade inválidos. Confira os campos da simulação.",
          400,
        );
      const data: any = parsed.data;
      check(JSON.stringify(data).length < 12000, "Resposta muito extensa.");
      const finish = action === "submit";
      if (finish)
        check(
          [0, 1, 2].includes(Number(data.choice)) &&
            typeof data.note === "string" &&
            data.note.trim(),
          "Responda à questão e registre sua conclusão.",
        );
      const saved = await db.run.updateMany({
        where: { id: r.id, end: null },
        data: {
          data,
          ...(finish
            ? { end: new Date(), score: grade(lab, data, r.policy).auto }
            : {}),
        },
      });
      check(saved.count === 1, "Tentativa encerrada. Atualize a página.");
      return { ok: true };
    } catch (e) {
      return conflict(e);
    }
  }
}
function conflict(e: any): never {
  if (e instanceof z.ZodError)
    throw new HttpException(
      "Confira os campos, a matrícula e a senha de pelo menos 10 caracteres.",
      400,
    );
  if (e instanceof Prisma.PrismaClientKnownRequestError)
    throw new HttpException(
      e.code === "P2002"
        ? "Cadastro duplicado ou tentativa já iniciada."
        : "Registro indisponível.",
      409,
    );
  throw e;
}
@Module({ controllers: [Lab] })
class App {}
async function start() {
  dummyHash = await hash(token());
  const app = await NestFactory.create<NestExpressApplication>(App, { bodyParser: false });
  const express = app.getHttpAdapter().getInstance();
  express.disable("x-powered-by");
  express.set("trust proxy", 1);
  app.use((_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  const minute = {
    windowMs: 60_000,
    legacyHeaders: false,
    message: { message: "Aguarde um minuto antes de tentar novamente." },
  };
  // O limite por origem comporta uma turma inteira atrás do mesmo proxy.
  app.use("/api/login", rateLimit({ ...minute, limit: 180 }));
  app.use("/api/signup", rateLimit({ ...minute, limit: 120 }));
  app.useBodyParser("json", { limit: "64kb", inflate: false });
  app.use((error, _req, res, next) => {
    if (![400, 413, 415].includes(error.status)) return next(error);
    return res.status(error.status).json({ message: "Corpo da requisição inválido." });
  });
  app.use("/api/login", rateLimit({
    ...minute,
    limit: 8,
    skipSuccessfulRequests: true,
    keyGenerator: (req) => digest(loginName.safeParse(req.body?.login).data ?? ""),
  }));
  app.use("/api/password", rateLimit({
    ...minute,
    limit: 5,
    keyGenerator: sessionKey,
  }));
  await app.listen(3000, "0.0.0.0");
}
start();
