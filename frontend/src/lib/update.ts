import { useEffect } from "react";
import { useLocation } from "react-router-dom";

let ready = false; // a newer version has replaced the saved copy that this page started from
let touched = false;

/** A phone that opened SafeTrail before starts from its saved copy. That is right on a trail with no signal, but the copy
 *  can be an old version, and the newer one that arrives in the background was only used the next time the app opened.
 *  So start again with it while nobody has touched the screen. After a touch, a reload would silence the alert sound or
 *  empty a half-filled form, so it waits for the next change of page (useNewVersion). */
export function watchForNewVersion() {
  const sw = navigator.serviceWorker;
  if (!sw?.controller) return; // a first visit already runs the newest version
  for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => (touched = true), { once: true, capture: true });
  sw.addEventListener("controllerchange", () => {
    ready = true;
    if (!touched) location.reload();
  });
}

/** The other half, inside the router. It leaves the trip screen alone: a tap has just turned its alert sound on. */
export function useNewVersion() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (ready && pathname !== "/t") location.reload();
  }, [pathname]);
}
