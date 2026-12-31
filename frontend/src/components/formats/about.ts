import type { Schemas } from "@/api/client";
import { count } from "@/lib/format";

/** "1 page, 2 columns, photo" */
export const aboutFormat = ({ pages, columns, photo }: Schemas["Format"]) => `${count(pages, "page")}, ${count(columns, "column")}, ${photo ? "photo" : "no photo"}`;
