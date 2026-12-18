import { PrismaClient } from "@prisma/client";
import { hash } from "argon2";
import { z } from "zod";
import { databasePassword } from "./database";

// Só este serviço efêmero recebe a conexão administrativa.
const db = new PrismaClient();
async function setup() {
  const password = databasePassword(true);
  await db.$transaction(async (tx) => {
    // O parâmetro existe apenas nesta transação e não integra o texto do SQL.
    await tx.$queryRaw`SELECT set_config('redeslab.db_password', ${password}, true)`;
    await tx.$executeRaw`
      DO $setup$
      BEGIN
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'redeslab_api') THEN
          CREATE ROLE redeslab_api;
        END IF;
        EXECUTE format(
          'ALTER ROLE redeslab_api LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS PASSWORD %L',
          current_setting('redeslab.db_password')
        );
      END
      $setup$`;
    await tx.$executeRaw`GRANT USAGE ON SCHEMA public TO redeslab_api`;
    await tx.$executeRaw`GRANT SELECT, INSERT, UPDATE ON "User", "Group", "Run" TO redeslab_api`;
    await tx.$executeRaw`GRANT SELECT, INSERT, DELETE ON "Session", "_members" TO redeslab_api`;
  });
  if (!(await db.user.count())) {
    const secret = z.string().min(10).max(128).parse(process.env.ADMIN_PASSWORD);
    await db.user.create({
      data: {
        name: "Hélio Ricardo Naumann",
        reg: "admin",
        email: "admin@redeslab.local",
        hash: await hash(secret),
        role: "Administrador",
      },
    });
  }
}
setup().catch(() => {
  console.error("Falha ao preparar o banco. Confira os serviços, permissões e configuração inicial.");
  process.exitCode = 1;
}).finally(() => db.$disconnect());
