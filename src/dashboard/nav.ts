import { createContext, useContext } from "react";

export interface DashNav {
  /** Opens a section. `added` names a list whose last item was just added and should open. */
  go: (id: string, added?: string) => void;
  added: string;
}
export const NavContext = createContext<DashNav>({ go: () => {}, added: "" });
export const useDash = () => useContext(NavContext);
