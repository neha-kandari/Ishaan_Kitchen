import type { Handler, HandlerResponse } from "@netlify/functions";
import serverless from "serverless-http";
import { createApp } from "../../src/app.js";
import { ensureDbConnected } from "../../src/db/connectServerless.js";

const FUNCTION_BASE_PATH = "/.netlify/functions/server";

const app = createApp();
const serverlessHandler = serverless(app, { basePath: FUNCTION_BASE_PATH });

export const handler: Handler = async (event, context) => {
  await ensureDbConnected();
  const response = await serverlessHandler(event, context);
  if (!response) {
    throw new Error("serverless-http returned no response");
  }
  return response as HandlerResponse;
};
