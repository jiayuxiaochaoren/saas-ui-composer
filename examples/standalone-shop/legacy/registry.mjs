// No Orbit shell, data store, global event bus or CSS loader.
export function createLibrary(packs) {
  const components = Object.create(null), catalog = [], names = new Set();
  for (const [group, pack] of Object.entries(packs)) {
    for (const [exportName, component] of Object.entries(pack)) {
      const {id, name, description, props, references} = component.meta;
      if (!id || !name || !props || !description || !Array.isArray(references) || components[id] || names.has(exportName))
        throw Error("Invalid component registration: " + exportName);
      components[id] = component;
      names.add(exportName);
      catalog.push(Object.freeze({id, name, group, exportName, description, props, references}));
    }
  }
  function mount(id, host, props) {
    if (!components[id]) throw RangeError("未知组件 " + id);
    return components[id](host, props);
  }
  return Object.freeze({mount, components:Object.freeze(components), catalog:Object.freeze(catalog)});
}
