// The same sample data outside a browser, for the contract tests.
import { setupServer } from "msw/node";
import { routes, speed } from "./routes";

export async function startInNode() {
  speed.min = speed.max = 0;
  const server = setupServer(...routes);
  await server.listen();
  return () => { void server.close(); };
}
