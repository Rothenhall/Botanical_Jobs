import type { components, operations } from "@/api/generated/types";
import type { OperationId } from "@/api/generated/operations";

export type Schemas = components["schemas"];

type Json<R> = R extends { content: { "application/json": infer T } } ? T : never;
type Responses<K extends OperationId> = operations[K]["responses"];

/** What a call answers when it works. Calls that answer with a file, or with nothing, return a Response. */
export type Success<K extends OperationId> = {
  [Code in keyof Responses<K>]: Code extends 200 | 201 | 202 ? Json<Responses<K>[Code]> : never;
}[keyof Responses<K>];

/** The JSON a call sends. */
export type Body<K extends OperationId> = operations[K] extends { requestBody: { content: { "application/json": infer T } } } ? T : undefined;

export type Context<K extends OperationId> = {
  params: Record<string, string>;
  query: URLSearchParams;
  request: Request;
  body: () => Promise<Body<K>>;
};

/** One entry per call in the contract. A missing or misspelt one does not compile. */
export type Handlers = { [K in OperationId]: (context: Context<K>) => Success<K> | Response | Promise<Success<K> | Response> };
