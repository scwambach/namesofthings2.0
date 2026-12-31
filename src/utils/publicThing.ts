import type { ThingProps } from "./types";

// The stored user JSON includes the submitter's email. Anything passed to a
// client component ends up in the page source, so keep only what gets shown.
const publicUser = (user?: string | null) => {
  if (!user) return undefined;
  try {
    const parsed = JSON.parse(user);
    if (!parsed) return undefined;
    return JSON.stringify({
      name: parsed.name ?? null,
      image: parsed.image ?? null,
    });
  } catch {
    return undefined;
  }
};

export const toPublicThing = (thing: ThingProps): ThingProps => ({
  ...thing,
  user: publicUser(thing.user),
});
