# Tetra

The shared framework behind Arik Savage's PHP and Angular apps: login and
sessions, users, roles and permissions, configuration, migrations, a MySQL
query builder, and the Angular layout, form fields, services and guards that
sit on top. An app includes Tetra as a git submodule and adds its own
resources beside it.

## Versions

| Version | Used by | Shape |
| --- | --- | --- |
| `v1` (tag) | ABSA | `core/` with `api/`, `models/` and a `plugins/` folder for app code; the older Angular `app/` |
| v2 (this branch) | Work, and Thyme once it moves over | One folder per resource in `core/`; the app's own `core/` is checked first; Thyme's Angular |

v2 is not a drop-in upgrade from v1: v1 apps keep their tag until they are
moved over.

## Layout

| Path | What |
| --- | --- |
| `core/` | The PHP API. `Core\Users\Models\User` lives at `core/Users/User.model.php`. |
| `migrations/` | Tetra's own migrations, such as its base tables. |
| `app/`, `classes/`, `components/`, `guards/`, `pages/`, `services/`, `testing/` | The Angular half, imported as `@tetra/...`. |
| `styles/_theme.scss` | Default values for every CSS variable Tetra's components read. |
| `styles/_base.scss` | Loads the base styles, built on the theme. Each kind of element has its own file beside it: `_type`, `_buttons`, `_forms`, `_panels`, `_tables`, `_header`, plus `_helpers` and `_admin` (Tetra's own pages). |
| `styles/_flat-icon.scss` | An icon-only button with no border or background, for components to share. |
| `styles/_backdrop.scss` | What dims and blurs the page behind a dialog. Its color is `--backdrop`. |
| `tetra.schema.json` | Every Tetra Config setting (`tetra.json`), with its default. |
| `scripts/check-tetra-json.mjs` | Checks an app's `tetra.json` against the schema. |

## Using Tetra in an app

1. **Add the submodule:** `git submodule add git@github.com:ariksavage/tetra.git tetra`, then
   check out the version you want.
2. **Point PHP at the app:** Tetra's `core/` sits at `tetra/core`, one level below the app, so
   set `TETRA_SERVER_ROOT` to the app's root (in DDEV's `web_environment`, or with Apache's
   `SetEnv`). A deploy that copies everything into one folder doesn't need it.
3. **Config:** `config/db.config` (YAML: `host`, `user`, `password`, `name`, `port`) in the
   app root or any folder above it. Keep it outside the web root in production. Never commit it.
4. **Angular:** map `"@tetra/*": ["./tetra/*"]` in `tsconfig.json`, and start the app's routes
   from `TETRA_ROUTES` (`@tetra/app/tetra.routes`).
5. **Styles:** at the top of the app's global stylesheet:

   ```scss
   @use '../tetra/styles/theme';
   @use '../tetra/styles/base';
   ```

   `base` styles forms, inputs, buttons, tables and panels for Tetra's pages (and any of the
   app's) from the theme variables, so setting colours and fonts restyles all of it:

   ```scss
   :root {
     --primary: #eac11c;
     --primary-text: #282828;
     --font-body: Georgia, serif;
     --panel-shadow: 4px 4px 0 #000;
   }
   ```

   Every base rule sits in `:where()`, which has no specificity, so any rule the app writes wins
   with no `!important`: `button { ... }` replaces Tetra's buttons outright. Tetra's pages use a
   shared set of class names (`panel`, `data-table`, `table-wrap`, `button-row`, `filters`,
   `form-grid`, `label.inline`, `checkbox-label`, `checkbox-list`, `tag`, `muted`, `empty`);
   style those and Tetra's pages match the app's. The full list is at the top of `_base.scss`.

   Tetra's icon-only buttons (show password, the account and messages toggles, dismissing a
   message) are flat. Their hover and focus look is `--flat-icon-hover-background` (a colour or
   a gradient) and `--flat-icon-hover-color`.

6. **Icons:** `npm install @fortawesome/fontawesome-free`, then `@use '../tetra/styles/icons';` in
   the same stylesheet. Tetra's buttons and notifications use its solid and regular icons.
7. **User menu:** provide the app's links with `USER_MENU_ITEMS`
   (`@tetra/components/user-menu/user-menu-items`). Each can require a permission.
8. **Admin pages:** Tetra brings People (`/admin/people`), Roles (`/admin/roles`),
   Permissions (`/admin/permissions`) and Configuration (`/admin/config`). The user menu lists
   the ones the logged-in user may open, under Administration: People needs `users VIEW`, Roles
   `roles VIEW`, Permissions `permissions VIEW`, Configuration `config EDIT`. Admins get all four.
   To add the app's own admin pages to that list, provide `ADMIN_MENU_ITEMS`
   (`@tetra/components/user-menu/admin-menu-items`) as `[...TETRA_ADMIN_PAGES, ...yours]`;
   `visibleMenuItems(items, user)` filters any list by permission, for the app's own navigation.
   The admin role always keeps full control of users, roles and permissions, and no one can
   deactivate, delete or remove their own access to manage users, so the site can't be locked.

9. **Cookies:** list every cookie the app sets with `provideCookiePolicy({ categories, cookies })`
   (`@tetra/classes/cookie-policy`). Tetra adds its own (the login, the consent choice) and the
   always-on "Necessary" category. Put `<div class="cookie-consent"></div>` once in the root
   template: it asks about each optional category (**Allow all** / **Necessary only**) until the
   visitor has decided on every one, and links to the Cookies page (`/cookies`), which lists every
   cookie with a choice per category. Set optional cookies with `ConsentService.setOptional()`.
