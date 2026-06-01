import { Knex } from "knex";

declare module "knex" {
  namespace Knex {
    interface Tables {
      transactions: {
        id: string;
        amount: number;
        title: string;
        session_id?: string;
        created_at: string;
        type: "credit" | "debit";
      };
    }
  }
}