/**
 * NaviLag — DOM markers for the MapLibre map
 *
 * Markers are plain HTML elements (not WebGL symbols) so they can use
 * CSS transitions, survive basemap switches, and stay crisp. Labels are
 * hidden until you zoom in — the map stays clean at campus scale.
 */

export type PinState = "idle" | "active" | "visited";

export function createPinElement(opts: {
  color: string;
  label: string;
  onClick: () => void;
}): HTMLElement {
  // MapLibre owns the outer element's `transform` (it positions the
  // marker with it), so all our animation lives on the inner button.
  const wrap = document.createElement("div");
  wrap.className = "navilag-pin-wrap";

  const el = document.createElement("button");
  el.type = "button";
  el.className = "navilag-pin";
  el.setAttribute("aria-label", opts.label);
  el.style.setProperty("--pin", opts.color);
  el.innerHTML = `
    <span class="navilag-pin__pulse"></span>
    <span class="navilag-pin__head"><span class="navilag-pin__core"></span></span>
    <span class="navilag-pin__stem"></span>
    <span class="navilag-pin__label"></span>
  `;
  // textContent, not innerHTML — names are data, never markup.
  const label = el.querySelector(".navilag-pin__label");
  if (label) label.textContent = opts.label;

  el.addEventListener("click", (e) => {
    e.stopPropagation();
    opts.onClick();
  });
  wrap.appendChild(el);
  return wrap;
}

export function setPinState(wrap: HTMLElement, state: { active: boolean; visited: boolean }) {
  const el = wrap.firstElementChild as HTMLElement | null;
  if (!el) return;
  el.classList.toggle("is-active", state.active);
  el.classList.toggle("is-visited", state.visited);
  // Lift the active pin above its neighbours.
  wrap.style.zIndex = state.active ? "5" : "";
}

export function createUserElement(): HTMLElement {
  const el = document.createElement("div");
  el.className = "navilag-me";
  el.innerHTML = `
    <span class="navilag-me__cone"></span>
    <span class="navilag-me__pulse"></span>
    <span class="navilag-me__dot"></span>
  `;
  return el;
}
