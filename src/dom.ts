export type Child = Node | string | null | undefined;

export function el<K extends keyof HTMLElementTagNameMap>(
  name: K, className = '', ...children: readonly Child[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(name);
  node.className = className;
  for (const child of children) if (child !== null && child !== undefined) node.append(child);
  return node;
}

export function link(label: string, href: string, className = '', external = false): HTMLAnchorElement {
  const node = el('a', className, label);
  node.href = href;
  if (external) {
    node.target = '_blank';
    node.rel = 'noopener noreferrer';
  }
  return node;
}

export function button(label: string, className: string, action: () => void): HTMLButtonElement {
  const node = el('button', className, label);
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}
