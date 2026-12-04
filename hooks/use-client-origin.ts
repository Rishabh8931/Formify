import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getSnapshot = () => window.location.origin;
const getServerSnapshot = () => "";

export function useClientOrigin() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
