// Only the subscription console runs on Pages. Publish an explicit list of stills,
// never the rest of the repository, the offline workspaces or any source media.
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

function publish(root, output) {
  const files = new Set(Object.values(gallery));
  fs.mkdirSync(path.join(output, "previews"), { recursive: true });
  // Refuse stale output so an accidental copy cannot ride along on the next push.
  for (const entry of fs.readdirSync(output)) {
    if (!["index.html", "previews", "LICENSE", ".git", ".nojekyll"].includes(entry))
      throw Error("Unexpected Pages file: " + entry);
  }
  for (const name of fs.readdirSync(path.join(output, "previews"))) {
    if (!files.has("previews/" + name)) throw Error("Unexpected preview: " + name);
  }
  for (const file of files) {
    const png = fs.readFileSync(path.join(root, file));
    if (png.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a")
      throw Error("Invalid PNG: " + file);
    fs.writeFileSync(path.join(output, file), png);
  }
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(output, "LICENSE"));
  fs.writeFileSync(path.join(output, ".nojekyll"), "");
  console.log("Published screenshots:", files.size);
}
module.exports = { gallery, publish };
