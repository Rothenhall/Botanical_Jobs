"use client";

import type { Schemas } from "@/api/client";
import { useSaveProfile } from "@/api/use-save-profile";
import { homeOf, yearly } from "@/lib/home";
import { places, roles } from "./content";
import type { StepProps } from "./choices";
import { Picks, Slide } from "./picks";
import { StepFrame } from "./step-frame";
import styles from "./steps.module.css";

const flip = (all: string[], one: string) => (all.includes(one) ? all.filter((it) => it !== one) : [...all, one]);

/** Which jobs are worth applying for */
export function WishesStep({ profile, facts, choices, choose, onNext, ...step }: StepProps & { profile: Schemas["ProfileResponse"]; facts: Schemas["Fact"][] }) {
  const home = homeOf(profile.profile.timeZone), saved = profile.profile.preferences;
  // The first time, the role on the résumé is already picked
  const title = facts.find((fact) => fact.label === "Current title")?.value, known = title && (roles.find((role) => role.value.toLowerCase() === title.toLowerCase())?.value ?? title);
  const wantedRoles = choices.roles ?? (saved.targetRoles.length || !known ? saved.targetRoles : [known]), wantedPlaces = choices.places ?? saved.locations;
  const pay = choices.pay === undefined ? saved.minimumPay : choices.pay, amount = pay && pay.currency === home.currency && pay.period === "year" ? pay.amount : 0;
  const save = useSaveProfile({ onSaved: () => { choose({ roles: undefined, places: undefined, pay: undefined }); onNext(); } });
  const change = (part: Parameters<typeof choose>[0]) => { save.reset(); choose(part); };
  return (
    <StepFrame {...step} title="What are you looking for?" note={save.error?.message} next={{ words: "Continue", busy: save.isPending, onPress: () => save.mutate({ preferences: { targetRoles: wantedRoles, locations: wantedPlaces, minimumPay: pay ?? null } }) }}>
      <div className={styles.gaps}>
        <Picks legend="Roles" options={roles} chosen={wantedRoles} other="Another role" onToggle={(role) => change({ roles: flip(wantedRoles, role) })} />
        <Picks legend="Places" options={places(home)} chosen={wantedPlaces} other="Another place" onToggle={(place) => change({ places: flip(wantedPlaces, place) })} />
        <Slide legend="Skip anything that pays less than" label="Minimum pay" min={0} max={home.most} step={home.step} value={amount} words={amount ? yearly(amount, home.currency) : "No minimum"} onChange={(to) => change({ pay: to ? { amount: to, currency: home.currency, period: "year" } : null })} />
      </div>
    </StepFrame>
  );
}
