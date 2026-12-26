import { createLibrary } from "./registry.mjs";
import * as data from "./data.mjs";
import * as controls from "./controls.mjs";
import * as workflows from "./workflows.mjs";
import * as cards from "./cards.mjs";

export * from "./data.mjs";
export * from "./controls.mjs";
export * from "./workflows.mjs";
export * from "./cards.mjs";
export const { mount, components, catalog } = createLibrary({data, controls, workflows, cards});
