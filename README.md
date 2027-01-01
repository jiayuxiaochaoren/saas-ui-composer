# SaaS UI Composer

English · [简体中文](README.zh-CN.md) · **v1.10.12** · [Install](#install) · [Download](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest) · [Component catalog](https://jiayuxiaochaoren.github.io/saas-ui-composer/#catalog) · [MIT](LICENSE)

A Codex skill for designing, building, and reviewing SaaS dashboards and internal tools. Describe who uses the page, what they need to decide, and what they can change. Codex can reuse your design system, build a custom view, and check the workflow against actual records.

**Try the same ranking component in two different products.** Both demos use sample data and a Chinese interface.

| [SONO · Store analytics](https://jiayuxiaochaoren.github.io/saas-ui-composer/sono/?edition=library) | [XG CRM · Sales dashboard](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library) |
| --- | --- |
| [![SONO dashboard with a sales trend and a row of best-selling products](previews/sono-library.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/sono/?edition=library) | [![XG CRM dashboard with a sales target, follow-ups and pipeline stages](previews/xg-library.png)](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library) |
| Select a product under **热销商品** to see its orders. [Source](examples/sono/app.mjs) | In [Sales analysis](https://jiayuxiaochaoren.github.io/saas-ui-composer/xg/?edition=library#reports), choose a customer under **本月签约客户** to see their contracts. [Source](examples/xg/crm-reports.js) |

Open **组件清单** (component list) on a ranking page to find `ui-ranking`. Switch between **原版** (original) and **组件版** (component version) to compare the same records.

## Install

Paste this into Codex.

> Install saas-ui-composer from the latest stable release of https://github.com/jiayuxiaochaoren/saas-ui-composer. Verify the ZIP size and SHA-256 against saas-ui-composer.json from that release. Keep any existing installation intact. Report the installed version and path.

For a manual install, check the size and SHA-256 of [the release ZIP](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.zip) against its [manifest](https://github.com/jiayuxiaochaoren/saas-ui-composer/releases/latest/download/saas-ui-composer.json). Extract the ZIP and place the entire `saas-ui-composer/` folder under `~/.codex/skills/` or your project's `.agents/skills/`. Check that `SKILL.md` sits directly inside it, then start a new Codex session.

**Optional commercial templates.** The Codex Skill is free under MIT. PACE Pro and Side A Pro are separately licensed frontend templates. Each includes 24 bilingual pages in the edition you choose. Explore the [ecommerce order queue](https://saasuicomposer.com/showcase/pace-orders.html) or the [royalty statement review](https://saasuicomposer.com/showcase/side-a-royalties.html).

## Try it in your project

**Redesign an existing page**

> Use $saas-ui-composer to improve our refund queue. Agents compare each request with its receipt. Only supervisors can approve. Preserve the existing filters, API calls, and permissions. Check that returning from a request restores the selected row and keyboard focus.

**Build a custom view**

> Use $saas-ui-composer to design a read-only maintenance schedule. Put each machine on a shared timeline so operators can spot overlapping jobs. Show the selected job beside the timeline on desktop and give it a detail view with a way back on mobile. Reuse our date picker.

## Use the CLI

Design and component commands use Node.js. The examples use a personal installation. For a project install, set `S` to your project’s skill directory.

### Compile a page

Save this as `brief.json`. Setting `rows` to `host` lets your app arrange the regions. Omit `vision` to use the suggested layout.

```json
{
  "goal": "Review refund requests by status and owner.",
  "access": "read",
  "scopes": {
    "Refunds": {
      "id": "refunds",
      "primary": true,
      "needs": ["table"],
      "fields": { "record": "Request ID", "stage": "Status", "owner": "Owner" }
    }
  },
  "vision": { "rows": "host" }
}
```

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
node "$S/scripts/design.js" brief.json --guide
node "$S/scripts/design.js" brief.json --out ./orbit
```

`--guide` checks the brief without writing files. Use a fresh directory for `--out`. It exports CSS, browser scripts, matched controls when available, and `decision.json`. Your app supplies the markup, routing, data, and server-side permission checks.

[Design options](saas-ui-composer/references/design.md) · [Multi-page apps](saas-ui-composer/references/product.md) · [Custom views](saas-ui-composer/references/independent.md) · [Browser checks](saas-ui-composer/references/page-review.md)

### Export individual components

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
node "$S/scripts/library.js" inspect ui-table
node "$S/scripts/library.js" add ui-filters ui-table list-pagination --out ./src/orbit-ui
```

Import `mount` from the generated `index.mjs` in your browser app. Pass authorized rows and stable record IDs. Your app handles submissions and confirms the result. See the [table example](saas-ui-composer/components/control-props.md) and [component guide](saas-ui-composer/components/README.md).

For offline demos, open `assets/orbit.html` inside the installed skill. The demos and detailed reference guides are in Chinese.

### Check a working page

For a local write workflow, ask Codex to follow one record through confirmation, submission, the visible receipt, and a reload. The [browser review guide](saas-ui-composer/references/page-review.md) explains how to capture the first draft and repeat the same checks after a fix. This step uses Playwright, Chromium, and a trusted local script that describes the actions and expected results. Keep the original run. A missing observation stays open for review. Review folders may include copies of local app files and test data. Keep them private.

## Update

Version management uses Python 3.9+. Run these commands from your project to see which version is active and preview the latest release.

```sh
S="${CODEX_HOME:-$HOME/.codex}/skills/saas-ui-composer"
python3 -B "$S/scripts/versions.py" status
python3 -B "$S/scripts/versions.py" update
```

To approve an upgrade, append `--confirm vX.Y.Z` to the `update` command, replacing `vX.Y.Z` with the exact tag you reviewed. The manager backs up the current installation first. Set `SAAS_UI_COMPOSER_OFFLINE=1` to disable release checks. See [project pins, migration, and rollback](saas-ui-composer/references/versions.md).

## License and credits

Original code, documentation, and illustrations are available under the [MIT License](LICENSE). Icon licenses for [Phosphor](demo/PHOSPHOR-LICENSE.txt) and [Lucide](demo/LUCIDE-LICENSE.txt) apply separately.

Design references include [Dashboard Design Skill](https://github.com/abdiraimov-otabek/dashboard-design-skill), [Square UI](https://github.com/zerostaticthemes/square-ui), and [DawnUI](https://github.com/csuyincs-creator/dawnui/blob/adbee9041d7f74d7f44da250656eef1cdcaa86be/LICENSE.md). Each retains its own license.
