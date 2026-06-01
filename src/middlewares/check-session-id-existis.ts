import type { FastifyReply, FastifyRequest } from "fastify";

export async function checkSessionId(req: FastifyRequest, res: FastifyReply) {
  const sessionId = req.cookies.sessionId

  if (!sessionId) {
    res.status(401).send({
      error: "Não autorizado",
    })
  }
}  