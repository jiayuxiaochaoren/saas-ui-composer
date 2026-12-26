// Browser components can be imported in a server process. A DOM is required only at mount time.
const entities = { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" };
export const esc = value => String(value ?? "").replace(/[&<>"']/g, c=>entities[c]);
export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const decimals = new Intl.NumberFormat("zh-CN",{maximumFractionDigits:12});
export const number = value => value == null || value==="" || !Number.isFinite(Number(value)) ? "—" : decimals.format(Number(value));
let serial = 0;
export const uid = (prefix="id") => "ocu-" + prefix + "-" + (++serial);

function checkProps(props) {
  if (!props || typeof props !== "object" || Array.isArray(props)) throw TypeError("组件参数应为对象");
}
const mounts = new WeakMap();

// One dedicated host per instance. Replacing a component in the same host
// disposes its old listeners. A stale handle cannot erase a later component.
export function define(metadata, render) {
  if (!/^[a-z][a-z0-9-]*$/.test(metadata.id)) throw TypeError("组件标识不合法");
  function mount(host, initial={}) {
    checkProps(initial);
    if (host?.nodeType!==1 || !host.ownerDocument) throw TypeError("请提供用于挂载组件的元素");
    const document = host.ownerDocument;
    const view = document.defaultView;
    const element = document.createElement("div");
    element.className = "ocu ocu-" + metadata.id;
    const id = uid(metadata.id);
    const state = Object.create(null);
    const props = {...initial};
    let dispose, closed = false;
    function destroy() {
      if (closed) return;
      closed = true;
      try { dispose?.(); }
      finally {
        element.remove();
        if (mounts.get(host) === instance) mounts.delete(host);
      }
    }
    function update(patch={}) {
      if (closed) return;
      checkProps(patch);
      dispose?.();
      Object.assign(props,patch);
      const controller = new view.AbortController();
      const {signal} = controller;
      const released = [];
      function cleanup(callback) {
        if (signal.aborted) callback();
        else released.push(callback);
      }
      function on(target, event, handler, options) {
        if (signal.aborted) return;
        target.addEventListener(event,handler,options);
        cleanup(()=>target.removeEventListener(event,handler,options));
      }
      function emit(type,detail={}) {
        if (closed || signal.aborted || props.disabled) return;
        const handler=props.onEvent;
        element.dispatchEvent(new view.CustomEvent("orbit:"+type,{detail,bubbles:true,composed:true}));
        handler?.(type, detail);
      }
      dispose = () => {
        controller.abort();
        for (const release of released.splice(0).reverse()) release();
      };
      element.replaceChildren();
      element.toggleAttribute("inert",!!props.disabled);
      if (props.disabled) element.setAttribute("aria-disabled","true");
      else element.removeAttribute("aria-disabled");
      if (props.style && /^[a-z]+$/.test(props.style)) element.dataset.ocStyle=props.style;
      else delete element.dataset.ocStyle;
      try {
        const release=render(element, props, {id, state, update, emit, cleanup, signal, on});
        if (typeof release==="function") cleanup(release);
      } catch (error) {
        destroy();
        throw error;
      }
    }
    const instance = {element, update, destroy};
    mounts.get(host)?.destroy();
    mounts.set(host,instance);
    host.replaceChildren(element);
    update();
    return instance;
  }
  Object.defineProperty(mount,"meta",{value:Object.freeze(metadata),enumerable:true});
  return mount;
}
