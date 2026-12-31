import { AppShell } from "@/features/shell/app-shell";

export default function Layout({ children }: LayoutProps<"/">) {
  return <AppShell>{children}</AppShell>;
}
