// Publish the interactive workspaces and an explicit list of preview images.
// Dispatch needs both a page to open and thumbnails for Orbit's catalog.
const fs = require("node:fs");
const path = require("node:path");
const entries = {
  dispatch: {
    overview: "dispatch-overview",
    dispatch: "dispatch-dispatch",
    tracking: "dispatch-tracking",
    orders: "dispatch-orders",
    exceptions: "dispatch-exceptions",
    depots: "dispatch-depots",
    routes: "dispatch-routes",
    "route-map": "dispatch-route-map",
    reports: "dispatch-reports",
  },
  medical: {
    overview: "medical-overview",
    appointments: "medical-appointments",
    schedule: "medical-schedule",
    queue: "medical-queue",
  },
  home: { overview: "home-overview", devices: "home-devices", rules: "home-rules", energy: "home-energy", log: "home-log" },
  production: {
    overview: "production-overview",
    monitor: "production",
    devices: "devices",
    alerts: "alerts",
    log: "operation-log",
  },
  commerce: {
    overview: "commerce-overview",
    products: "products",
    orders: "orders",
    fulfillment: "fulfillment",
  },
  hiring: {
    overview: "hiring-overview",
    candidates: "hiring-candidates",
    jobs: "hiring-jobs",
    schedule: "interviews",
    access: "roles",
  },
  studio: {
    overview: "aics-overview",
    projects: "aics-projects",
    timeline: "aics-timeline",
    music: "aics-music",
    tasks: "aics-tasks",
  },
};
const gallery = {};
for (const [key, views] of Object.entries(entries)) {
  for (const [id, filename] of Object.entries(views))
    gallery[key + "#" + id] = `previews/${filename}.png`;
  gallery[key] = gallery[key + "#overview"];
}

// Keep each example's relative imports intact. Briefs, audit manifests and
// development files are deliberately excluded from the public site.
const common = [
  "index.html", "ui/LICENSE", "ui/index.mjs", "ui/original/business.mjs",
  "ui/original/cards.mjs", "ui/original/featured.mjs", "ui/original/fields.mjs",
  "ui/original/runtime.mjs", "ui/original/shared.mjs",
];
const examples = {
  sono: [
    ...common, "app.mjs", "chart-hint.js", "commerce.css", "layout.css",
    "ledger.mjs", "products.mjs", "shell.css", "shell.js", "widgets.mjs",
  ],
  xg: [
    ...common, "PHOSPHOR-LICENSE.txt", "analysis.css", "baseline.css", "clients.css",
    "crm-accounts.js", "crm-core.js", "crm-dashboard.js", "crm-data.js", "crm-pipeline.js",
    "crm-reports.js", "crm-shell.js", "crm-tasks.js", "foundation.js", "kit.mjs",
    "sales.css", "start.mjs", "studio.css",
  ],
};

// Refuse stale output, including unexpected files and symlinks inside modules.
function inspect(output, files, prefix = "") {
  const dir = path.join(output, prefix);
  if (!fs.existsSync(dir)) return;
  if (!fs.lstatSync(dir).isDirectory()) throw Error("Invalid Pages directory: " + dir);
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (name === ".git") continue;
    if (entry.isDirectory() && files.some((f) => f.startsWith(name + "/")))
      inspect(output, files, name + "/");
    else if (!entry.isFile() || !files.includes(name))
      throw Error("Unexpected Pages file: " + name);
  }
}

function publish(root, output, check = false) {
  const screenshots = new Set(Object.values(gallery));
  const files = new Map([[".nojekyll", Buffer.alloc(0)], ["LICENSE", fs.readFileSync(path.join(root, "LICENSE"))]]);
  for (const file of screenshots) {
    const png = fs.readFileSync(path.join(root, file));
    if (png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a")
      throw Error("Invalid PNG: " + file);
    files.set(file, png);
  }
  for (const [name, assets] of Object.entries(examples)) {
    for (const file of assets) {
      const source = path.join(root, "examples", name, file);
      if (!fs.lstatSync(source).isFile()) throw Error("Invalid example asset: " + source);
      files.set(name + "/" + file, fs.readFileSync(source));
    }
  }
  // The offline bundle sits next to orbit.html. On Pages Orbit is the directory index.
  const dispatch = fs.readFileSync(path.join(root, "saas-ui-composer/assets/dispatch.html"), "utf8");
  const online = dispatch.replace('href="orbit.html?tool=templates"', 'href="index.html?tool=templates"');
  if (online === dispatch || online.includes("orbit.html"))
    throw Error("Check the link back to Orbit in dispatch.html");
  files.set("dispatch.html", Buffer.from(online));
  inspect(output, ["index.html", ...files.keys()]);
  for (const [name, bytes] of files) {
    const target = path.join(output, name);
    if (check) {
      if (!fs.readFileSync(target).equals(bytes)) throw Error("Stale Pages file: " + name);
    } else {
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, bytes);
    }
  }
  console.log(check ? "Verified" : "Built", screenshots.size, "screenshots and standalone examples:", Object.keys(examples).join(", "));
}
module.exports = { gallery, publish };
