import { createContext, useContext } from "react";
import type { Profile } from "./types";

export const MeContext = createContext<Profile | null>(null);

/** The signed-in user's profile (only used inside the signed-in app). */
export function useMe(): Profile {
  const me = useContext(MeContext);
  if (!me) throw new Error("useMe outside the signed-in app");
  return me;
}
