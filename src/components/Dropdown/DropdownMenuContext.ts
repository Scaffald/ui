/**
 * What an open DropdownMenu tells its rows on web (Scaffald/SaaS#1546): which
 * role the list has, and which row the keyboard is on. Rows outside a
 * DropdownMenu, and every row on native, see `null` and behave as before.
 */

import { createContext, useContext } from 'react'

export type DropdownMenuRole = 'menu' | 'listbox'

export interface DropdownMenuContextValue {
  /** `menu` rows are menuitems; `listbox` rows are options. */
  role: DropdownMenuRole
  /** DOM id of the row the keyboard highlight is on, if any. */
  activeId: string | null
  /** A row under the pointer takes the highlight, so one row is lit, not two. */
  setActiveId: (id: string) => void
}

export const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null)

export function useDropdownMenuContext() {
  return useContext(DropdownMenuContext)
}
