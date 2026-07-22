(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // wp-external:@wordpress/element
  var require_element = __commonJS({
    "wp-external:@wordpress/element"(exports, module) {
      module.exports = wp.element;
    }
  });

  // wp-external:@wordpress/components
  var require_components = __commonJS({
    "wp-external:@wordpress/components"(exports, module) {
      module.exports = wp.components;
    }
  });

  // wp-external:@wordpress/i18n
  var require_i18n = __commonJS({
    "wp-external:@wordpress/i18n"(exports, module) {
      module.exports = wp.i18n;
    }
  });

  // wp-external:@wordpress/api-fetch
  var require_api_fetch = __commonJS({
    "wp-external:@wordpress/api-fetch"(exports, module) {
      module.exports = wp.apiFetch;
    }
  });

  // src/index.js
  var import_element3 = __toESM(require_element());

  // src/App.jsx
  var import_element2 = __toESM(require_element());
  var import_components2 = __toESM(require_components());
  var import_i18n3 = __toESM(require_i18n());

  // src/api/modules.js
  var import_api_fetch = __toESM(require_api_fetch());
  var ROOT = "wp-superpowers/v1";
  function fetchModules() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/modules` });
  }
  function updateModule(id, data) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/modules/${id}`,
      method: "POST",
      data
    });
  }
  function resetModuleSettings(id) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/modules/${id}/reset`,
      method: "POST"
    });
  }
  function runDatabaseCleanup() {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/database-cleanup`,
      method: "POST"
    });
  }
  function fetchErrorLog() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/error-log` });
  }
  function fetchRestRoutes() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/rest-routes` });
  }
  function fetchRedirects() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/redirects` });
  }
  function saveRedirects(redirects) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/redirects`,
      method: "POST",
      data: { redirects }
    });
  }
  function fetch404Log() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/404-log` });
  }
  function clear404Log() {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/404-log`,
      method: "DELETE"
    });
  }
  function fetchSnippets() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/snippets` });
  }
  function saveSnippets(snippets) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/snippets`,
      method: "POST",
      data: { snippets }
    });
  }
  function fetchCpts() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/cpts` });
  }
  function saveCpts(cpts) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/cpts`,
      method: "POST",
      data: { cpts }
    });
  }
  function fetchMenuEditor() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/menu-editor` });
  }
  function saveMenuEditor(config2) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/menu-editor`,
      method: "POST",
      data: { config: config2 }
    });
  }
  function fetchMediaAltText() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/media-alt-text` });
  }
  function saveMediaAltText(id, alt) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/media-alt-text`,
      method: "POST",
      data: { id, alt }
    });
  }
  function fetchMediaUnused() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/media-unused` });
  }
  function deleteMediaUnused(id) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/media-unused?id=${id}`,
      method: "DELETE"
    });
  }
  function fetchFieldGroups() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/field-groups` });
  }
  function saveFieldGroups(groups) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/field-groups`,
      method: "POST",
      data: { groups }
    });
  }
  function sendSmtpTest(to) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/smtp-test`,
      method: "POST",
      data: { to }
    });
  }
  function fetchContactForms() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/contact-forms` });
  }
  function saveContactForms(forms) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/contact-forms`,
      method: "POST",
      data: { forms }
    });
  }
  function fetchContactSubmissions() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/contact-submissions` });
  }
  function clearContactSubmissions() {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/contact-submissions`,
      method: "DELETE"
    });
  }
  function fetchRoles() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/roles` });
  }
  function saveRoles(data) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/roles`,
      method: "POST",
      data
    });
  }
  function fetchBackupExport() {
    return (0, import_api_fetch.default)({ path: `${ROOT}/actions/backup-export` });
  }
  function importBackup(payload) {
    return (0, import_api_fetch.default)({
      path: `${ROOT}/actions/backup-export`,
      method: "POST",
      data: { payload }
    });
  }

  // src/components/CategorySidebar.jsx
  var import_i18n = __toESM(require_i18n());
  function CategorySidebar({ categories, active, counts, enabledCounts, onChange }) {
    var _a, _b;
    const entries = Object.entries(categories || {});
    return /* @__PURE__ */ wp.element.createElement("nav", { className: "wps-nav", "aria-label": (0, import_i18n.__)("Module categories", "wp-superpowers") }, /* @__PURE__ */ wp.element.createElement(
      "button",
      {
        type: "button",
        className: `wps-nav__item${"all" === active ? " is-active" : ""}`,
        onClick: () => onChange("all"),
        "aria-current": "all" === active ? "page" : void 0
      },
      /* @__PURE__ */ wp.element.createElement("span", { className: "wps-nav__icon dashicons dashicons-admin-home", "aria-hidden": "true" }),
      /* @__PURE__ */ wp.element.createElement("span", { className: "wps-nav__label" }, (0, import_i18n.__)("All modules", "wp-superpowers")),
      /* @__PURE__ */ wp.element.createElement("span", { className: "wps-nav__count" }, (_a = enabledCounts.all) != null ? _a : 0, "/", (_b = counts.all) != null ? _b : 0)
    ), entries.map(([id, meta]) => {
      var _a2, _b2;
      return /* @__PURE__ */ wp.element.createElement(
        "button",
        {
          key: id,
          type: "button",
          className: `wps-nav__item${active === id ? " is-active" : ""}`,
          onClick: () => onChange(id),
          "aria-current": active === id ? "page" : void 0
        },
        /* @__PURE__ */ wp.element.createElement(
          "span",
          {
            className: `wps-nav__icon dashicons dashicons-${meta.icon || "admin-generic"}`,
            "aria-hidden": "true"
          }
        ),
        /* @__PURE__ */ wp.element.createElement("span", { className: "wps-nav__label" }, meta.label),
        /* @__PURE__ */ wp.element.createElement("span", { className: "wps-nav__count" }, (_a2 = enabledCounts[id]) != null ? _a2 : 0, "/", (_b2 = counts[id]) != null ? _b2 : 0)
      );
    }));
  }

  // src/components/ModuleCard.jsx
  var import_element = __toESM(require_element());
  var import_components = __toESM(require_components());
  var import_i18n2 = __toESM(require_i18n());
  function SettingsFields({ schema, settings, onChange }) {
    if (!schema || !Object.keys(schema).length) {
      return null;
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-settings" }, Object.entries(schema).map(([key, field]) => {
      var _a;
      const value = (_a = settings[key]) != null ? _a : field.default;
      const label = field.label || key;
      if (field.type === "boolean") {
        return /* @__PURE__ */ wp.element.createElement(
          import_components.ToggleControl,
          {
            key,
            label,
            help: field.description,
            checked: !!value,
            onChange: (v) => onChange(key, v),
            __nextHasNoMarginBottom: true
          }
        );
      }
      if (field.options) {
        return /* @__PURE__ */ wp.element.createElement(
          import_components.SelectControl,
          {
            key,
            label,
            help: field.description,
            value,
            options: field.options.map((o) => ({
              label: String(o),
              value: o
            })),
            onChange: (v) => onChange(key, v),
            __nextHasNoMarginBottom: true
          }
        );
      }
      if (field.type === "integer") {
        return /* @__PURE__ */ wp.element.createElement(
          import_components.TextControl,
          {
            key,
            label,
            help: field.description,
            type: "number",
            value,
            onChange: (v) => onChange(key, parseInt(v, 10) || 0),
            __nextHasNoMarginBottom: true
          }
        );
      }
      return /* @__PURE__ */ wp.element.createElement(
        import_components.TextControl,
        {
          key,
          label,
          help: field.description,
          value: value != null ? value : "",
          onChange: (v) => onChange(key, v),
          __nextHasNoMarginBottom: true
        }
      );
    }));
  }
  function DatabaseCleanupPanel() {
    const [busy, setBusy] = (0, import_element.useState)(false);
    const [result, setResult] = (0, import_element.useState)(null);
    const [error, setError] = (0, import_element.useState)(null);
    const run = async () => {
      setBusy(true);
      setError(null);
      try {
        const data = await runDatabaseCleanup();
        setResult(data);
      } catch (e) {
        setError(e.message || (0, import_i18n2.__)("Cleanup failed.", "wp-superpowers"));
      } finally {
        setBusy(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", null, (0, import_i18n2.__)("Remove revisions, trashed posts, spam comments, expired transients, and orphaned post meta.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: run, disabled: busy, isBusy: busy }, (0, import_i18n2.__)("Run cleanup", "wp-superpowers")), error && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: "error", isDismissible: false }, error), result && /* @__PURE__ */ wp.element.createElement("ul", { className: "wps-stats" }, /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n2.__)("Revisions:", "wp-superpowers"), " ", result.revisions), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n2.__)("Trashed posts:", "wp-superpowers"), " ", result.trashed), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n2.__)("Spam comments:", "wp-superpowers"), " ", result.spam), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n2.__)("Transients:", "wp-superpowers"), " ", result.transients), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n2.__)("Orphaned meta:", "wp-superpowers"), " ", result.orphaned_meta)));
  }
  function ErrorLogPanel() {
    const [data, setData] = (0, import_element.useState)(null);
    const [loading, setLoading] = (0, import_element.useState)(true);
    (0, import_element.useEffect)(() => {
      fetchErrorLog().then(setData).finally(() => setLoading(false));
    }, []);
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components.Spinner, null);
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (data == null ? void 0 : data.path) ? `${(0, import_i18n2.__)("Log file:", "wp-superpowers")} ${data.path}` : (0, import_i18n2.__)("No error log path configured (ini error_log).", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("pre", { className: "wps-code" }, ((data == null ? void 0 : data.lines) || []).join("\n") || (0, import_i18n2.__)("Log is empty.", "wp-superpowers")));
  }
  function RestRoutesPanel() {
    const [routes, setRoutes] = (0, import_element.useState)([]);
    const [loading, setLoading] = (0, import_element.useState)(true);
    const [filter, setFilter] = (0, import_element.useState)("");
    (0, import_element.useEffect)(() => {
      fetchRestRoutes().then((d) => setRoutes(d.routes || [])).finally(() => setLoading(false));
    }, []);
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components.Spinner, null);
    }
    const filtered = routes.filter(
      (r) => r.route.toLowerCase().includes(filter.toLowerCase())
    );
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Filter routes", "wp-superpowers"),
        value: filter,
        onChange: setFilter,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Route", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Methods", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("tbody", null, filtered.slice(0, 100).map((r) => /* @__PURE__ */ wp.element.createElement("tr", { key: r.route }, /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("code", null, r.route)), /* @__PURE__ */ wp.element.createElement("td", null, (r.methods || []).join(", "))))))));
  }
  function RedirectsPanel() {
    const [rows, setRows] = (0, import_element.useState)([]);
    const [saving, setSaving] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    (0, import_element.useEffect)(() => {
      fetchRedirects().then((d) => setRows(d.redirects || []));
    }, []);
    const addRow = () => setRows([...rows, { from: "", to: "", status: 301 }]);
    const updateRow = (i, key, value) => {
      const next = rows.slice();
      next[i] = { ...next[i], [key]: value };
      setRows(next);
    };
    const removeRow = (i) => setRows(rows.filter((_, idx) => idx !== i));
    const save = async () => {
      setSaving(true);
      setNotice(null);
      try {
        const d = await saveRedirects(rows);
        setRows(d.redirects || []);
        setNotice({ status: "success", text: (0, import_i18n2.__)("Redirects saved.", "wp-superpowers") });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setSaving(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, rows.map((row, i) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row", key: i }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("From path", "wp-superpowers"),
        value: row.from,
        onChange: (v) => updateRow(i, "from", v),
        placeholder: "/old-page",
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("To URL", "wp-superpowers"),
        value: row.to,
        onChange: (v) => updateRow(i, "to", v),
        placeholder: "https://example.com/new",
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.SelectControl,
      {
        label: (0, import_i18n2.__)("Status", "wp-superpowers"),
        value: String(row.status || 301),
        options: [
          { label: "301", value: "301" },
          { label: "302", value: "302" },
          { label: "307", value: "307" },
          { label: "308", value: "308" }
        ],
        onChange: (v) => updateRow(i, "status", parseInt(v, 10)),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeRow(i) }, (0, import_i18n2.__)("Remove", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: addRow }, (0, import_i18n2.__)("Add redirect", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: save, isBusy: saving, disabled: saving }, (0, import_i18n2.__)("Save redirects", "wp-superpowers"))), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  function NotFoundPanel() {
    const [log, setLog] = (0, import_element.useState)([]);
    const [loading, setLoading] = (0, import_element.useState)(true);
    const load = () => {
      setLoading(true);
      fetch404Log().then((d) => setLog(d.log || [])).finally(() => setLoading(false));
    };
    (0, import_element.useEffect)(() => {
      load();
    }, []);
    const clear = async () => {
      await clear404Log();
      setLog([]);
    };
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components.Spinner, null);
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: load }, (0, import_i18n2.__)("Refresh", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: clear }, (0, import_i18n2.__)("Clear log", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("URL", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Hits", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Last seen", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("tbody", null, log.length === 0 && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "3" }, (0, import_i18n2.__)("No 404s logged yet.", "wp-superpowers"))), log.map((row) => /* @__PURE__ */ wp.element.createElement("tr", { key: row.url }, /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("code", null, row.url)), /* @__PURE__ */ wp.element.createElement("td", null, row.count), /* @__PURE__ */ wp.element.createElement("td", null, row.last_seen)))))));
  }
  function SnippetsPanel() {
    const [snippets, setSnippets] = (0, import_element.useState)([]);
    const [saving, setSaving] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    (0, import_element.useEffect)(() => {
      fetchSnippets().then((d) => setSnippets(d.snippets || []));
    }, []);
    const add = () => setSnippets([
      ...snippets,
      {
        id: `snippet-${Date.now()}`,
        title: "",
        code: "",
        type: "php",
        active: false,
        run: "everywhere"
      }
    ]);
    const update = (i, key, value) => {
      const next = snippets.slice();
      next[i] = { ...next[i], [key]: value };
      setSnippets(next);
    };
    const remove = (i) => setSnippets(snippets.filter((_, idx) => idx !== i));
    const save = async () => {
      setSaving(true);
      try {
        const d = await saveSnippets(snippets);
        setSnippets(d.snippets || []);
        setNotice({ status: "success", text: (0, import_i18n2.__)("Snippets saved.", "wp-superpowers") });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setSaving(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, snippets.map((s, i) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: s.id || i }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Title", "wp-superpowers"),
        value: s.title,
        onChange: (v) => update(i, "title", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.SelectControl,
      {
        label: (0, import_i18n2.__)("Type", "wp-superpowers"),
        value: s.type,
        options: [
          { label: (0, import_i18n2.__)("PHP", "wp-superpowers"), value: "php" },
          { label: (0, import_i18n2.__)("CSS", "wp-superpowers"), value: "css" },
          { label: (0, import_i18n2.__)("JS", "wp-superpowers"), value: "js" }
        ],
        onChange: (v) => update(i, "type", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.SelectControl,
      {
        label: (0, import_i18n2.__)("Run on", "wp-superpowers"),
        value: s.run,
        options: [
          { label: (0, import_i18n2.__)("Everywhere", "wp-superpowers"), value: "everywhere" },
          { label: (0, import_i18n2.__)("Frontend", "wp-superpowers"), value: "frontend" },
          { label: (0, import_i18n2.__)("Admin", "wp-superpowers"), value: "admin" }
        ],
        onChange: (v) => update(i, "run", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.ToggleControl,
      {
        label: (0, import_i18n2.__)("Active", "wp-superpowers"),
        checked: !!s.active,
        onChange: (v) => update(i, "active", v),
        __nextHasNoMarginBottom: true
      }
    )), /* @__PURE__ */ wp.element.createElement(
      import_components.TextareaControl,
      {
        label: (0, import_i18n2.__)("Code", "wp-superpowers"),
        value: s.code,
        onChange: (v) => update(i, "code", v),
        rows: 6,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: () => remove(i) }, (0, import_i18n2.__)("Remove snippet", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: add }, (0, import_i18n2.__)("Add snippet", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: save, isBusy: saving, disabled: saving }, (0, import_i18n2.__)("Save snippets", "wp-superpowers"))), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  function CptPanel() {
    const [cpts, setCpts] = (0, import_element.useState)([]);
    const [saving, setSaving] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    (0, import_element.useEffect)(() => {
      fetchCpts().then((d) => setCpts(d.cpts || []));
    }, []);
    const add = () => setCpts([
      ...cpts,
      {
        slug: "",
        label: "",
        singular: "",
        public: true,
        has_archive: false,
        show_in_rest: true,
        menu_icon: "dashicons-admin-post",
        supports: ["title", "editor"],
        taxonomies: []
      }
    ]);
    const update = (i, key, value) => {
      const next = cpts.slice();
      next[i] = { ...next[i], [key]: value };
      setCpts(next);
    };
    const remove = (i) => setCpts(cpts.filter((_, idx) => idx !== i));
    const save = async () => {
      setSaving(true);
      try {
        const d = await saveCpts(cpts);
        setCpts(d.cpts || []);
        setNotice({ status: "success", text: (0, import_i18n2.__)("Post types saved. You may need to visit Permalinks once.", "wp-superpowers") });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setSaving(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, cpts.map((c, i) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: i }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Slug", "wp-superpowers"),
        value: c.slug,
        onChange: (v) => update(i, "slug", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Plural label", "wp-superpowers"),
        value: c.label,
        onChange: (v) => update(i, "label", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Singular label", "wp-superpowers"),
        value: c.singular,
        onChange: (v) => update(i, "singular", v),
        __nextHasNoMarginBottom: true
      }
    )), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.ToggleControl,
      {
        label: (0, import_i18n2.__)("Public", "wp-superpowers"),
        checked: !!c.public,
        onChange: (v) => update(i, "public", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.ToggleControl,
      {
        label: (0, import_i18n2.__)("Has archive", "wp-superpowers"),
        checked: !!c.has_archive,
        onChange: (v) => update(i, "has_archive", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.ToggleControl,
      {
        label: (0, import_i18n2.__)("Show in REST", "wp-superpowers"),
        checked: !!c.show_in_rest,
        onChange: (v) => update(i, "show_in_rest", v),
        __nextHasNoMarginBottom: true
      }
    )), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Menu icon (dashicon)", "wp-superpowers"),
        value: c.menu_icon,
        onChange: (v) => update(i, "menu_icon", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: () => remove(i) }, (0, import_i18n2.__)("Remove", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: add }, (0, import_i18n2.__)("Add post type", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: save, isBusy: saving, disabled: saving }, (0, import_i18n2.__)("Save post types", "wp-superpowers"))), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  function MenuEditorPanel() {
    const [items, setItems] = (0, import_element.useState)([]);
    const [config2, setConfig] = (0, import_element.useState)({});
    const [role, setRole] = (0, import_element.useState)("editor");
    const [saving, setSaving] = (0, import_element.useState)(false);
    (0, import_element.useEffect)(() => {
      fetchMenuEditor().then((d) => {
        setItems(d.items || []);
        setConfig(d.config || {});
      });
    }, []);
    const hidden = config2[role] || [];
    const toggle = (slug) => {
      const set = new Set(hidden);
      if (set.has(slug)) {
        set.delete(slug);
      } else {
        set.add(slug);
      }
      setConfig({ ...config2, [role]: Array.from(set) });
    };
    const save = async () => {
      setSaving(true);
      try {
        const d = await saveMenuEditor(config2);
        setConfig(d.config || {});
      } finally {
        setSaving(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement(
      import_components.SelectControl,
      {
        label: (0, import_i18n2.__)("Role", "wp-superpowers"),
        value: role,
        options: [
          { label: (0, import_i18n2.__)("Editor", "wp-superpowers"), value: "editor" },
          { label: (0, import_i18n2.__)("Author", "wp-superpowers"), value: "author" },
          { label: (0, import_i18n2.__)("Contributor", "wp-superpowers"), value: "contributor" },
          { label: (0, import_i18n2.__)("Subscriber", "wp-superpowers"), value: "subscriber" },
          { label: (0, import_i18n2.__)("Administrator", "wp-superpowers"), value: "administrator" }
        ],
        onChange: setRole,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n2.__)("Check menu items to hide for the selected role.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("ul", { className: "wps-checklist" }, items.map((item) => /* @__PURE__ */ wp.element.createElement("li", { key: item.slug }, /* @__PURE__ */ wp.element.createElement("label", null, /* @__PURE__ */ wp.element.createElement(
      "input",
      {
        type: "checkbox",
        checked: hidden.includes(item.slug),
        onChange: () => toggle(item.slug)
      }
    ), " ", item.title || item.slug, /* @__PURE__ */ wp.element.createElement("code", { className: "wps-slug" }, item.slug))))), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: save, isBusy: saving, disabled: saving }, (0, import_i18n2.__)("Save menu visibility", "wp-superpowers")));
  }
  function MediaOrganizerPanel() {
    const [tab, setTab] = (0, import_element.useState)("alt");
    const [altItems, setAltItems] = (0, import_element.useState)([]);
    const [unused, setUnused] = (0, import_element.useState)([]);
    const [notice, setNotice] = (0, import_element.useState)(null);
    const [loading, setLoading] = (0, import_element.useState)(false);
    const loadAlt = () => fetchMediaAltText().then((d) => setAltItems(d.items || []));
    const loadUnused = () => fetchMediaUnused().then((d) => setUnused(d.items || []));
    (0, import_element.useEffect)(() => {
      if (tab === "alt") {
        setLoading(true);
        loadAlt().finally(() => setLoading(false));
      }
      if (tab === "unused") {
        setLoading(true);
        loadUnused().finally(() => setLoading(false));
      }
    }, [tab]);
    const saveAlt = async (id, alt) => {
      await saveMediaAltText(id, alt);
      setAltItems((prev) => prev.filter((i) => i.id !== id));
      setNotice({ status: "success", text: (0, import_i18n2.__)("Alt text saved.", "wp-superpowers") });
    };
    const removeUnused = async (id) => {
      if (!window.confirm((0, import_i18n2.__)("Permanently delete this file?", "wp-superpowers"))) {
        return;
      }
      await deleteMediaUnused(id);
      setUnused((prev) => prev.filter((i) => i.id !== id));
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n2.__)("Manage unlimited folders from Media \u2192 Library (sidebar on List & Grid views). Use the tools below for cleanup.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: tab === "alt" ? "primary" : "secondary", onClick: () => setTab("alt") }, (0, import_i18n2.__)("Missing alt text", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: tab === "unused" ? "primary" : "secondary", onClick: () => setTab("unused") }, (0, import_i18n2.__)("Unused media", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: tab === "replace" ? "primary" : "secondary", onClick: () => setTab("replace") }, (0, import_i18n2.__)("Replace", "wp-superpowers"))), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: true, onRemove: () => setNotice(null) }, notice.text), tab === "alt" && (loading ? /* @__PURE__ */ wp.element.createElement(import_components.Spinner, null) : /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Preview", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Title", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Alt text", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null))), /* @__PURE__ */ wp.element.createElement("tbody", null, altItems.length === 0 && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "4" }, (0, import_i18n2.__)("No images missing alt text.", "wp-superpowers"))), altItems.map((item) => /* @__PURE__ */ wp.element.createElement("tr", { key: item.id }, /* @__PURE__ */ wp.element.createElement("td", null, item.thumb && /* @__PURE__ */ wp.element.createElement("img", { src: item.thumb, alt: "", width: "48", height: "48" })), /* @__PURE__ */ wp.element.createElement("td", null, item.title), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement(
      "input",
      {
        type: "text",
        defaultValue: "",
        onBlur: (e) => {
          item._alt = e.target.value;
        },
        style: { width: "100%" }
      }
    )), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: () => saveAlt(item.id, item._alt || "") }, (0, import_i18n2.__)("Save", "wp-superpowers"))))))))), tab === "unused" && (loading ? /* @__PURE__ */ wp.element.createElement(import_components.Spinner, null) : /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Preview", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Title", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("MIME", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null))), /* @__PURE__ */ wp.element.createElement("tbody", null, unused.length === 0 && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "4" }, (0, import_i18n2.__)("No unused media found (scanned recent attachments).", "wp-superpowers"))), unused.map((item) => /* @__PURE__ */ wp.element.createElement("tr", { key: item.id }, /* @__PURE__ */ wp.element.createElement("td", null, item.thumb && /* @__PURE__ */ wp.element.createElement("img", { src: item.thumb, alt: "", width: "48", height: "48" })), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("a", { href: item.url, target: "_blank", rel: "noreferrer" }, item.title)), /* @__PURE__ */ wp.element.createElement("td", null, item.mime), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeUnused(item.id) }, (0, import_i18n2.__)("Delete", "wp-superpowers"))))))))), tab === "replace" && /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n2.__)("Open any attachment in Media \u2192 Library \u2192 Edit, then use the \u201CReplace file\u201D box in the Publish panel. The attachment ID and URL stay the same.", "wp-superpowers")));
  }
  function FieldGroupsPanel() {
    const [groups, setGroups] = (0, import_element.useState)([]);
    const [saving, setSaving] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    (0, import_element.useEffect)(() => {
      fetchFieldGroups().then((d) => setGroups(d.groups || []));
    }, []);
    const addGroup = () => setGroups([
      ...groups,
      {
        id: `group-${Date.now()}`,
        label: (0, import_i18n2.__)("Custom Fields", "wp-superpowers"),
        post_types: ["post"],
        fields: [{ key: "field_1", label: (0, import_i18n2.__)("Field 1", "wp-superpowers"), type: "text", options: "" }]
      }
    ]);
    const updateGroup = (i, key, value) => {
      const next = groups.slice();
      next[i] = { ...next[i], [key]: value };
      setGroups(next);
    };
    const addField = (gi) => {
      const next = groups.slice();
      next[gi] = {
        ...next[gi],
        fields: [
          ...next[gi].fields || [],
          { key: `field_${Date.now()}`, label: (0, import_i18n2.__)("New field", "wp-superpowers"), type: "text", options: "" }
        ]
      };
      setGroups(next);
    };
    const updateField = (gi, fi, key, value) => {
      const next = groups.slice();
      const fields = (next[gi].fields || []).slice();
      fields[fi] = { ...fields[fi], [key]: value };
      next[gi] = { ...next[gi], fields };
      setGroups(next);
    };
    const removeGroup = (i) => setGroups(groups.filter((_, idx) => idx !== i));
    const save = async () => {
      setSaving(true);
      try {
        const d = await saveFieldGroups(groups);
        setGroups(d.groups || []);
        setNotice({ status: "success", text: (0, import_i18n2.__)("Field groups saved.", "wp-superpowers") });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setSaving(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, groups.map((g, gi) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: g.id || gi }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Group label", "wp-superpowers"),
        value: g.label,
        onChange: (v) => updateGroup(gi, "label", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Post types (comma-separated)", "wp-superpowers"),
        value: (g.post_types || []).join(","),
        onChange: (v) => updateGroup(
          gi,
          "post_types",
          v.split(",").map((s) => s.trim()).filter(Boolean)
        ),
        __nextHasNoMarginBottom: true
      }
    )), (g.fields || []).map((f, fi) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row", key: fi }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Key", "wp-superpowers"),
        value: f.key,
        onChange: (v) => updateField(gi, fi, "key", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Label", "wp-superpowers"),
        value: f.label,
        onChange: (v) => updateField(gi, fi, "label", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.SelectControl,
      {
        label: (0, import_i18n2.__)("Type", "wp-superpowers"),
        value: f.type,
        options: [
          { label: (0, import_i18n2.__)("Text", "wp-superpowers"), value: "text" },
          { label: (0, import_i18n2.__)("Textarea", "wp-superpowers"), value: "textarea" },
          { label: (0, import_i18n2.__)("Number", "wp-superpowers"), value: "number" },
          { label: (0, import_i18n2.__)("URL", "wp-superpowers"), value: "url" },
          { label: (0, import_i18n2.__)("Image URL", "wp-superpowers"), value: "image" },
          { label: (0, import_i18n2.__)("True/False", "wp-superpowers"), value: "true_false" },
          { label: (0, import_i18n2.__)("Select", "wp-superpowers"), value: "select" }
        ],
        onChange: (v) => updateField(gi, fi, "type", v),
        __nextHasNoMarginBottom: true
      }
    ), f.type === "select" && /* @__PURE__ */ wp.element.createElement(
      import_components.TextareaControl,
      {
        label: (0, import_i18n2.__)("Options (one per line)", "wp-superpowers"),
        value: f.options || "",
        onChange: (v) => updateField(gi, fi, "options", v),
        __nextHasNoMarginBottom: true
      }
    ))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: () => addField(gi) }, (0, import_i18n2.__)("Add field", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeGroup(gi) }, (0, import_i18n2.__)("Remove group", "wp-superpowers"))))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: addGroup }, (0, import_i18n2.__)("Add group", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: save, isBusy: saving, disabled: saving }, (0, import_i18n2.__)("Save field groups", "wp-superpowers"))), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  function SmtpTestPanel() {
    const [to, setTo] = (0, import_element.useState)("");
    const [busy, setBusy] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    const send = async () => {
      setBusy(true);
      setNotice(null);
      try {
        const d = await sendSmtpTest(to || void 0);
        setNotice({
          status: d.sent ? "success" : "error",
          text: d.sent ? `${(0, import_i18n2.__)("Test email sent to", "wp-superpowers")} ${d.to}` : (0, import_i18n2.__)("Failed to send test email. Check SMTP settings.", "wp-superpowers")
        });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setBusy(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n2.__)("Save SMTP settings above, then send a test email.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Test recipient (optional)", "wp-superpowers"),
        value: to,
        onChange: setTo,
        placeholder: (0, import_i18n2.__)("Defaults to admin email", "wp-superpowers"),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: send, isBusy: busy, disabled: busy }, (0, import_i18n2.__)("Send test email", "wp-superpowers")), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  function ContactFormsPanel() {
    const [tab, setTab] = (0, import_element.useState)("forms");
    const [forms, setForms] = (0, import_element.useState)([]);
    const [submissions, setSubmissions] = (0, import_element.useState)([]);
    const [saving, setSaving] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    (0, import_element.useEffect)(() => {
      fetchContactForms().then((d) => setForms(d.forms || []));
    }, []);
    (0, import_element.useEffect)(() => {
      if (tab === "subs") {
        fetchContactSubmissions().then((d) => setSubmissions(d.submissions || []));
      }
    }, [tab]);
    const addForm = () => setForms([
      ...forms,
      {
        id: `form-${Date.now()}`,
        label: (0, import_i18n2.__)("Contact", "wp-superpowers"),
        recipient: "",
        subject: "",
        success_message: (0, import_i18n2.__)("Thank you! Your message has been sent.", "wp-superpowers"),
        button_label: (0, import_i18n2.__)("Send", "wp-superpowers"),
        fields: [
          { key: "name", label: (0, import_i18n2.__)("Name", "wp-superpowers"), type: "text", required: true },
          { key: "email", label: (0, import_i18n2.__)("Email", "wp-superpowers"), type: "email", required: true },
          { key: "message", label: (0, import_i18n2.__)("Message", "wp-superpowers"), type: "textarea", required: true }
        ]
      }
    ]);
    const updateForm = (i, key, value) => {
      const next = forms.slice();
      next[i] = { ...next[i], [key]: value };
      setForms(next);
    };
    const removeForm = (i) => setForms(forms.filter((_, idx) => idx !== i));
    const save = async () => {
      setSaving(true);
      try {
        const d = await saveContactForms(forms);
        setForms(d.forms || []);
        setNotice({ status: "success", text: (0, import_i18n2.__)("Forms saved.", "wp-superpowers") });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setSaving(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: tab === "forms" ? "primary" : "secondary", onClick: () => setTab("forms") }, (0, import_i18n2.__)("Forms", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: tab === "subs" ? "primary" : "secondary", onClick: () => setTab("subs") }, (0, import_i18n2.__)("Submissions", "wp-superpowers"))), tab === "forms" && /* @__PURE__ */ wp.element.createElement(wp.element.Fragment, null, forms.map((f, i) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: f.id || i }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Label", "wp-superpowers"),
        value: f.label,
        onChange: (v) => updateForm(i, "label", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Form ID (for shortcode)", "wp-superpowers"),
        value: f.id,
        onChange: (v) => updateForm(i, "id", v),
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("Recipient email", "wp-superpowers"),
        value: f.recipient,
        onChange: (v) => updateForm(i, "recipient", v),
        __nextHasNoMarginBottom: true
      }
    )), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, /* @__PURE__ */ wp.element.createElement("code", null, `[wp_superpowers_contact_form id="${f.id}"]`)), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeForm(i) }, (0, import_i18n2.__)("Remove form", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: addForm }, (0, import_i18n2.__)("Add form", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: save, isBusy: saving, disabled: saving }, (0, import_i18n2.__)("Save forms", "wp-superpowers")))), tab === "subs" && /* @__PURE__ */ wp.element.createElement(wp.element.Fragment, null, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(
      import_components.Button,
      {
        isDestructive: true,
        variant: "tertiary",
        onClick: async () => {
          await clearContactSubmissions();
          setSubmissions([]);
        }
      },
      (0, import_i18n2.__)("Clear submissions", "wp-superpowers")
    )), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Form", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("When", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n2.__)("Data", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("tbody", null, submissions.length === 0 && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "3" }, (0, import_i18n2.__)("No submissions yet.", "wp-superpowers"))), submissions.map((s, i) => /* @__PURE__ */ wp.element.createElement("tr", { key: i }, /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("code", null, s.form_id)), /* @__PURE__ */ wp.element.createElement("td", null, s.created), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("pre", { className: "wps-code" }, JSON.stringify(s.values, null, 2))))))))), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  function RolesPanel() {
    const [roles, setRoles] = (0, import_element.useState)([]);
    const [caps, setCaps] = (0, import_element.useState)([]);
    const [selected, setSelected] = (0, import_element.useState)("");
    const [newSlug, setNewSlug] = (0, import_element.useState)("");
    const [newName, setNewName] = (0, import_element.useState)("");
    const [busy, setBusy] = (0, import_element.useState)(false);
    const load = () => fetchRoles().then((d) => {
      var _a;
      setRoles(d.roles || []);
      setCaps(d.capabilities || []);
      if (!selected && ((_a = d.roles) == null ? void 0 : _a.length)) {
        setSelected(d.roles[0].slug);
      }
    });
    (0, import_element.useEffect)(() => {
      load();
    }, []);
    const role = roles.find((r) => r.slug === selected);
    const roleCaps = new Set((role == null ? void 0 : role.capabilities) || []);
    const toggleCap = (cap) => {
      const next = new Set(roleCaps);
      if (next.has(cap)) {
        next.delete(cap);
      } else {
        next.add(cap);
      }
      setRoles(
        roles.map(
          (r) => r.slug === selected ? { ...r, capabilities: Array.from(next) } : r
        )
      );
    };
    const saveCaps = async () => {
      setBusy(true);
      try {
        const d = await saveRoles({
          action: "set_caps",
          slug: selected,
          capabilities: Array.from(roleCaps)
        });
        setRoles(d.roles || []);
        setCaps(d.capabilities || []);
      } finally {
        setBusy(false);
      }
    };
    const addRole = async () => {
      if (!newSlug || !newName) {
        return;
      }
      setBusy(true);
      try {
        const d = await saveRoles({ action: "add_role", slug: newSlug, name: newName });
        setRoles(d.roles || []);
        setSelected(newSlug);
        setNewSlug("");
        setNewName("");
      } finally {
        setBusy(false);
      }
    };
    const removeRole = async () => {
      var _a, _b;
      if (!window.confirm((0, import_i18n2.__)("Remove this custom role?", "wp-superpowers"))) {
        return;
      }
      setBusy(true);
      try {
        const d = await saveRoles({ action: "remove_role", slug: selected });
        setRoles(d.roles || []);
        setSelected(((_b = (_a = d.roles) == null ? void 0 : _a[0]) == null ? void 0 : _b.slug) || "");
      } finally {
        setBusy(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.SelectControl,
      {
        label: (0, import_i18n2.__)("Role", "wp-superpowers"),
        value: selected,
        options: roles.map((r) => ({ label: r.name, value: r.slug })),
        onChange: setSelected,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: saveCaps, isBusy: busy, disabled: busy }, (0, import_i18n2.__)("Save capabilities", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { isDestructive: true, variant: "tertiary", onClick: removeRole, disabled: busy }, (0, import_i18n2.__)("Remove role", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement("ul", { className: "wps-checklist", style: { maxHeight: 240, overflow: "auto" } }, caps.map((cap) => /* @__PURE__ */ wp.element.createElement("li", { key: cap }, /* @__PURE__ */ wp.element.createElement("label", null, /* @__PURE__ */ wp.element.createElement(
      "input",
      {
        type: "checkbox",
        checked: roleCaps.has(cap),
        onChange: () => toggleCap(cap)
      }
    ), " ", /* @__PURE__ */ wp.element.createElement("code", null, cap))))), /* @__PURE__ */ wp.element.createElement("hr", null), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("New role slug", "wp-superpowers"),
        value: newSlug,
        onChange: setNewSlug,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(
      import_components.TextControl,
      {
        label: (0, import_i18n2.__)("New role name", "wp-superpowers"),
        value: newName,
        onChange: setNewName,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: addRole, disabled: busy }, (0, import_i18n2.__)("Add role", "wp-superpowers"))));
  }
  function BackupPanel() {
    const [busy, setBusy] = (0, import_element.useState)(false);
    const [notice, setNotice] = (0, import_element.useState)(null);
    const [importJson, setImportJson] = (0, import_element.useState)("");
    const doExport = async () => {
      setBusy(true);
      try {
        const data = await fetchBackupExport();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `wp-superpowers-export-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
        setNotice({ status: "success", text: (0, import_i18n2.__)("Export downloaded.", "wp-superpowers") });
      } catch (e) {
        setNotice({ status: "error", text: e.message });
      } finally {
        setBusy(false);
      }
    };
    const doImport = async () => {
      setBusy(true);
      setNotice(null);
      try {
        const payload = JSON.parse(importJson);
        const d = await importBackup(payload);
        setNotice({
          status: "success",
          text: `${(0, import_i18n2.__)("Imported posts:", "wp-superpowers")} ${d.imported_posts}, ${(0, import_i18n2.__)("settings:", "wp-superpowers")} ${d.imported_settings}`
        });
      } catch (e) {
        setNotice({ status: "error", text: e.message || (0, import_i18n2.__)("Invalid JSON.", "wp-superpowers") });
      } finally {
        setBusy(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n2.__)("Exports posts/pages and Superpowers settings as JSON. This is not a full site backup.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "primary", onClick: doExport, isBusy: busy, disabled: busy }, (0, import_i18n2.__)("Download export", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("hr", null), /* @__PURE__ */ wp.element.createElement(
      import_components.TextareaControl,
      {
        label: (0, import_i18n2.__)("Paste import JSON", "wp-superpowers"),
        value: importJson,
        onChange: setImportJson,
        rows: 8,
        __nextHasNoMarginBottom: true
      }
    ), /* @__PURE__ */ wp.element.createElement(import_components.Button, { variant: "secondary", onClick: doImport, isBusy: busy, disabled: busy || !importJson }, (0, import_i18n2.__)("Import", "wp-superpowers")), notice && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: notice.status, isDismissible: false }, notice.text));
  }
  var ACTION_PANELS = {
    "database-cleanup": DatabaseCleanupPanel,
    "error-log-viewer": ErrorLogPanel,
    "rest-api-inspector": RestRoutesPanel,
    "redirect-manager": RedirectsPanel,
    "404-monitor": NotFoundPanel,
    "code-snippets": SnippetsPanel,
    "quick-cpt": CptPanel,
    "menu-editor": MenuEditorPanel,
    "media-library-organizer": MediaOrganizerPanel,
    "custom-fields-builder": FieldGroupsPanel,
    "smtp-mailer": SmtpTestPanel,
    "contact-form-builder": ContactFormsPanel,
    "role-editor": RolesPanel,
    "backup-export": BackupPanel
  };
  function ModuleCard({ module, onUpdated }) {
    const [enabled, setEnabled] = (0, import_element.useState)(module.enabled);
    const [settings, setSettings] = (0, import_element.useState)(module.settings || {});
    const [open, setOpen] = (0, import_element.useState)(false);
    const [busy, setBusy] = (0, import_element.useState)(false);
    const [error, setError] = (0, import_element.useState)(null);
    const hasSchema = module.schema && Object.keys(module.schema).length > 0;
    const ActionPanel = ACTION_PANELS[module.id];
    const hasExtras = hasSchema || !!ActionPanel;
    const toggle = async (next) => {
      setBusy(true);
      setError(null);
      setEnabled(next);
      try {
        const updated = await updateModule(module.id, { enabled: next });
        onUpdated(updated);
      } catch (e) {
        setEnabled(!next);
        setError(e.message || (0, import_i18n2.__)("Could not update module.", "wp-superpowers"));
      } finally {
        setBusy(false);
      }
    };
    const changeSetting = (key, value) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    };
    const saveSettings = async () => {
      setBusy(true);
      setError(null);
      try {
        const updated = await updateModule(module.id, { settings });
        setSettings(updated.settings || settings);
        onUpdated(updated);
      } catch (e) {
        setError(e.message || (0, import_i18n2.__)("Could not save settings.", "wp-superpowers"));
      } finally {
        setBusy(false);
      }
    };
    const resetSettings = async () => {
      if (!window.confirm(
        (0, import_i18n2.__)(
          "Reset this module\u2019s settings to defaults? The On/Off toggle will not change.",
          "wp-superpowers"
        )
      )) {
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const updated = await resetModuleSettings(module.id);
        setSettings(updated.settings || {});
        onUpdated(updated);
      } catch (e) {
        setError(e.message || (0, import_i18n2.__)("Could not reset settings.", "wp-superpowers"));
      } finally {
        setBusy(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement(wp.element.Fragment, null, /* @__PURE__ */ wp.element.createElement(import_components.Card, { className: `wps-card ${enabled ? "is-enabled" : ""}` }, /* @__PURE__ */ wp.element.createElement(import_components.CardHeader, null, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-card__header" }, /* @__PURE__ */ wp.element.createElement("div", null, /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-card__title" }, module.name), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-card__desc" }, module.description)), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-card__toggle" }, /* @__PURE__ */ wp.element.createElement(
      import_components.ToggleControl,
      {
        label: enabled ? (0, import_i18n2.__)("On", "wp-superpowers") : (0, import_i18n2.__)("Off", "wp-superpowers"),
        checked: enabled,
        onChange: toggle,
        disabled: busy,
        __nextHasNoMarginBottom: true
      }
    ), error && !open && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: "error", isDismissible: false }, error)))), hasExtras && /* @__PURE__ */ wp.element.createElement(import_components.CardBody, null, /* @__PURE__ */ wp.element.createElement(
      import_components.Button,
      {
        variant: "secondary",
        isSmall: true,
        onClick: () => {
          setError(null);
          setOpen(true);
        },
        className: "wps-card__toggle-settings"
      },
      (0, import_i18n2.__)("Configure", "wp-superpowers")
    ))), open && /* @__PURE__ */ wp.element.createElement(
      import_components.Modal,
      {
        title: module.name,
        onRequestClose: () => {
          setError(null);
          setOpen(false);
        },
        className: "wps-modal"
      },
      /* @__PURE__ */ wp.element.createElement("div", { className: "wps-modal__body" }, module.description && /* @__PURE__ */ wp.element.createElement("p", { className: "wps-modal__desc" }, module.description), hasSchema && /* @__PURE__ */ wp.element.createElement("section", { className: "wps-modal-section" }, hasSchema && ActionPanel && /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-modal-section__title" }, (0, import_i18n2.__)("Settings", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(
        SettingsFields,
        {
          schema: module.schema,
          settings,
          onChange: changeSetting
        }
      ), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-modal__footer" }, /* @__PURE__ */ wp.element.createElement(
        import_components.Button,
        {
          variant: "primary",
          onClick: saveSettings,
          isBusy: busy,
          disabled: busy
        },
        (0, import_i18n2.__)("Save settings", "wp-superpowers")
      ), /* @__PURE__ */ wp.element.createElement(
        import_components.Button,
        {
          variant: "secondary",
          onClick: resetSettings,
          disabled: busy
        },
        (0, import_i18n2.__)("Reset to default", "wp-superpowers")
      ))), ActionPanel && /* @__PURE__ */ wp.element.createElement("section", { className: "wps-modal-section" }, hasSchema && ActionPanel && /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-modal-section__title" }, (0, import_i18n2.__)("Tools", "wp-superpowers")), enabled ? /* @__PURE__ */ wp.element.createElement(ActionPanel, null) : /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n2.__)("Enable this module to use its tools.", "wp-superpowers"))), error && /* @__PURE__ */ wp.element.createElement(import_components.Notice, { status: "error", isDismissible: false }, error))
    ));
  }

  // src/App.jsx
  var config = window.wpSuperpowers || {};
  function App() {
    const [modules, setModules] = (0, import_element2.useState)([]);
    const [categories, setCategories] = (0, import_element2.useState)(config.categories || {});
    const [active, setActive] = (0, import_element2.useState)("all");
    const [search, setSearch] = (0, import_element2.useState)("");
    const [loading, setLoading] = (0, import_element2.useState)(true);
    const [error, setError] = (0, import_element2.useState)(null);
    (0, import_element2.useEffect)(() => {
      fetchModules().then((data) => {
        setModules(data.modules || []);
        if (data.categories) {
          setCategories(data.categories);
        }
      }).catch((e) => {
        setError(e.message || (0, import_i18n3.__)("Failed to load modules.", "wp-superpowers"));
      }).finally(() => setLoading(false));
    }, []);
    const onUpdated = (updated) => {
      setModules(
        (prev) => prev.map((m) => m.id === updated.id ? { ...m, ...updated } : m)
      );
    };
    const counts = (0, import_element2.useMemo)(() => {
      const c = { all: modules.length };
      Object.keys(categories).forEach((id) => {
        c[id] = modules.filter((m) => m.category === id).length;
      });
      return c;
    }, [modules, categories]);
    const enabledCounts = (0, import_element2.useMemo)(() => {
      const c = { all: modules.filter((m) => m.enabled).length };
      Object.keys(categories).forEach((id) => {
        c[id] = modules.filter((m) => m.category === id && m.enabled).length;
      });
      return c;
    }, [modules, categories]);
    const searchQuery = search.trim().toLowerCase();
    const isSearching = searchQuery.length > 0;
    const filtered = (0, import_element2.useMemo)(() => {
      if (isSearching) {
        return modules.filter((m) => {
          const name = (m.name || "").toLowerCase();
          const desc = (m.description || "").toLowerCase();
          return name.includes(searchQuery) || desc.includes(searchQuery);
        });
      }
      if (active !== "all") {
        return modules.filter((m) => m.category === active);
      }
      return modules;
    }, [modules, active, searchQuery, isSearching]);
    const groups = (0, import_element2.useMemo)(() => {
      const shouldGroup = isSearching || active === "all";
      if (!shouldGroup) {
        return [{ id: active, label: null, modules: filtered }];
      }
      const order = Object.keys(categories);
      const byCat = {};
      filtered.forEach((m) => {
        if (!byCat[m.category]) {
          byCat[m.category] = [];
        }
        byCat[m.category].push(m);
      });
      return order.filter((id) => byCat[id] && byCat[id].length).map((id) => {
        var _a;
        return {
          id,
          label: ((_a = categories[id]) == null ? void 0 : _a.label) || id,
          modules: byCat[id]
        };
      });
    }, [filtered, isSearching, active, categories]);
    const activeMeta = active === "all" ? {
      label: (0, import_i18n3.__)("All modules", "wp-superpowers"),
      description: (0, import_i18n3.__)("Browse every module across all categories.", "wp-superpowers")
    } : categories[active] || { label: active, description: "" };
    const toolbarTitle = isSearching ? (0, import_i18n3.__)("Search results", "wp-superpowers") : activeMeta.label;
    const toolbarDescription = isSearching ? sprintf(
      /* translators: %s: search query */
      (0, import_i18n3.__)("Showing modules matching \u201C%s\u201D.", "wp-superpowers"),
      search.trim()
    ) : activeMeta.description;
    const enabledCount = enabledCounts.all || 0;
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-app" }, loading && /* @__PURE__ */ wp.element.createElement("div", { className: "wps-loading" }, /* @__PURE__ */ wp.element.createElement(import_components2.Spinner, null)), error && /* @__PURE__ */ wp.element.createElement(import_components2.Notice, { status: "error", isDismissible: false }, error), !loading && !error && /* @__PURE__ */ wp.element.createElement("div", { className: "wps-shell" }, /* @__PURE__ */ wp.element.createElement("aside", { className: "wps-sidebar" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-brand" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-brand__badge" }, (0, import_i18n3.__)("WP Superpowers", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("h1", { className: "wps-brand__title" }, (0, import_i18n3.__)("WP Superpowers", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-brand__meta" }, sprintf(
      /* translators: 1: enabled count, 2: total, 3: version */
      (0, import_i18n3.__)("%1$d of %2$d enabled \xB7 v%3$s", "wp-superpowers"),
      enabledCount,
      modules.length,
      config.version || "1.0.0"
    ))), /* @__PURE__ */ wp.element.createElement(
      CategorySidebar,
      {
        categories,
        active,
        counts,
        enabledCounts,
        onChange: setActive
      }
    )), /* @__PURE__ */ wp.element.createElement("main", { className: "wps-main" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-main-toolbar" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-main-toolbar__intro" }, /* @__PURE__ */ wp.element.createElement("h2", { className: "wps-main-toolbar__title" }, toolbarTitle), toolbarDescription && /* @__PURE__ */ wp.element.createElement("p", { className: "wps-main-toolbar__desc" }, toolbarDescription)), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-main-toolbar__controls" }, /* @__PURE__ */ wp.element.createElement(
      import_components2.TextControl,
      {
        type: "search",
        label: (0, import_i18n3.__)("Search modules", "wp-superpowers"),
        hideLabelFromVision: true,
        placeholder: (0, import_i18n3.__)("Search modules\u2026", "wp-superpowers"),
        value: search,
        onChange: setSearch,
        __nextHasNoMarginBottom: true,
        __next40pxDefaultSize: true
      }
    ))), filtered.length === 0 ? /* @__PURE__ */ wp.element.createElement("p", { className: "wps-empty" }, isSearching ? (0, import_i18n3.__)("No modules match your search.", "wp-superpowers") : (0, import_i18n3.__)("No modules in this category.", "wp-superpowers")) : groups.map((group) => /* @__PURE__ */ wp.element.createElement("section", { key: group.id, className: "wps-group" }, group.label && /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-group-heading" }, group.label), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-grid" }, group.modules.map((module) => /* @__PURE__ */ wp.element.createElement(
      ModuleCard,
      {
        key: module.id,
        module,
        onUpdated
      }
    ))))))));
  }
  function sprintf(format, ...args) {
    let i = 0;
    return format.replace(/%\d*\$?[sd]/g, () => String(args[i++]));
  }

  // src/index.js
  var rootEl = document.getElementById("wp-superpowers-root");
  if (rootEl) {
    if (typeof import_element3.createRoot === "function") {
      (0, import_element3.createRoot)(rootEl).render(/* @__PURE__ */ wp.element.createElement(App, null));
    } else {
      (0, import_element3.render)(/* @__PURE__ */ wp.element.createElement(App, null), rootEl);
    }
  }
})();
//# sourceMappingURL=index.js.map
