"use client";

import { useQuery } from "@tanstack/react-query";
import * as m from "motion/react-m";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useId } from "react";
import { queries } from "@/api/queries";
import { Icon, type IconName } from "@/components/icon/icon";
import { Ring } from "@/components/ring/ring";
import { count } from "@/lib/format";
import { routes } from "@/lib/routes";
import { timing } from "@/styles/motion";
import styles from "./navigation.module.css";

const screens: { href: string; name: string; short: string; icon: IconName }[] = [
  { href: routes.live, name: "Live Activity", short: "Live", icon: "activity" },
  { href: routes.attention, name: "Needs Attention", short: "Attention", icon: "attention" },
  { href: routes.pipeline, name: "Pipeline", short: "Pipeline", icon: "pipeline" },
  { href: routes.profile, name: "Profile & Sources", short: "Profile", icon: "profile" },
];

/** The four screens: down the side, or along the bottom of a phone. */
export function Navigation() {
  const working = useQuery({ ...queries.agent(), select: (agent) => agent.status === "running" });
  return (
    <nav className={styles.nav} aria-label="Screens">
      <span className={styles.agent}><Ring turning={working.data} /></span>
      <Suspense fallback={<Links pathname={null} />}><CurrentLinks /></Suspense>
    </nav>
  );
}

const CurrentLinks = () => <Links pathname={usePathname()} />;

function Links({ pathname }: { pathname: string | null }) {
  const open = useQuery({ ...queries.overview(), select: (overview) => overview.openDecisions }).data ?? 0, id = useId();
  return screens.map(({ href, name, short, icon }) => {
    const current = href === "/" ? pathname === "/" : pathname?.startsWith(href), waiting = href === routes.attention ? open : 0;
    return (
      <Link key={href} href={href} aria-current={current ? "page" : undefined}>
        {current && <m.i layoutId={id} className={styles.highlight} transition={timing.pill} />}
        <Icon name={icon} /><span aria-hidden="true">{short}</span><span className="visually-hidden">{name}{waiting > 0 && `, ${count(waiting, "open item")}`}</span>
        {waiting > 0 && <b className={styles.badge} aria-hidden="true">{waiting > 99 ? "99+" : waiting}</b>}
      </Link>
    );
  });
}
