import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { knex } from "../database.js";
import { z } from "zod";
import { checkSessionId } from "../middlewares/check-session-id-existis.js";

export async function transactionsRoutes(app: FastifyInstance) {
  
  app.addHook("preHandler", async (req, res) => {
    console.log(`${req.method} ${req.url}`);
  });

  app.get(
    "/",
    {
      preHandler: checkSessionId,
    },
    async () => {
      const table = await knex("transactions").select();
      return { table };
    },
  );

  // Mostra o amount total do usuário
  app.get(
    "/summary",
    {
      preHandler: checkSessionId,
    },
    async () => {
      const total = await knex("transactions")
        .sum("amount", { as: "total_amount" })
        .first();
      return { total };
    },
  );

  // busca um transaction por id
  app.get(
    "/:id",
    {
      preHandler: checkSessionId,
    },
    async (req) => {
      const idParamsSchema = z.object({
        id: z.uuid(),
      });

      const { id } = idParamsSchema.parse(req.params);

      const transaction = await knex("transactions").where("id", id).first();

      return { transaction };
    },
  );

  // Cria uma transaction e o session_id
  app.post("/", async (req, res) => {
    const transactionSchema = z.object({
      amount: z.number(),
      title: z.string(),
      type: z.enum(["credit", "debit"]),
    });

    const { amount, title, type } = transactionSchema.parse(req.body);

    let sessionId = req.cookies.sessionId;

    if (!sessionId) {
      sessionId = randomUUID();

      res.cookie("sessionId", sessionId, {
        path: "/",
        maxAge: 60 * 60 * 24 * 2, // 7 dias
      });
    }

    await knex("transactions").insert({
      id: randomUUID(),
      title,
      amount: type === "credit" ? amount : amount * -1,
      session_id: sessionId,
    });

    return res.status(201).send();
  });

  app.delete("/", async (req, res) => {
    await knex("transactions").where("amount", -2000).delete();
  
    return res.status(204).send();
  });
}
