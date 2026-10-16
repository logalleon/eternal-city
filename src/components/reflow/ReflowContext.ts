import { createContext } from "react";
import { ReflowLayout, StreamEntry } from "./reflow";

/** Block id → its current entry, for resolving carried-in blocks. */
export type ComponentIndex = Map<string, StreamEntry>;

/**
 * @generated
 * The derived pagination, consumed by every Page (screen and print twin
 * alike). `layout` is measured and so may trail the document by a beat;
 * `index` is rebuilt from live state every change, which is why Page resolves
 * ids through it instead of trusting objects captured at measure time.
 * `layout` is null until the first measure completes — Pages fall back to
 * their own components, which is also what covers (never reflowed) always do.
 */
export type ReflowContextValue = {
  layout: ReflowLayout | null;
  index: ComponentIndex;
};

export const ReflowContext = createContext<ReflowContextValue>({
  layout: null,
  index: new Map(),
});
