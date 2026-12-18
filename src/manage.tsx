import React, { useState } from "react";
import { api, Form, Fields } from "./main";
import { titles, tasks, lessons, labNumber } from "./labs";
import { Award, Download, Printer } from "lucide-react";
async function spreadsheet(file: File) {
  if (!/\.(csv|xlsx)$/i.test(file.name) || file.size > 2 * 1024 * 1024)
    throw Error("Envie um arquivo CSV ou XLSX de até 2 MiB.");
  if (file.name.toLowerCase().endsWith(".csv")) {
    const papa = (await import("papaparse")).default;
    const parsed = papa.parse(await file.text(), {
      skipEmptyLines: "greedy",
      preview: 502,
    });
    if (parsed.errors.length) throw Error("Confira a formatação do CSV.");
    return parsed.data;
  }
  const { readSheet } = await import("read-excel-file/universal-single-thread");
  const { unzipSync } = await import("fflate");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let size = 0, entries = 0;
  try {
    // Confira o diretório do ZIP antes de expandir o conteúdo da planilha.
    unzipSync(bytes, {
      filter(entry) {
        size += entry.originalSize;
        if (++entries > 256 || size > 16 * 1024 * 1024) throw Error();
        return false;
      },
    });
    const rows = await readSheet(bytes, { trim: false });
    return rows.map((row) => row.slice(0, 4).map((v) => String(v ?? "")));
  } catch {
    throw Error("Planilha inválida ou muito grande. Tente salvar como CSV.");
  }
}
export function Admin({ d, g, choose, refresh }: any) {
  const admin = d.me.role === "Administrador",
    [msg, set] = useState(""),
    [errors, report] = useState("");
  async function act(action, data) {
    const r = await api(action, { gid: g?.id, ...data });
    await refresh();
    set("Alterações salvas.");
    if (action === "group") choose(r.id);
  }
  const available = d.users.filter(
    (a) => a.role === "Aluno" && !g?.members.some((m) => m.id === a.id),
  );
  return (
    <>
      {msg && <p className="call">{msg}</p>}
      <section>
        <h2>Nova turma</h2>
        <Form button="Criar turma" submit={(b) => act("group", b)}>
          <div className="fields">
            <label>
              Nome e semestre
              <input
                name="name"
                placeholder="Sistemas de Informação · 2027/1"
                required
              />
            </label>
            {admin && (
              <label>
                Responsável
                <select name="owner" defaultValue={d.me.id}>
                  {d.users
                    .filter((a) => a.active && a.role !== "Aluno")
                    .map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                </select>
              </label>
            )}
            <label>
              Copiar configurações
              <select name="source">
                <option value="">Usar padrão</option>
                {d.groups.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Form>
      </section>
      {g && (
        <section>
          <h2>{g.name}</h2>
          <p>Professor responsável · {g.teacher.name}</p>
          <div className="call">
            Código de inscrição · <b>{g.code}</b>
          </div>
          <div className="row">
            {["code", "archive"].map((a) => (
              <Form
                key={a}
                primary={false}
                button={
                  a === "code"
                    ? "Renovar código"
                    : g.archived
                      ? "Reabrir"
                      : "Arquivar"
                }
                submit={async () => {
                  if (confirm("Confirmar alteração na turma?"))
                    await act(a, {});
                }}
              />
            ))}
          </div>
          {!g.archived && (
            <>
              <Form
                primary={false}
                button={
                  d.ranks[g.id]
                    ? "Desativar ranking"
                    : "Ativar ranking por pseudônimo"
                }
                submit={() => act("ranking", { enabled: !d.ranks[g.id] })}
              />
              <details>
                <summary>Cadastrar aluno</summary>
                <Form
                  button="Cadastrar e matricular"
                  submit={(b) => act("enroll", b)}
                >
                  <div className="fields">
                    <Fields />
                  </div>
                </Form>
              </details>
              {available.length > 0 && (
                <details>
                  <summary>Matricular aluno existente</summary>
                  <Form button="Matricular" submit={(b) => act("enroll", b)}>
                    <select name="id">
                      {available.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} · {a.reg}
                        </option>
                      ))}
                    </select>
                  </Form>
                </details>
              )}
              <details>
                <summary>Importar CSV ou Excel</summary>
                <p>
                  Use as colunas nome, e-mail, matrícula e senha temporária,
                  nesta ordem, com cabeçalho. Use senhas individuais de 10 ou
                  mais caracteres e formate matrículas como texto. Envie até
                  500 alunos por arquivo de até 2 MiB.
                </p>
                <Form
                  button="Importar"
                  submit={async ({ file }) => {
                    const rows = await spreadsheet(file);
                    if (rows.length < 2 || rows.length > 501)
                      throw Error("Envie de 1 a 500 alunos.");
                    let issues = [];
                    for (const [i, [name, email, reg, password]] of rows
                      .slice(1)
                      .entries()) {
                      try {
                        await api("enroll", {
                          gid: g.id,
                          name,
                          email,
                          reg,
                          password,
                        });
                      } catch (e) {
                        issues.push("Linha " + (i + 2) + " · " + e.message);
                      }
                    }
                    report(
                      [
                        rows.length -
                          1 -
                          issues.length +
                          " cadastro(s) concluído(s)",
                        ...issues,
                      ].join("\n"),
                    );
                    await refresh();
                  }}
                >
                  <input type="file" name="file" required accept=".csv,.xlsx" />
                </Form>
                <div className="pre">{errors}</div>
              </details>
            </>
          )}
          <h3>Alunos · {g.members.length}</h3>
          {g.members.map((a) => (
            <p key={a.id}>
              {a.reg} · {a.name} · {a.email}
            </p>
          ))}
        </section>
      )}
      {admin && (
        <section>
          <h2>Contas do sistema</h2>
          <details>
            <summary>Nova conta</summary>
            <Form button="Cadastrar" submit={(b) => act("createUser", b)}>
              <div className="fields">
                <Fields />
                <label>
                  Perfil
                  <select name="role">
                    <option>Professor</option>
                    <option>Administrador</option>
                    <option>Aluno</option>
                  </select>
                </label>
              </div>
            </Form>
          </details>
          {d.users.map((a) => (
            <details key={a.id}>
              <summary>
                {a.name} · {a.role} {!a.active && "· suspenso"}
              </summary>
              <p>
                {a.email} · {a.reg}
              </p>
              {a.id !== d.me.id && (
                <>
                  <Form
                    button={a.active ? "Suspender acesso" : "Reativar"}
                    primary={false}
                    submit={() => act("user", { id: a.id, active: !a.active })}
                  />
                  <Form
                    button="Redefinir senha"
                    submit={(b) => act("user", { id: a.id, ...b })}
                  >
                    <input
                      type="password"
                      name="password"
                      placeholder="Nova senha"
                      minLength={10}
                      required
                    />
                  </Form>
                </>
              )}
            </details>
          ))}
        </section>
      )}
    </>
  );
}
const inputDate = (v: string) =>
  v
    ? new Date(+new Date(v) - new Date(v).getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16)
    : "";
