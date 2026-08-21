import cloudinaryService from "@/service/cloudinaryService";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";

export const uploads = new Hono().post(
  //3 inputs to hono: endpoint,schema,function;
  "/signature",
  zValidator(
    "json",
    z.object({
      timeStamp: z.string(),
      upload_preset: z.string(),
      source: z.string(),
    })
  ),
  async (c) => {
    const params = c.req.valid("json");
    if (!params.upload_preset || !params.source) {
      return c.json(
        {
          message: "no File Recived",
        },
        400
      );
    }
    const signature = await cloudinaryService.uploadRequst(params);
    return c.json({ signature });
  }
);
