import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
export async function resume({ url, student, gid, id, password, solutions }) {
  // Toda tentativa começa via API. O navegador só recebe o estado gravado no servidor.
  for (const [lab, answer] of solutions.entries()) {
    const run = await student("begin", { gid, lab });
    await student("save", {
      gid,
      lab,
      id: run.id,
      data: { ...answer, note: "Rascunho " + lab },
    });
  }
  const browser = await chromium.launch({ channel: "msedge" });
  const deliver = process.argv.includes("--deliver");
  let lab = 0;
  try {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 900 },
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on("pageerror", (err) => errors.push([lab, err.message]));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.status() !== 401)
        errors.push([lab, r.url(), r.status()]);
    });
    await page.goto(url);
    await page.fill("[name=login]", id);
    await page.fill("[name=password]", password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await page.locator(".hero").waitFor();
    const menus = page.locator("nav button[aria-expanded]");
    assert.equal(await menus.count(), 12);
    for (let j = 0; j < 12; j++) {
      const menu = menus.nth(j);
      if ((await menu.getAttribute("aria-expanded")) === "false")
        await menu.click();
      const labs = page.locator("nav .sub button");
      for (const item of await labs.all()) {
        const title = await item.innerText();
        await item.click();
        await page.locator(".bench").waitFor();
        assert.equal(
          await page.locator("textarea").inputValue(),
          "Rascunho " + lab,
        );
        assert.ok(
          await page
            .locator(".option")
            .nth(solutions[lab].choice)
            .evaluate((b) => b.classList.contains("active")),
        );
        const bench = page.locator(".bench");
        const inspect = async () => {
          const content = await bench.innerText();
          if (/\b(NaN|undefined|null)\b/.test(content))
            errors.push([
              lab + 1,
              title,
              content.match(/.{0,20}\b(NaN|undefined|null)\b.{0,20}/)?.[0],
            ]);
        };
        await inspect();
        await page.setViewportSize({ width: 360, height: 800 });
        const width = await page.evaluate(
          () => document.documentElement.scrollWidth,
        );
        if (width > 360) errors.push([lab + 1, title, "overflow", width]);
        await page.setViewportSize({ width: 1366, height: 900 });
        if (!deliver)
          for (const el of await bench.locator("input[type=range]").all()) {
            if (await el.isDisabled()) continue;
            for (const a of ["min", "max"]) {
              const limit = await el.getAttribute(a);
              if (limit === null) continue;
              await el.fill(limit);
              await inspect();
            }
          }
        await page.locator("textarea").fill("Reaberto " + lab);
        await page
          .locator(".save")
          .filter({ hasText: "Salvo" })
          .waitFor({ timeout: 3500 })
          .catch(async () => {
            const status = await page.locator(".save").innerText();
            if (!status.includes("Salvo"))
              errors.push([lab + 1, "save", status]);
          });
        if (deliver) {
          await page
            .getByRole("button", { name: "Entregar atividade", exact: true })
            .click();
          await page
            .locator("main section")
            .filter({ hasText: title })
            .filter({ hasText: "Entregue · Nota 10 / 10" })
            .first()
            .waitFor();
        }
        lab++;
      }
      await menu.click();
      console.log(
        "Aula",
        j + 1,
        deliver ? "· entregas pelo navegador" : "· retomada e limites",
        lab,
        JSON.stringify(errors),
      );
    }
    assert.equal(lab, 82);
    const runs = (await student("state")).runs;
    assert.equal(runs.length, 82);
    assert.ok(runs.every((r) => r.data.note === "Reaberto " + r.lab));
    if (deliver) {
      assert.ok(
        runs.every(
          (r) => r.end && r.score === 10 && r.result.quiz && r.result.practical,
        ),
      );
      assert.equal(
        await page.getByText(/Certificado de conclusão · Aula/).count(),
        12,
      );
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
