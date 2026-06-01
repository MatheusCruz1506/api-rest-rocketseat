import { afterAll, beforeAll, expect, test } from "vitest";
import supertest from "supertest";
import { app } from "../src/app.js";
import { beforeEach } from "node:test";
import { execSync } from "node:child_process";

beforeAll(async () => {
  await app.ready();
});

afterAll(async () => {
  await app.close();
});

beforeEach(() => {
  execSync("npm run knex migrate:rollback --all");
  execSync("npm run knex migrate:latest");
});

test("Cria uma nova transação", async () => {
  const res = await supertest(app.server)
    .post("/transactions")
    .send({ title: "gasta e bom tbm", type: "debit", amount: 2000 })
    .expect(201);
});

test("Mostra a lista de todas as transações do usuário", async () => {
  const agent = supertest.agent(app.server);

  const newTransaction = await agent
    .post("/transactions")
    .send({ title: "gasta e bom tbm", type: "debit", amount: 2000 });

  const listTransactions = await agent.get("/transactions").expect(200);

  console.log(listTransactions.body);
});
