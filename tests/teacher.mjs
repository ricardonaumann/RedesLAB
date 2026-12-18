import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import writeSheet from "write-excel-file/universal-single-thread";
import { readSheet } from "read-excel-file/universal-single-thread";
import { readFileSync } from "node:fs";
export async function teacherUI({
  id,
  pwd,
  teacher,
  gid,
  student,
  rules,
  begin,
}) {
  const browser = await chromium.launch({ channel: "msedge" });
  const errors = [];
  async function login(reg) {
    const page = await browser.newPage();
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://127.0.0.1:8098");
    await page.fill("[name=login]", reg);
    await page.fill("[name=password]", pwd);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.locator(".hero").waitFor();
    return page;
  }
  try {
    const page = await login(id + "p");
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    await click("Turmas e alunos");
    await page.getByText("Importar CSV ou Excel", { exact: true }).click();
    const input = page.locator("input[type=file]");
    await input.setInputFiles({
      name: "limite.csv", mimeType: "text/csv", buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
    });
    await click("Importar");
    await page.getByRole("alert").filter({ hasText: "até 2 MiB" }).waitFor();
    const header = ["nome", "email", "matricula", "senha"];
    const row = (tag) => [
      "Pessoa " + tag,
      id + tag + "@example.test",
      id + tag,
      pwd,
    ];
    const xl = writeSheet([header, row("xls")], { sheet: "Alunos" });
    for (const [tag, buffer] of [
      [
        "csv",
        Buffer.from([header, row("csv")].map((r) => r.join(";")).join("\r\n")),
      ],
      ["xls", Buffer.from(await xl.toArrayBuffer())],
    ]) {
      await input.setInputFiles({
        name: "turma." + (tag === "xls" ? "xlsx" : "csv"),
        mimeType:
          tag === "csv"
            ? "text/csv"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        buffer,
      });
      await click("Importar");
      await page
        .getByText(new RegExp("Pessoa " + tag + " ·"))
        .first()
        .waitFor();
    }
    const g = (await teacher("state")).groups.find((g) => g.id === gid);
    assert.equal(g.members.length, 4);
    await click("Configurar atividades");
    const panel = page.locator("main section").first();
    for (let lab = 0; lab < 82; lab++) {
      await panel.locator("select").first().selectOption(String(lab));
      const target = panel.getByLabel(/Parâmetro do desafio/);
      for (const value of ["", "2", "8"]) {
        await target.fill(value);
        assert.equal(
          await target.evaluate((el) => el.checkValidity()),
          value !== "",
        );
      }
    }
    console.log("Editor 82 atividades e importações CSV e XLSX OK");
    await click("Resultados");
    const user = g.members.find((a) => a.reg === id);
    await page.getByLabel("Filtrar aluno").selectOption(user.id);
    const lab = page.getByLabel("Filtrar atividade");
    const cells = page.locator("main table tbody tr").first().locator("td");
    await lab.selectOption("0");
    assert.equal(await cells.count(), 3);
    assert.equal(await cells.last().innerText(), "8.50");
    await lab.selectOption("4");
    assert.equal(await cells.last().innerText(), "10.00");
    await lab.selectOption("");
    assert.equal(await cells.last().innerText(), "9.25");
    for (const kind of ["CSV", "Excel"]) {
      const dl = page.waitForEvent("download");
      await click(kind);
      const path = await (await dl).path();
      if (kind === "Excel") {
        const sheet = await readSheet(readFileSync(path), "Resultados", { trim: false });
        assert.equal(sheet.length, 7);
        assert.equal(sheet[1][2], id);
        assert.ok(sheet.some((row) => row[11] === "  =revisado"));
      } else assert.ok(readFileSync(path, "utf8").includes("\"'  =revisado\""));
    }
    console.log("Filtro de resultados, médias, conteúdo do Excel e CSV OK");
    const when = Date.now() + 6500;
    await rules(3, { until: new Date(when).toISOString() });
    const draft = await begin(3);
    const learner = await login(id);
    await learner
      .getByRole("button", { name: "Arquitetura da Internet", exact: true })
      .click();
    await learner.locator(".bench").waitFor();
    await learner
      .getByText(/A atividade está fechada/)
      .waitFor({ timeout: 12000 });
    assert.equal(
      await learner.getByRole("button", { name: "Entregar atividade" }).count(),
      0,
    );
    await student("save", { gid, lab: 3, id: draft.id, data: { hop: 0 } }, 403);
    assert.deepEqual(errors, []);
    console.log("Encerramento agendado no navegador e no servidor OK");
  } finally {
    await browser.close();
  }
}
