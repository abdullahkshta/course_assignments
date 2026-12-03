import { z } from "zod";
import { fieldSchema } from "../../common/index.js";

export const IdSchema = (lang) =>
  z.object({
    query: z.strictObject({
      id: fieldSchema(lang).id,
    }),
  });