export function Editor({ g, refresh }: any) {
  const [lab, select] = useState(0),
    [edit, change] = useState<any>(null),
    [msg, set] = useState("");
  const rule = edit || g.rules[lab];
  function patch(data) {
    set("");
    change({ ...rule, ...data });
  }
  return (
    <section>
      <label>
        Atividade · {g.name}
        <select
          value={lab}
          onChange={(e) => {
            select(+e.target.value);
            change(null);
            set("");
          }}
        >
          {lessons.map((l) => (
            <optgroup
              label={"Aula " + l.number + " · " + l.name}
              key={l.number}
            >
              {titles.slice(l.start, l.end).map((a, j) => (
                <option key={a} value={l.start + j}>
                  {labNumber(l.start + j)} · {a}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <p>
        As datas e a liberação valem para toda a turma. Outras alterações valem
        para novas tentativas.
      </p>
      <Form
        key={lab}
        button="Salvar configuração"
        submit={async () => {
          await api("rules", { gid: g.id, rule, lab });
          await refresh();
          set("Configuração salva.");
        }}
      >
        <div className="row">
          {Object.entries({
            open: "Liberada",
            show: "Mostrar gabarito na entrega",
            prior: "Exigir entrega anterior",
          }).map(([k, v]) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={rule[k]}
                onChange={(e) => patch({ [k]: e.target.checked })}
              />
              {v}
            </label>
          ))}
        </div>
        <div className="fields">
          {["from", "until"].map((k, i) => (
            <label key={k}>
              {i ? "Encerramento" : "Abertura"}
              <input
                type="datetime-local"
                value={inputDate(rule[k])}
                onChange={(e) =>
                  patch({
                    [k]: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : "",
                  })
                }
              />
            </label>
          ))}
          {Object.entries({
            limit: "Tentativas · 0 livre",
            minutes: "Minutos · 0 livre",
            weight: "Peso",
            target: "Parâmetro do desafio · 2 a 8",
          }).map(([k, v]) => (
            <label key={k}>
              {v}
              <input
                type="number"
                min={k === "target" ? 2 : 0}
                max={{ limit: 500, minutes: 600, weight: 100, target: 8 }[k]}
                required
                step={k === "weight" ? 0.1 : 1}
                value={rule[k]}
                onChange={(e) =>
                  patch({ [k]: e.target.value === "" ? "" : +e.target.value })
                }
              />
            </label>
          ))}
        </div>
        <div className="call">
          {Number.isInteger(rule.target) && rule.target >= 2 && rule.target <= 8
            ? tasks[lab](rule.target)
            : "Escolha um parâmetro inteiro de 2 a 8."}
        </div>
        <label>
          Instruções adicionais
          <textarea
            maxLength={3000}
            value={rule.guide}
            onChange={(e) => patch({ guide: e.target.value })}
          />
        </label>
        <label>
          Questão
          <input
            maxLength={500}
            value={rule.question}
            required
            onChange={(e) => patch({ question: e.target.value })}
          />
        </label>
        <p>Marque a alternativa correta.</p>
        {rule.options.map((a, k) => (
          <div className="row" key={k}>
            <input
              type="radio"
              aria-label={"Correta " + k}
              checked={rule.key === k}
              onChange={() => patch({ key: k })}
            />
            <input
              required
              maxLength={120}
              value={a}
              onChange={(e) =>
                patch({
                  options: rule.options.map((v, j) =>
                    j === k ? e.target.value : v,
                  ),
                })
              }
            />
          </div>
        ))}
        {msg && <p className="call">{msg}</p>}
      </Form>
    </section>
  );
}
async function download(rows, excel) {
  let blob;
  if (excel) {
    const { default: writeSheet } = await import("write-excel-file/universal-single-thread");
    blob = await writeSheet(rows, { sheet: "Resultados" }).toBlob();
  } else
    blob = new Blob(
      [
        "\uFEFF" +
          rows
            .map((row) =>
              row
                .map(
                  (v) =>
                    '"' +
                    String(v ?? "")
                      .replace(/^(?=[\s\p{Cc}\p{Cf}]*[=+@\-＝＋＠－]|[\t\r\n])/u, "'")
                      .replaceAll('"', '""') +
                    '"',
                )
                .join(";"),
            )
            .join("\r\n"),
      ],
      { type: "text/csv" },
    );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "RedesLAB." + (excel ? "xlsx" : "csv");
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const date = (v) => new Date(v).toLocaleString("pt-BR");
export function Records({ staff, d, g, runs, refresh }: any) {
  const [uid, filter] = useState(""),
    [lab, pick] = useState(""),
    [message, set] = useState("");
  const list = runs.filter(
      (r) => (!uid || r.uid === uid) && (!lab || r.lab === +lab),
    ),
    submitted = list.filter((r) => r.end);
  const students = staff ? g.members : [d.me];
  const visibleStudents = students.filter((a) => !uid || uid === a.id);
  const byId = new Map(students.map((a) => [a.id, a] as const));
  const who = (r): any => byId.get(r.uid);
  const columns = titles
    .map((name, k) => ({ name, k }))
    .filter(({ k }) => !lab || +lab === k);
  const totals = titles.map(() => ({ ended: 0, errors: 0 }));
  const bestByUser = new Map<string, Map<number, any>>();
  for (const r of submitted) {
    totals[r.lab].ended++;
    if (r.result?.auto < 10) totals[r.lab].errors++;
    const scores = bestByUser.get(r.uid) ?? new Map();
    if (!scores.has(r.lab) || scores.get(r.lab).score < r.score)
      scores.set(r.lab, r);
    bestByUser.set(r.uid, scores);
  }
  const status = (r) =>
    r.end
      ? "Entregue"
      : r.expired ||
          (r.policy.minutes &&
            Date.now() >= Date.parse(r.start) + r.policy.minutes * 60000)
        ? "Expirada"
        : "Em andamento";
  const rows = [
    [
      "Turma",
      "Aluno",
      "Matrícula",
      "Atividade",
      "Tentativa",
      "Início",
      "Status",
      "Entrega",
      "Nota",
      "Peso",
      "Conclusão",
      "Comentário",
    ],
    ...list.map((r) => [
      g.name,
      who(r)?.name,
      who(r)?.reg,
      titles[r.lab],
      r.seq,
      date(r.start),
      status(r),
      r.end ? date(r.end) : "",
      r.score,
      r.policy.weight,
      r.data.note,
      r.comment,
    ]),
  ];
  const completed = new Set(runs.filter((r) => r.end).map((r) => r.lab)),
    done = completed.size;
  const earned = lessons.filter(({ start, end }) =>
    titles.slice(start, end).every((_, j) => completed.has(j + start)),
  );
  return (
    <>
      <section>
        <h2>{g.name}</h2>
        <div className="row noprint">
          {staff && (
            <select
              aria-label="Filtrar aluno"
              value={uid}
              onChange={(e) => filter(e.target.value)}
            >
              <option value="">Todos os alunos</option>
              {students.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          )}
          <select
            aria-label="Filtrar atividade"
            value={lab}
            onChange={(e) => pick(e.target.value)}
          >
            <option value="">Todas as atividades</option>
            {titles.map((a, k) => (
              <option key={k} value={k}>
                {a}
              </option>
            ))}
          </select>
        </div>
        {staff ? (
          <p>
            {visibleStudents.length}{" "}
            {visibleStudents.length === 1 ? "aluno" : "alunos"} ·{" "}
            {submitted.length} entregas ·{" "}
            {submitted.filter((r) => r.result.auto < 10).length} com erros na
            autocorreção · atualização a cada 15 s
          </p>
        ) : (
          <>
            <h3>
              <Award /> {Math.round((done / titles.length) * 100)}% concluído ·{" "}
              {done * 100} XP · Nível {1 + Math.floor(done / 2)}
            </h3>
            <p>
              {earned.length
                ? earned
                    .map((l) => "Medalha de domínio · Aula " + l.number)
                    .join(" · ")
                : done
                  ? "Medalha de primeiro experimento"
                  : "Entregue a primeira atividade para ganhar uma medalha."}
            </p>
          </>
        )}
        {staff && (
          <div className="scroll">
            <details>
              <summary>Erros por laboratório</summary>
              {columns.map(({ name, k }) => (
                <p key={k}>
                  {name} · {totals[k].errors} com erros em {totals[k].ended}{" "}
                  entregas
                </p>
              ))}
            </details>
            <table>
              <thead>
                <tr>
                  <th>Aluno</th>
                  {columns.map(({ name, k }) => (
                    <th title={name} key={k}>
                      {labNumber(k)}
                    </th>
                  ))}
                  <th>Média</th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.map((a) => {
                  const best = columns.map(({ k }) =>
                    bestByUser.get(a.id)?.get(k),
                  );
                  const weights = best.reduce(
                    (s, r) => s + (r?.policy.weight || 0),
                    0,
                  );
                  return (
                    <tr key={a.id}>
                      <td>{a.name}</td>
                      {best.map((r, k) => (
                        <td key={k}>{r?.score ?? "—"}</td>
                      ))}
                      <td>
                        {weights
                          ? (
                              best.reduce(
                                (s, r) =>
                                  s + (r ? r.score * r.policy.weight : 0),
                                0,
                              ) / weights
                            ).toFixed(2)
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <small>
              Melhor nota por laboratório e média ponderada das atividades
              entregues no filtro atual.
            </small>
          </div>
        )}
        <div className="row noprint">
          <button onClick={() => download(rows, false)}>
            <Download />
            CSV
          </button>
          <button onClick={() => download(rows, true)}>Excel</button>
          <button onClick={() => print()}>
            <Printer />
            Imprimir / PDF
          </button>
        </div>
      </section>
      {!staff &&
        earned.map((l) => (
          <section key={l.number}>
            <h2>Certificado de conclusão · Aula {l.number}</h2>
            {d.me.name} concluiu os {l.end - l.start} laboratórios de {l.name}{" "}
            no RedesLAB.{" "}
            <p>
              {g.name} · Prof. {g.teacher.name}
            </p>
            <small>Registro de participação na plataforma.</small>
          </section>
        ))}
      {d.ranks[g.id] && (
        <section>
          <h2>Ranking da turma</h2>
          <small>
            Soma das melhores notas por atividade · até {titles.length * 10}{" "}
            pontos
          </small>
          {d.ranks[g.id].map((a, k) => (
            <p key={k}>
              {k + 1}. {a.alias} · {Number(a.total.toFixed(2))} pontos
            </p>
          ))}
        </section>
      )}
      <h2>Tentativas</h2>
      {!list.length && <p>Nenhuma tentativa registrada.</p>}
      {list.map((r) => (
        <section key={r.id}>
          <b>
            {who(r)?.name} · {titles[r.lab]}
          </b>
          <h3>
            {status(r)} {r.end && "· Nota " + r.score + " / 10"}
          </h3>
          <small>
            Tentativa {r.seq} · {date(r.start)} ·{" "}
            {Math.round(
              (+new Date(r.end || r.updated) - +new Date(r.start)) / 1000,
            )}{" "}
            s até o último registro
          </small>
          {r.result && (
            <p>
              Prática {r.result.practical ? "✓" : "✗"} · Questão{" "}
              {r.result.quiz ? "✓" : "✗"} · Gabarito —{" "}
              {r.policy.options[r.policy.key]}
            </p>
          )}
          {r.comment && <p className="call">{r.comment}</p>}
          <details>
            <summary>Respostas e parâmetros</summary>
            <p>{tasks[r.lab](r.policy.target)}</p>
            <p>
              {r.policy.question} ·{" "}
              {r.policy.options[r.data.choice] || "Sem resposta"}
            </p>
            <p>{r.data.note}</p>
            <code>{JSON.stringify(r.data)}</code>
          </details>
          {staff && r.end && (
            <details>
              <summary>Revisar nota e comentar</summary>
              <Form
                button="Salvar revisão"
                submit={async (b) => {
                  await api("review", {
                    ...b,
                    id: r.id,
                    gid: g.id,
                    score: +b.score,
                  });
                  await refresh();
                  set(r.id);
                }}
              >
                <label>
                  Nota
                  <input
                    type="number"
                    min={0}
                    max={10}
                    step=".01"
                    name="score"
                    required
                    defaultValue={r.score}
                  />
                </label>
                <label>
                  Comentário
                  <textarea
                    maxLength={3000}
                    name="comment"
                    defaultValue={r.comment}
                  />
                </label>
                {message === r.id && "Revisão salva."}
              </Form>
            </details>
          )}
        </section>
      ))}
    </>
  );
}
