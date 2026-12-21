// Tiny DOM helper: h('div.class#id', {attrs}, children)
export function h<K extends keyof HTMLElementTagNameMap>(tag: string, attrs: Record<string, any> = {}, ...children: (Node | string | null | undefined | false)[]): HTMLElementTagNameMap[K] {
  const [name, ...rest] = tag.split(/(?=[.#])/);
  const el = document.createElement(name || 'div') as HTMLElementTagNameMap[K];
  for (const r of rest) {
    if (r.startsWith('.')) el.classList.add(r.slice(1));
    else if (r.startsWith('#')) el.id = r.slice(1);
  }
  for (const [k, v] of Object.entries(attrs)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'style' && typeof v === 'object') {
      // Object.assign cannot set custom properties (--x), so those go through setProperty.
      for (const [sk, sv] of Object.entries(v)) {
        if (sk.startsWith('--')) (el as HTMLElement).style.setProperty(sk, String(sv));
        else ((el as HTMLElement).style as any)[sk] = sv;
      }
    }
    else if (k === 'html') (el as HTMLElement).innerHTML = v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of children) if (c !== null && c !== undefined && c !== false) el.append(c);
  return el;
}

export function clear(el: Element) { while (el.firstChild) el.removeChild(el.firstChild); }