10. **Page tours:** put `<div class="tour"></div>` once in the root template and
    `<span class="tour-replay"></span>` (the "Page tour" button) in the footer. Configure with
    `provideTours({ cookiePrefix, preferencePrefix, welcome })` (`@tetra/classes/tour`). A page
    offers its tour once its content has loaded: `tours.offer('recipes', steps)`. Each step points
    at a selector, and can prepare the page first (`before`), depend on it (`when`), or carry a
    working example (`component`). A tour shows once per visitor: logged-in users are remembered
    on their account (a user preference), anonymous visitors with a necessary cookie per tour.
    The first tour anyone sees opens with the welcome card, and `?tour=1` shows a page's tour
    again.

## Tetra Config (`tetra.json`)

An app's **decisions** about how Tetra behaves, in `tetra.json` in the app's root, next to
`angular.json`. Committed with the app's code. Not for keys or secrets: every value ends up in
the JavaScript sent to browsers.

```json
{
  "$schema": "./tetra/tetra.schema.json",
  "app": { "name": "Thyme", "copyright": { "after": "Arik Savage" } },
  "sessions": { "expiresDays": 100 },
  "siteMenu": { "collapse": "always" },
  "header": { "longTitle": "truncate" }
}
```

An app lists only what differs from Tetra's defaults; with no `tetra.json` it gets them all.
`tetra.schema.json` lists every setting, its allowed values, default and purpose, and editors
use the `$schema` line for autocomplete and errors. Unknown settings are errors, which keeps
stray values (secrets included) out.

**Where a setting belongs:**

| Kind of setting | Where |
| --- | --- |
| A decision about how the app behaves, changed by a commit | `tetra.json` |
| A site's own value, changed by an admin without a deploy | The Configuration page (the `config` table) |
| A secret | `config/` above the web root, never committed |
| A colour, font, size or breakpoint | CSS variables (see `styles/_theme.scss`) |

**Layers.** For each setting, the first of these with a value wins: this site's value on the
Configuration page, then the app's `tetra.json`, then Tetra's default. Only settings the schema
marks `x-tetra-site` (the name, copyright text, session lengths) can have a site value: the
server reads them while running and sends them to the page already merged. Layout settings
(`siteMenu`, `header`) are built into the app and act before the page renders, so they're
`tetra.json` only. Example: Tetra's name is "Tetra", Thyme's `tetra.json` says "Thyme", and the
local DDEV copy sets "Thyme (DDEV)" on its Configuration page.

**Using it:**

1. `"resolveJsonModule": true` in `tsconfig.json`, then in the app config:

   ```ts
   import { provideTetraConfig } from '@tetra/classes/tetra-config';
   import tetraJson from '../../tetra.json';

   providers: [provideTetraConfig(tetraJson), ...]
   ```

   Angular code reads it with `inject(TETRA_CONFIG)`. A site's own values (the name...) come
   from `AppService.getConfig()` instead, already merged. A mistake in `tetra.json` is logged
   in the browser and that setting keeps its default.
2. PHP reads it with `\Core\Config\Helpers\TetraConfig::get('sessions.expiresDays')`, from
   `tetra.json` in the app's root and `tetra.schema.json` beside Tetra's `core/`.
   `configValue()` checks the site's value first and falls back to these, so existing callers
   get the layers without changes.
3. The deploy copies `tetra.json` into the app's root and `tetra/tetra.schema.json` beside
   `tetra/core`, and runs `node tetra/scripts/check-tetra-json.mjs` first, so a mistake stops
   the deploy before anything is copied.
4. The site header: import `SiteHeaderDirective` (`@tetra/components/site-header/site-header.directive`)
   where the app's `<header class="site-header">` is, so `header.longTitle` applies. The site
   menu reads `siteMenu.collapse` itself; one menu can differ with `<nav class="site-menu" collapse="always">`.

## The app's own API

A request to `/core/{type}/{action}/{id}/{id2}` loads `\Core\{Type}\API\{Type}` and calls
`{action}{METHOD}`, such as `Clients::listGET()`. The class loader looks in the app's own
`core/` first, then Tetra's, so an app adds a type by creating `core/Clients/Clients.api.php`,
and can override any Tetra class the same way.

## Migrations

A migration is a class with `isComplete()` and `execute()`, in a file named
`{timestamp}-{ClassName}.migration`. `php tetra/core/cli/maintenance.php` runs Tetra's
`migrations/` first, then the app's, skipping any that are already complete, so every
migration must be safe to meet again.

## Checks

Tetra keeps its own settings for its styles, templates and file dates. They come from the shared
[harness](https://github.com/ariksavage/harness), and only warn. Tetra has no packages of its own,
so run them from the root of an app that has the tools. Thyme does.

| Command | Checks |
| --- | --- |
| `npx stylelint "tetra/**/*.scss"` | Styles: named colours and sizes, and the order of properties |
| `npx eslint tetra` | Templates: accessibility, and no behaviour in the markup |
| `cd tetra && node scripts/docblock-dates.mjs` | `@modified` dates that are out of date |

## Changing Tetra from an app

1. In the app's `tetra/` folder, branch, make the change and commit it.
2. Push it to this repository and merge it.
3. Commit the new submodule pointer in the app. Other apps pick the change up when they next
   update their submodule.

**This repository is public.** Keep config, credentials, client details and anything
app-specific in the app's own repository.
