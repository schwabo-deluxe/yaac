/** Define a custom element only once. HA loads the panel module again in an open page when the
 * integration reloads with a new build (a new ``yaac-panel.js?v=<hash>`` URL is a new module), and
 * a second ``customElements.define`` of the same name throws ("already defined") and stops the
 * bundle. The page keeps the elements it has until it is reloaded. Returns whether it defined. */
export function defineOnce(name: string, cls: CustomElementConstructor, registry = customElements): boolean {
  if (registry.get(name)) return false;
  registry.define(name, cls);
  return true;
}
