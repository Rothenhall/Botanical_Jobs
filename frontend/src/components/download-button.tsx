"use client";

import { useMutation } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { download } from "@/api/client";
import { Button } from "./button/button";
import { useToast } from "./toast/toast";

/** Saves a file to the person's computer, and says so if it can't */
export function DownloadButton({ address, name, children }: { address: string; name: string; children: ReactNode }) {
  const toast = useToast();
  const saving = useMutation({ mutationFn: () => download(address, name), onError: (error) => toast.show(error.message, { tone: "error" }) });
  return <Button icon="download" busy={saving.isPending} onClick={() => saving.mutate()}>{children}</Button>;
}
