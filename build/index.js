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
  var import_element14 = __toESM(require_element());

  // src/App.jsx
  var import_element13 = __toESM(require_element());
  var import_components18 = __toESM(require_components());
  var import_i18n18 = __toESM(require_i18n());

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
  var import_element12 = __toESM(require_element());
  var import_components17 = __toESM(require_components());
  var import_i18n17 = __toESM(require_i18n());

  // src/hooks/errors.js
  var import_i18n2 = __toESM(require_i18n());
  function getErrorMessage(error, fallback) {
    return error && typeof error.message === "string" && error.message || fallback || (0, import_i18n2.__)("Something went wrong.", "wp-superpowers");
  }

  // src/components/NoticeBanner.jsx
  var import_components = __toESM(require_components());
  function NoticeBanner({ notice, onRemove, className }) {
    if (!notice) {
      return null;
    }
    const normalized = typeof notice === "string" ? { status: "error", text: notice } : notice;
    return /* @__PURE__ */ wp.element.createElement(
      import_components.Notice,
      {
        status: normalized.status || "info",
        isDismissible: !!onRemove,
        onRemove,
        className
      },
      normalized.text
    );
  }

  // src/components/SettingsFields.jsx
  var import_components2 = __toESM(require_components());
  function SettingsFields({ schema, settings, onChange }) {
    if (!schema || !Object.keys(schema).length) {
      return null;
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-settings" }, Object.entries(schema).map(([key, field]) => {
      var _a;
      const value = (_a = settings[key]) != null ? _a : field.default;
      const common = {
        key,
        label: field.label || key,
        help: field.description,
        __nextHasNoMarginBottom: true
      };
      if ("boolean" === field.type) {
        return /* @__PURE__ */ wp.element.createElement(
          import_components2.ToggleControl,
          {
            ...common,
            checked: !!value,
            onChange: (next) => onChange(key, next)
          }
        );
      }
      if (field.options) {
        return /* @__PURE__ */ wp.element.createElement(
          import_components2.SelectControl,
          {
            ...common,
            value,
            options: field.options.map((option) => ({
              label: String(option),
              value: option
            })),
            onChange: (next) => onChange(key, next)
          }
        );
      }
      return /* @__PURE__ */ wp.element.createElement(
        import_components2.TextControl,
        {
          ...common,
          type: "integer" === field.type ? "number" : "text",
          value: value != null ? value : "",
          onChange: (next) => onChange(
            key,
            "integer" === field.type ? Number.parseInt(next, 10) || 0 : next
          )
        }
      );
    }));
  }

  // src/components/panels/BackupPanel.jsx
  var import_element3 = __toESM(require_element());
  var import_components3 = __toESM(require_components());
  var import_i18n3 = __toESM(require_i18n());

  // src/hooks/useBusyAction.js
  var import_element = __toESM(require_element());
  function useBusyAction(onError) {
    const [busy, setBusy] = (0, import_element.useState)(false);
    const [busyKey, setBusyKey] = (0, import_element.useState)(null);
    const run = (0, import_element.useCallback)(async (action, key = true, actionError = onError) => {
      setBusy(true);
      setBusyKey(key);
      try {
        return await action();
      } catch (error) {
        if (actionError) {
          actionError(error);
          return null;
        }
        throw error;
      } finally {
        setBusy(false);
        setBusyKey(null);
      }
    }, [onError]);
    return { busy, busyKey, run };
  }

  // src/hooks/useNotice.js
  var import_element2 = __toESM(require_element());
  function useNotice() {
    const [notice, setNotice] = (0, import_element2.useState)(null);
    const dismissNotice = (0, import_element2.useCallback)(() => setNotice(null), []);
    const showSuccess = (0, import_element2.useCallback)(
      (text) => setNotice({ status: "success", text }),
      []
    );
    const showError = (0, import_element2.useCallback)(
      (error, fallback) => setNotice({
        status: "error",
        text: getErrorMessage(error, fallback)
      }),
      []
    );
    return { notice, setNotice, dismissNotice, showSuccess, showError };
  }

  // src/components/panels/BackupPanel.jsx
  function BackupPanel() {
    const [importJson, setImportJson] = (0, import_element3.useState)("");
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction();
    const doExport = () => run(
      async () => {
        const data = await fetchBackupExport();
        const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = `wp-superpowers-export-${Date.now()}.json`;
        link.click();
        URL.revokeObjectURL(url);
        showSuccess((0, import_i18n3.__)("Export downloaded.", "wp-superpowers"));
      },
      true,
      (caught) => showError(caught, (0, import_i18n3.__)("Could not download the export.", "wp-superpowers"))
    );
    const doImport = () => run(
      async () => {
        const next = await importBackup(JSON.parse(importJson));
        showSuccess((0, import_i18n3.sprintf)(
          /* translators: 1: imported posts, 2: imported settings */
          (0, import_i18n3.__)("Imported posts: %1$d, settings: %2$d", "wp-superpowers"),
          next.imported_posts,
          next.imported_settings
        ));
      },
      true,
      (caught) => showError(caught, (0, import_i18n3.__)("Invalid JSON or import failed.", "wp-superpowers"))
    );
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n3.__)("Exports posts/pages and Superpowers settings as JSON. This is not a full site backup.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components3.Button, { variant: "primary", onClick: doExport, isBusy: busy, disabled: busy }, (0, import_i18n3.__)("Download export", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("hr", null), /* @__PURE__ */ wp.element.createElement(import_components3.TextareaControl, { label: (0, import_i18n3.__)("Paste import JSON", "wp-superpowers"), value: importJson, onChange: setImportJson, rows: 8, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components3.Button, { variant: "secondary", onClick: doImport, isBusy: busy, disabled: busy || !importJson }, (0, import_i18n3.__)("Import", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/ContactFormsPanel.jsx
  var import_element5 = __toESM(require_element());
  var import_components4 = __toESM(require_components());
  var import_i18n4 = __toESM(require_i18n());

  // src/hooks/useAsyncResource.js
  var import_element4 = __toESM(require_element());
  function useAsyncResource(loader, dependencies = []) {
    const mounted = (0, import_element4.useRef)(false);
    const [data, setData] = (0, import_element4.useState)(null);
    const [loading, setLoading] = (0, import_element4.useState)(true);
    const [error, setError] = (0, import_element4.useState)(null);
    (0, import_element4.useEffect)(() => {
      mounted.current = true;
      return () => {
        mounted.current = false;
      };
    }, []);
    const reload = (0, import_element4.useCallback)(async () => {
      setLoading(true);
      setError(null);
      try {
        const next = await loader();
        if (mounted.current) {
          setData(next);
        }
        return next;
      } catch (caught) {
        if (mounted.current) {
          setError(getErrorMessage(caught));
        }
        return null;
      } finally {
        if (mounted.current) {
          setLoading(false);
        }
      }
    }, dependencies);
    (0, import_element4.useEffect)(() => {
      reload();
    }, [reload]);
    return { data, error, loading, reload, setData, setError };
  }

  // src/hooks/useEditableList.js
  function useEditableList(loader, resourceKey, dependencies = []) {
    var _a;
    const resource = useAsyncResource(loader, dependencies);
    const items = ((_a = resource.data) == null ? void 0 : _a[resourceKey]) || [];
    const setItems = (next) => resource.setData({
      ...resource.data || {},
      [resourceKey]: "function" === typeof next ? next(items) : next
    });
    const updateItem = (index, key, value) => setItems(items.map(
      (item, itemIndex) => itemIndex === index ? { ...item, [key]: value } : item
    ));
    const removeItem = (index) => setItems(items.filter((_, itemIndex) => itemIndex !== index));
    return { ...resource, items, removeItem, setItems, updateItem };
  }

  // src/components/panels/ContactFormsPanel.jsx
  function ContactFormsPanel() {
    var _a;
    const [tab, setTab] = (0, import_element5.useState)("forms");
    const { items: forms, setItems: setForms, updateItem: updateForm, loading, error } = useEditableList(fetchContactForms, "forms", []);
    const submissionsResource = useAsyncResource(
      () => "subs" === tab ? fetchContactSubmissions() : Promise.resolve({ submissions: [] }),
      [tab]
    );
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction();
    const submissions = ((_a = submissionsResource.data) == null ? void 0 : _a.submissions) || [];
    const save = () => run(
      async () => {
        const next = await saveContactForms(forms);
        setForms(next.forms || []);
        showSuccess((0, import_i18n4.__)("Forms saved.", "wp-superpowers"));
      },
      true,
      (caught) => showError(caught, (0, import_i18n4.__)("Could not save forms.", "wp-superpowers"))
    );
    const clear = () => run(
      async () => {
        await clearContactSubmissions();
        submissionsResource.setData({ submissions: [] });
      },
      true,
      (caught) => showError(caught, (0, import_i18n4.__)("Could not clear submissions.", "wp-superpowers"))
    );
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components4.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions", role: "tablist", "aria-label": (0, import_i18n4.__)("Contact form sections", "wp-superpowers") }, /* @__PURE__ */ wp.element.createElement(import_components4.Button, { role: "tab", "aria-selected": "forms" === tab, variant: "forms" === tab ? "primary" : "secondary", onClick: () => setTab("forms") }, (0, import_i18n4.__)("Forms", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components4.Button, { role: "tab", "aria-selected": "subs" === tab, variant: "subs" === tab ? "primary" : "secondary", onClick: () => setTab("subs") }, (0, import_i18n4.__)("Submissions", "wp-superpowers"))), "forms" === tab && /* @__PURE__ */ wp.element.createElement(wp.element.Fragment, null, forms.map((form, index) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: form.id || index }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components4.TextControl, { label: (0, import_i18n4.__)("Label", "wp-superpowers"), value: form.label || "", onChange: (value) => updateForm(index, "label", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components4.TextControl, { label: (0, import_i18n4.__)("Form ID (for shortcode)", "wp-superpowers"), value: form.id || "", onChange: (value) => updateForm(index, "id", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components4.TextControl, { label: (0, import_i18n4.__)("Recipient email", "wp-superpowers"), value: form.recipient || "", onChange: (value) => updateForm(index, "recipient", value), __nextHasNoMarginBottom: true })), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, /* @__PURE__ */ wp.element.createElement("code", null, `[wp_superpowers_contact_form id="${form.id}"]`)), /* @__PURE__ */ wp.element.createElement(import_components4.Button, { isDestructive: true, variant: "tertiary", onClick: () => setForms(forms.filter((_, formIndex) => formIndex !== index)) }, (0, import_i18n4.__)("Remove form", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components4.Button, { variant: "secondary", onClick: () => setForms([...forms, { id: `form-${Date.now()}`, label: (0, import_i18n4.__)("Contact", "wp-superpowers"), recipient: "", subject: "", success_message: (0, import_i18n4.__)("Thank you! Your message has been sent.", "wp-superpowers"), button_label: (0, import_i18n4.__)("Send", "wp-superpowers"), fields: [{ key: "name", label: (0, import_i18n4.__)("Name", "wp-superpowers"), type: "text", required: true }, { key: "email", label: (0, import_i18n4.__)("Email", "wp-superpowers"), type: "email", required: true }, { key: "message", label: (0, import_i18n4.__)("Message", "wp-superpowers"), type: "textarea", required: true }] }]) }, (0, import_i18n4.__)("Add form", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components4.Button, { variant: "primary", onClick: save, isBusy: busy, disabled: busy }, (0, import_i18n4.__)("Save forms", "wp-superpowers")))), "subs" === tab && /* @__PURE__ */ wp.element.createElement(wp.element.Fragment, null, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components4.Button, { isDestructive: true, variant: "tertiary", onClick: clear, isBusy: busy, disabled: busy }, (0, import_i18n4.__)("Clear submissions", "wp-superpowers"))), submissionsResource.loading ? /* @__PURE__ */ wp.element.createElement(import_components4.Spinner, null) : submissionsResource.error ? /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: submissionsResource.error }) : /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n4.__)("Form", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n4.__)("When", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n4.__)("Data", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("tbody", null, !submissions.length && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "3" }, (0, import_i18n4.__)("No submissions yet.", "wp-superpowers"))), submissions.map((submission, index) => /* @__PURE__ */ wp.element.createElement("tr", { key: index }, /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("code", null, submission.form_id)), /* @__PURE__ */ wp.element.createElement("td", null, submission.created), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("pre", { className: "wps-code" }, JSON.stringify(submission.values, null, 2))))))))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/CptPanel.jsx
  var import_components5 = __toESM(require_components());
  var import_i18n5 = __toESM(require_i18n());
  function CptPanel() {
    const { items: cpts, setItems, updateItem, removeItem, loading, error } = useEditableList(fetchCpts, "cpts", []);
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n5.__)("Could not save post types.", "wp-superpowers"))
    );
    const add = () => setItems([...cpts, { slug: "", label: "", singular: "", public: true, has_archive: false, show_in_rest: true, menu_icon: "dashicons-admin-post", supports: ["title", "editor"], taxonomies: [] }]);
    const save = () => run(async () => {
      const data = await saveCpts(cpts);
      setItems(data.cpts || []);
      showSuccess((0, import_i18n5.__)("Post types saved. You may need to visit Permalinks once.", "wp-superpowers"));
    });
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components5.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, cpts.map((cpt, index) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: cpt.slug || index }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components5.TextControl, { label: (0, import_i18n5.__)("Slug", "wp-superpowers"), value: cpt.slug || "", onChange: (value) => updateItem(index, "slug", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components5.TextControl, { label: (0, import_i18n5.__)("Plural label", "wp-superpowers"), value: cpt.label || "", onChange: (value) => updateItem(index, "label", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components5.TextControl, { label: (0, import_i18n5.__)("Singular label", "wp-superpowers"), value: cpt.singular || "", onChange: (value) => updateItem(index, "singular", value), __nextHasNoMarginBottom: true })), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components5.ToggleControl, { label: (0, import_i18n5.__)("Public", "wp-superpowers"), checked: !!cpt.public, onChange: (value) => updateItem(index, "public", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components5.ToggleControl, { label: (0, import_i18n5.__)("Has archive", "wp-superpowers"), checked: !!cpt.has_archive, onChange: (value) => updateItem(index, "has_archive", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components5.ToggleControl, { label: (0, import_i18n5.__)("Show in REST", "wp-superpowers"), checked: !!cpt.show_in_rest, onChange: (value) => updateItem(index, "show_in_rest", value), __nextHasNoMarginBottom: true })), /* @__PURE__ */ wp.element.createElement(import_components5.TextControl, { label: (0, import_i18n5.__)("Menu icon (dashicon)", "wp-superpowers"), value: cpt.menu_icon || "", onChange: (value) => updateItem(index, "menu_icon", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components5.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeItem(index) }, (0, import_i18n5.__)("Remove", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components5.Button, { variant: "secondary", onClick: add }, (0, import_i18n5.__)("Add post type", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components5.Button, { variant: "primary", onClick: save, isBusy: busy, disabled: busy }, (0, import_i18n5.__)("Save post types", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/DatabaseCleanupPanel.jsx
  var import_element6 = __toESM(require_element());
  var import_components6 = __toESM(require_components());
  var import_i18n6 = __toESM(require_i18n());
  function DatabaseCleanupPanel() {
    const [result, setResult] = (0, import_element6.useState)(null);
    const { notice, dismissNotice, showError } = useNotice();
    const { busy, run } = useBusyAction(
      (error) => showError(error, (0, import_i18n6.__)("Cleanup failed.", "wp-superpowers"))
    );
    const cleanup = () => {
      dismissNotice();
      run(async () => setResult(await runDatabaseCleanup()));
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", null, (0, import_i18n6.__)("Remove revisions, trashed posts, spam comments, expired transients, and orphaned post meta.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components6.Button, { variant: "primary", onClick: cleanup, disabled: busy, isBusy: busy }, (0, import_i18n6.__)("Run cleanup", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }), result && /* @__PURE__ */ wp.element.createElement("ul", { className: "wps-stats" }, /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n6.__)("Revisions:", "wp-superpowers"), " ", result.revisions), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n6.__)("Trashed posts:", "wp-superpowers"), " ", result.trashed), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n6.__)("Spam comments:", "wp-superpowers"), " ", result.spam), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n6.__)("Transients:", "wp-superpowers"), " ", result.transients), /* @__PURE__ */ wp.element.createElement("li", null, (0, import_i18n6.__)("Orphaned meta:", "wp-superpowers"), " ", result.orphaned_meta)));
  }

  // src/components/panels/ErrorLogPanel.jsx
  var import_components7 = __toESM(require_components());
  var import_i18n7 = __toESM(require_i18n());
  function ErrorLogPanel() {
    const { data, error, loading } = useAsyncResource(fetchErrorLog, []);
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components7.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (data == null ? void 0 : data.path) ? `${(0, import_i18n7.__)("Log file:", "wp-superpowers")} ${data.path}` : (0, import_i18n7.__)("No error log path configured (ini error_log).", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("pre", { className: "wps-code" }, ((data == null ? void 0 : data.lines) || []).join("\n") || (0, import_i18n7.__)("Log is empty.", "wp-superpowers")));
  }

  // src/components/panels/FieldGroupsPanel.jsx
  var import_components8 = __toESM(require_components());
  var import_i18n8 = __toESM(require_i18n());
  function FieldGroupsPanel() {
    const { items: groups, setItems, loading, error } = useEditableList(fetchFieldGroups, "groups", []);
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n8.__)("Could not save field groups.", "wp-superpowers"))
    );
    const updateGroup = (groupIndex, key, value) => setItems(groups.map((group, index) => index === groupIndex ? { ...group, [key]: value } : group));
    const updateField = (groupIndex, fieldIndex, key, value) => updateGroup(groupIndex, "fields", (groups[groupIndex].fields || []).map(
      (field, index) => index === fieldIndex ? { ...field, [key]: value } : field
    ));
    const addGroup = () => setItems([...groups, { id: `group-${Date.now()}`, label: (0, import_i18n8.__)("Custom Fields", "wp-superpowers"), post_types: ["post"], fields: [{ key: "field_1", label: (0, import_i18n8.__)("Field 1", "wp-superpowers"), type: "text", options: "" }] }]);
    const save = () => run(async () => {
      const data = await saveFieldGroups(groups);
      setItems(data.groups || []);
      showSuccess((0, import_i18n8.__)("Field groups saved.", "wp-superpowers"));
    });
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components8.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, groups.map((group, groupIndex) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: group.id || groupIndex }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components8.TextControl, { label: (0, import_i18n8.__)("Group label", "wp-superpowers"), value: group.label || "", onChange: (value) => updateGroup(groupIndex, "label", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components8.TextControl, { label: (0, import_i18n8.__)("Post types (comma-separated)", "wp-superpowers"), value: (group.post_types || []).join(","), onChange: (value) => updateGroup(groupIndex, "post_types", value.split(",").map((item) => item.trim()).filter(Boolean)), __nextHasNoMarginBottom: true })), (group.fields || []).map((field, fieldIndex) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row", key: field.key || fieldIndex }, /* @__PURE__ */ wp.element.createElement(import_components8.TextControl, { label: (0, import_i18n8.__)("Key", "wp-superpowers"), value: field.key || "", onChange: (value) => updateField(groupIndex, fieldIndex, "key", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components8.TextControl, { label: (0, import_i18n8.__)("Label", "wp-superpowers"), value: field.label || "", onChange: (value) => updateField(groupIndex, fieldIndex, "label", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components8.SelectControl, { label: (0, import_i18n8.__)("Type", "wp-superpowers"), value: field.type, options: [
      { label: (0, import_i18n8.__)("Text", "wp-superpowers"), value: "text" },
      { label: (0, import_i18n8.__)("Textarea", "wp-superpowers"), value: "textarea" },
      { label: (0, import_i18n8.__)("Number", "wp-superpowers"), value: "number" },
      { label: (0, import_i18n8.__)("URL", "wp-superpowers"), value: "url" },
      { label: (0, import_i18n8.__)("Image URL", "wp-superpowers"), value: "image" },
      { label: (0, import_i18n8.__)("True/False", "wp-superpowers"), value: "true_false" },
      { label: (0, import_i18n8.__)("Select", "wp-superpowers"), value: "select" }
    ], onChange: (value) => updateField(groupIndex, fieldIndex, "type", value), __nextHasNoMarginBottom: true }), "select" === field.type && /* @__PURE__ */ wp.element.createElement(import_components8.TextareaControl, { label: (0, import_i18n8.__)("Options (one per line)", "wp-superpowers"), value: field.options || "", onChange: (value) => updateField(groupIndex, fieldIndex, "options", value), __nextHasNoMarginBottom: true }))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components8.Button, { variant: "secondary", onClick: () => updateGroup(groupIndex, "fields", [...group.fields || [], { key: `field_${Date.now()}`, label: (0, import_i18n8.__)("New field", "wp-superpowers"), type: "text", options: "" }]) }, (0, import_i18n8.__)("Add field", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components8.Button, { isDestructive: true, variant: "tertiary", onClick: () => setItems(groups.filter((_, index) => index !== groupIndex)) }, (0, import_i18n8.__)("Remove group", "wp-superpowers"))))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components8.Button, { variant: "secondary", onClick: addGroup }, (0, import_i18n8.__)("Add group", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components8.Button, { variant: "primary", onClick: save, isBusy: busy, disabled: busy }, (0, import_i18n8.__)("Save field groups", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/MediaOrganizerPanel.jsx
  var import_element7 = __toESM(require_element());
  var import_components9 = __toESM(require_components());
  var import_i18n9 = __toESM(require_i18n());
  function MediaOrganizerPanel() {
    const [tab, setTab] = (0, import_element7.useState)("alt");
    const [altItems, setAltItems] = (0, import_element7.useState)([]);
    const [altValues, setAltValues] = (0, import_element7.useState)({});
    const [unused, setUnused] = (0, import_element7.useState)([]);
    const [loading, setLoading] = (0, import_element7.useState)(false);
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, busyKey: busyId, run } = useBusyAction(
      (error) => showError(error, (0, import_i18n9.__)("Could not update media.", "wp-superpowers"))
    );
    (0, import_element7.useEffect)(() => {
      let active = true;
      if ("replace" === tab) {
        return () => {
          active = false;
        };
      }
      setLoading(true);
      dismissNotice();
      const request = "alt" === tab ? fetchMediaAltText() : fetchMediaUnused();
      request.then((data) => {
        if (!active) {
          return;
        }
        if ("alt" === tab) {
          const items = data.items || [];
          setAltItems(items);
          setAltValues(Object.fromEntries(items.map((item) => [item.id, item.alt || ""])));
        } else {
          setUnused(data.items || []);
        }
      }).catch((error) => {
        if (active) {
          showError(error, (0, import_i18n9.__)("Could not load media.", "wp-superpowers"));
        }
      }).finally(() => {
        if (active) {
          setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }, [tab, dismissNotice, showError]);
    const saveAlt = (id) => run(
      async () => {
        await saveMediaAltText(id, altValues[id] || "");
        setAltItems((current) => current.filter((item) => item.id !== id));
        showSuccess((0, import_i18n9.__)("Alt text saved.", "wp-superpowers"));
      },
      id,
      (error) => showError(error, (0, import_i18n9.__)("Could not save alt text.", "wp-superpowers"))
    );
    const removeUnused = (id) => {
      if (!window.confirm((0, import_i18n9.__)("Permanently delete this file?", "wp-superpowers"))) {
        return;
      }
      run(
        async () => {
          await deleteMediaUnused(id);
          setUnused((current) => current.filter((item) => item.id !== id));
          showSuccess((0, import_i18n9.__)("Media file deleted.", "wp-superpowers"));
        },
        id,
        (error) => showError(error, (0, import_i18n9.__)("Could not delete the media file.", "wp-superpowers"))
      );
    };
    const setActiveTab = (next) => setTab(next);
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n9.__)("Manage unlimited folders from Media \u2192 Library (sidebar on List & Grid views). Use the tools below for cleanup.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions", role: "tablist", "aria-label": (0, import_i18n9.__)("Media organizer tools", "wp-superpowers") }, [
      ["alt", (0, import_i18n9.__)("Missing alt text", "wp-superpowers")],
      ["unused", (0, import_i18n9.__)("Unused media", "wp-superpowers")],
      ["replace", (0, import_i18n9.__)("Replace", "wp-superpowers")]
    ].map(([id, label]) => /* @__PURE__ */ wp.element.createElement(
      import_components9.Button,
      {
        key: id,
        role: "tab",
        "aria-selected": id === tab,
        variant: id === tab ? "primary" : "secondary",
        onClick: () => setActiveTab(id)
      },
      label
    ))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }), loading && /* @__PURE__ */ wp.element.createElement(import_components9.Spinner, null), !loading && "alt" === tab && /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n9.__)("Preview", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n9.__)("Title", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n9.__)("Alt text", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, /* @__PURE__ */ wp.element.createElement("span", { className: "screen-reader-text" }, (0, import_i18n9.__)("Actions", "wp-superpowers"))))), /* @__PURE__ */ wp.element.createElement("tbody", null, !altItems.length && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "4" }, (0, import_i18n9.__)("No images missing alt text.", "wp-superpowers"))), altItems.map((item) => /* @__PURE__ */ wp.element.createElement("tr", { key: item.id }, /* @__PURE__ */ wp.element.createElement("td", null, item.thumb && /* @__PURE__ */ wp.element.createElement("img", { src: item.thumb, alt: "", width: "48", height: "48" })), /* @__PURE__ */ wp.element.createElement("td", null, item.title), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement(import_components9.TextControl, { label: (0, import_i18n9.__)("Alt text", "wp-superpowers"), hideLabelFromVision: true, value: altValues[item.id] || "", onChange: (value) => setAltValues((current) => ({ ...current, [item.id]: value })), __nextHasNoMarginBottom: true })), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement(import_components9.Button, { variant: "secondary", onClick: () => saveAlt(item.id), isBusy: busyId === item.id, disabled: busy }, (0, import_i18n9.__)("Save", "wp-superpowers")))))))), !loading && "unused" === tab && /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n9.__)("Preview", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n9.__)("Title", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n9.__)("MIME", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, /* @__PURE__ */ wp.element.createElement("span", { className: "screen-reader-text" }, (0, import_i18n9.__)("Actions", "wp-superpowers"))))), /* @__PURE__ */ wp.element.createElement("tbody", null, !unused.length && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "4" }, (0, import_i18n9.__)("No unused media found (scanned recent attachments).", "wp-superpowers"))), unused.map((item) => /* @__PURE__ */ wp.element.createElement("tr", { key: item.id }, /* @__PURE__ */ wp.element.createElement("td", null, item.thumb && /* @__PURE__ */ wp.element.createElement("img", { src: item.thumb, alt: "", width: "48", height: "48" })), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("a", { href: item.url, target: "_blank", rel: "noreferrer" }, item.title)), /* @__PURE__ */ wp.element.createElement("td", null, item.mime), /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement(import_components9.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeUnused(item.id), isBusy: busyId === item.id, disabled: busy }, (0, import_i18n9.__)("Delete", "wp-superpowers")))))))), "replace" === tab && /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n9.__)("Open any attachment in Media \u2192 Library \u2192 Edit, then use the \u201CReplace file\u201D box in the Publish panel. The attachment ID and URL stay the same.", "wp-superpowers")));
  }

  // src/components/panels/MenuEditorPanel.jsx
  var import_element8 = __toESM(require_element());
  var import_components10 = __toESM(require_components());
  var import_i18n10 = __toESM(require_i18n());
  function MenuEditorPanel() {
    const { data, error, loading, setData } = useAsyncResource(fetchMenuEditor, []);
    const [role, setRole] = (0, import_element8.useState)("editor");
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n10.__)("Could not save menu visibility.", "wp-superpowers"))
    );
    const items = (data == null ? void 0 : data.items) || [];
    const config2 = (data == null ? void 0 : data.config) || {};
    const hidden = config2[role] || [];
    const setConfig = (next) => setData({ ...data || {}, config: next });
    const toggle = (slug) => {
      const next = new Set(hidden);
      next.has(slug) ? next.delete(slug) : next.add(slug);
      setConfig({ ...config2, [role]: Array.from(next) });
    };
    const save = () => run(async () => {
      const next = await saveMenuEditor(config2);
      setConfig(next.config || {});
      showSuccess((0, import_i18n10.__)("Menu visibility saved.", "wp-superpowers"));
    });
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components10.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement(import_components10.SelectControl, { label: (0, import_i18n10.__)("Role", "wp-superpowers"), value: role, options: [
      { label: (0, import_i18n10.__)("Editor", "wp-superpowers"), value: "editor" },
      { label: (0, import_i18n10.__)("Author", "wp-superpowers"), value: "author" },
      { label: (0, import_i18n10.__)("Contributor", "wp-superpowers"), value: "contributor" },
      { label: (0, import_i18n10.__)("Subscriber", "wp-superpowers"), value: "subscriber" },
      { label: (0, import_i18n10.__)("Administrator", "wp-superpowers"), value: "administrator" }
    ], onChange: setRole, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n10.__)("Check menu items to hide for the selected role.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("ul", { className: "wps-checklist" }, items.map((item) => /* @__PURE__ */ wp.element.createElement("li", { key: item.slug }, /* @__PURE__ */ wp.element.createElement("label", null, /* @__PURE__ */ wp.element.createElement("input", { type: "checkbox", checked: hidden.includes(item.slug), onChange: () => toggle(item.slug) }), " ", item.title || item.slug, " ", /* @__PURE__ */ wp.element.createElement("code", { className: "wps-slug" }, item.slug))))), /* @__PURE__ */ wp.element.createElement(import_components10.Button, { variant: "primary", onClick: save, isBusy: busy, disabled: busy }, (0, import_i18n10.__)("Save menu visibility", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/NotFoundPanel.jsx
  var import_components11 = __toESM(require_components());
  var import_i18n11 = __toESM(require_i18n());
  function NotFoundPanel() {
    const { data, error, loading, reload, setData } = useAsyncResource(fetch404Log, []);
    const { notice, dismissNotice, showError } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n11.__)("Could not clear the 404 log.", "wp-superpowers"))
    );
    const clear = () => run(async () => {
      await clear404Log();
      setData({ ...data || {}, log: [] });
    });
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components11.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    const log = (data == null ? void 0 : data.log) || [];
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components11.Button, { variant: "secondary", onClick: reload }, (0, import_i18n11.__)("Refresh", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components11.Button, { isDestructive: true, variant: "tertiary", onClick: clear, disabled: busy, isBusy: busy }, (0, import_i18n11.__)("Clear log", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n11.__)("URL", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n11.__)("Hits", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n11.__)("Last seen", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("tbody", null, !log.length && /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("td", { colSpan: "3" }, (0, import_i18n11.__)("No 404s logged yet.", "wp-superpowers"))), log.map((row) => /* @__PURE__ */ wp.element.createElement("tr", { key: row.url }, /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("code", null, row.url)), /* @__PURE__ */ wp.element.createElement("td", null, row.count), /* @__PURE__ */ wp.element.createElement("td", null, row.last_seen)))))));
  }

  // src/components/panels/RedirectsPanel.jsx
  var import_components12 = __toESM(require_components());
  var import_i18n12 = __toESM(require_i18n());
  function RedirectsPanel() {
    const { data, error, loading, setData } = useAsyncResource(fetchRedirects, []);
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n12.__)("Could not save redirects.", "wp-superpowers"))
    );
    const rows = (data == null ? void 0 : data.redirects) || [];
    const setRows = (redirects) => setData({ ...data || {}, redirects });
    const updateRow = (index, key, value) => setRows(rows.map((row, rowIndex) => rowIndex === index ? { ...row, [key]: value } : row));
    const save = () => {
      dismissNotice();
      run(async () => {
        const next = await saveRedirects(rows);
        setRows(next.redirects || []);
        showSuccess((0, import_i18n12.__)("Redirects saved.", "wp-superpowers"));
      });
    };
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components12.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, rows.map((row, index) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row", key: index }, /* @__PURE__ */ wp.element.createElement(import_components12.TextControl, { label: (0, import_i18n12.__)("From path", "wp-superpowers"), value: row.from || "", onChange: (value) => updateRow(index, "from", value), placeholder: "/old-page", __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components12.TextControl, { label: (0, import_i18n12.__)("To URL", "wp-superpowers"), value: row.to || "", onChange: (value) => updateRow(index, "to", value), placeholder: "https://example.com/new", __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components12.SelectControl, { label: (0, import_i18n12.__)("Status", "wp-superpowers"), value: String(row.status || 301), options: [301, 302, 307, 308].map((status) => ({ label: String(status), value: String(status) })), onChange: (value) => updateRow(index, "status", Number.parseInt(value, 10)), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components12.Button, { isDestructive: true, variant: "tertiary", onClick: () => setRows(rows.filter((_, rowIndex) => rowIndex !== index)) }, (0, import_i18n12.__)("Remove", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components12.Button, { variant: "secondary", onClick: () => setRows([...rows, { from: "", to: "", status: 301 }]) }, (0, import_i18n12.__)("Add redirect", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components12.Button, { variant: "primary", onClick: save, isBusy: busy, disabled: busy }, (0, import_i18n12.__)("Save redirects", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/RestRoutesPanel.jsx
  var import_element9 = __toESM(require_element());
  var import_components13 = __toESM(require_components());
  var import_i18n13 = __toESM(require_i18n());
  function RestRoutesPanel() {
    const [filter, setFilter] = (0, import_element9.useState)("");
    const { data, error, loading } = useAsyncResource(fetchRestRoutes, []);
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components13.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    const filtered = ((data == null ? void 0 : data.routes) || []).filter(
      (route) => route.route.toLowerCase().includes(filter.toLowerCase())
    );
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement(import_components13.TextControl, { label: (0, import_i18n13.__)("Filter routes", "wp-superpowers"), value: filter, onChange: setFilter, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-table-wrap" }, /* @__PURE__ */ wp.element.createElement("table", { className: "wps-table" }, /* @__PURE__ */ wp.element.createElement("thead", null, /* @__PURE__ */ wp.element.createElement("tr", null, /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n13.__)("Route", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("th", null, (0, import_i18n13.__)("Methods", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("tbody", null, filtered.slice(0, 100).map((route) => /* @__PURE__ */ wp.element.createElement("tr", { key: route.route }, /* @__PURE__ */ wp.element.createElement("td", null, /* @__PURE__ */ wp.element.createElement("code", null, route.route)), /* @__PURE__ */ wp.element.createElement("td", null, (route.methods || []).join(", "))))))));
  }

  // src/components/panels/RolesPanel.jsx
  var import_element10 = __toESM(require_element());
  var import_components14 = __toESM(require_components());
  var import_i18n14 = __toESM(require_i18n());
  function RolesPanel() {
    var _a;
    const { data, error, loading, setData } = useAsyncResource(fetchRoles, []);
    const [selected, setSelected] = (0, import_element10.useState)("");
    const [newSlug, setNewSlug] = (0, import_element10.useState)("");
    const [newName, setNewName] = (0, import_element10.useState)("");
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n14.__)("Could not update roles.", "wp-superpowers"))
    );
    const roles = (data == null ? void 0 : data.roles) || [];
    const caps = (data == null ? void 0 : data.capabilities) || [];
    const selectedSlug = selected || ((_a = roles[0]) == null ? void 0 : _a.slug) || "";
    const role = roles.find((item) => item.slug === selectedSlug);
    const roleCaps = new Set((role == null ? void 0 : role.capabilities) || []);
    const apply = (next) => setData({ roles: next.roles || [], capabilities: next.capabilities || caps });
    const save = (payload, success) => run(async () => {
      const next = await saveRoles(payload);
      apply(next);
      showSuccess(success);
      return next;
    });
    const toggleCap = (cap) => {
      const next = new Set(roleCaps);
      next.has(cap) ? next.delete(cap) : next.add(cap);
      setData({ ...data || {}, roles: roles.map((item) => item.slug === selectedSlug ? { ...item, capabilities: Array.from(next) } : item) });
    };
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components14.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components14.SelectControl, { label: (0, import_i18n14.__)("Role", "wp-superpowers"), value: selectedSlug, options: roles.map((item) => ({ label: item.name, value: item.slug })), onChange: setSelected, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components14.Button, { variant: "primary", onClick: () => save({ action: "set_caps", slug: selectedSlug, capabilities: Array.from(roleCaps) }, (0, import_i18n14.__)("Capabilities saved.", "wp-superpowers")), isBusy: busy, disabled: busy || !selectedSlug }, (0, import_i18n14.__)("Save capabilities", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components14.Button, { isDestructive: true, variant: "tertiary", disabled: busy || !selectedSlug, onClick: async () => {
      var _a2, _b;
      if (window.confirm((0, import_i18n14.__)("Remove this custom role?", "wp-superpowers"))) {
        const next = await save({ action: "remove_role", slug: selectedSlug }, (0, import_i18n14.__)("Role removed.", "wp-superpowers"));
        setSelected(((_b = (_a2 = next == null ? void 0 : next.roles) == null ? void 0 : _a2[0]) == null ? void 0 : _b.slug) || "");
      }
    } }, (0, import_i18n14.__)("Remove role", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement("ul", { className: "wps-checklist", style: { maxHeight: 240, overflow: "auto" } }, caps.map((cap) => /* @__PURE__ */ wp.element.createElement("li", { key: cap }, /* @__PURE__ */ wp.element.createElement("label", null, /* @__PURE__ */ wp.element.createElement("input", { type: "checkbox", checked: roleCaps.has(cap), onChange: () => toggleCap(cap) }), " ", /* @__PURE__ */ wp.element.createElement("code", null, cap))))), /* @__PURE__ */ wp.element.createElement("hr", null), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components14.TextControl, { label: (0, import_i18n14.__)("New role slug", "wp-superpowers"), value: newSlug, onChange: setNewSlug, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components14.TextControl, { label: (0, import_i18n14.__)("New role name", "wp-superpowers"), value: newName, onChange: setNewName, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components14.Button, { variant: "secondary", disabled: busy || !newSlug || !newName, onClick: async () => {
      const next = await save({ action: "add_role", slug: newSlug, name: newName }, (0, import_i18n14.__)("Role added.", "wp-superpowers"));
      if (next) {
        setSelected(newSlug);
        setNewSlug("");
        setNewName("");
      }
    } }, (0, import_i18n14.__)("Add role", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/SmtpTestPanel.jsx
  var import_element11 = __toESM(require_element());
  var import_components15 = __toESM(require_components());
  var import_i18n15 = __toESM(require_i18n());
  function SmtpTestPanel() {
    const [to, setTo] = (0, import_element11.useState)("");
    const { notice, dismissNotice, showError, setNotice } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n15.__)("Could not send the test email.", "wp-superpowers"))
    );
    const send = () => {
      dismissNotice();
      run(async () => {
        const data = await sendSmtpTest(to || void 0);
        setNotice({
          status: data.sent ? "success" : "error",
          text: data.sent ? (0, import_i18n15.sprintf)((0, import_i18n15.__)("Test email sent to %s.", "wp-superpowers"), data.to) : (0, import_i18n15.__)("Failed to send test email. Check SMTP settings.", "wp-superpowers")
        });
      });
    };
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n15.__)("Save SMTP settings above, then send a test email.", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components15.TextControl, { label: (0, import_i18n15.__)("Test recipient (optional)", "wp-superpowers"), value: to, onChange: setTo, placeholder: (0, import_i18n15.__)("Defaults to admin email", "wp-superpowers"), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components15.Button, { variant: "primary", onClick: send, isBusy: busy, disabled: busy }, (0, import_i18n15.__)("Send test email", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/SnippetsPanel.jsx
  var import_components16 = __toESM(require_components());
  var import_i18n16 = __toESM(require_i18n());
  function SnippetsPanel() {
    const { items: snippets, setItems, updateItem, removeItem, loading, error } = useEditableList(fetchSnippets, "snippets", []);
    const { notice, dismissNotice, showError, showSuccess } = useNotice();
    const { busy, run } = useBusyAction(
      (caught) => showError(caught, (0, import_i18n16.__)("Could not save snippets.", "wp-superpowers"))
    );
    const add = () => setItems([...snippets, { id: `snippet-${Date.now()}`, title: "", code: "", type: "php", active: false, run: "everywhere" }]);
    const save = () => run(async () => {
      const data = await saveSnippets(snippets);
      setItems(data.snippets || []);
      showSuccess((0, import_i18n16.__)("Snippets saved.", "wp-superpowers"));
    });
    if (loading) {
      return /* @__PURE__ */ wp.element.createElement(import_components16.Spinner, null);
    }
    if (error) {
      return /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error });
    }
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-panel" }, snippets.map((snippet, index) => /* @__PURE__ */ wp.element.createElement("div", { className: "wps-snippet", key: snippet.id || index }, /* @__PURE__ */ wp.element.createElement(import_components16.TextControl, { label: (0, import_i18n16.__)("Title", "wp-superpowers"), value: snippet.title || "", onChange: (value) => updateItem(index, "title", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-row" }, /* @__PURE__ */ wp.element.createElement(import_components16.SelectControl, { label: (0, import_i18n16.__)("Type", "wp-superpowers"), value: snippet.type, options: [{ label: (0, import_i18n16.__)("PHP", "wp-superpowers"), value: "php" }, { label: (0, import_i18n16.__)("CSS", "wp-superpowers"), value: "css" }, { label: (0, import_i18n16.__)("JS", "wp-superpowers"), value: "js" }], onChange: (value) => updateItem(index, "type", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components16.SelectControl, { label: (0, import_i18n16.__)("Run on", "wp-superpowers"), value: snippet.run, options: [{ label: (0, import_i18n16.__)("Everywhere", "wp-superpowers"), value: "everywhere" }, { label: (0, import_i18n16.__)("Frontend", "wp-superpowers"), value: "frontend" }, { label: (0, import_i18n16.__)("Admin", "wp-superpowers"), value: "admin" }], onChange: (value) => updateItem(index, "run", value), __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components16.ToggleControl, { label: (0, import_i18n16.__)("Active", "wp-superpowers"), checked: !!snippet.active, onChange: (value) => updateItem(index, "active", value), __nextHasNoMarginBottom: true })), /* @__PURE__ */ wp.element.createElement(import_components16.TextareaControl, { label: (0, import_i18n16.__)("Code", "wp-superpowers"), value: snippet.code || "", onChange: (value) => updateItem(index, "code", value), rows: 6, __nextHasNoMarginBottom: true }), /* @__PURE__ */ wp.element.createElement(import_components16.Button, { isDestructive: true, variant: "tertiary", onClick: () => removeItem(index) }, (0, import_i18n16.__)("Remove snippet", "wp-superpowers")))), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-actions" }, /* @__PURE__ */ wp.element.createElement(import_components16.Button, { variant: "secondary", onClick: add }, (0, import_i18n16.__)("Add snippet", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components16.Button, { variant: "primary", onClick: save, isBusy: busy, disabled: busy }, (0, import_i18n16.__)("Save snippets", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice, onRemove: dismissNotice }));
  }

  // src/components/panels/index.js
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

  // src/components/ModuleCard.jsx
  function ModuleCard({ module, onUpdated }) {
    const [enabled, setEnabled] = (0, import_element12.useState)(module.enabled);
    const [settings, setSettings] = (0, import_element12.useState)(module.settings || {});
    const [open, setOpen] = (0, import_element12.useState)(false);
    const [busy, setBusy] = (0, import_element12.useState)(false);
    const [error, setError] = (0, import_element12.useState)(null);
    (0, import_element12.useEffect)(() => {
      setEnabled(module.enabled);
      setSettings(module.settings || {});
    }, [module.enabled, module.settings]);
    const hasSchema = !!module.schema && Object.keys(module.schema).length > 0;
    const ActionPanel = ACTION_PANELS[module.id];
    const hasExtras = hasSchema || !!ActionPanel;
    const toggle = async (next) => {
      const previous = enabled;
      setBusy(true);
      setError(null);
      setEnabled(next);
      try {
        onUpdated(await updateModule(module.id, { enabled: next }));
      } catch (caught) {
        setEnabled(previous);
        setError(getErrorMessage(caught, (0, import_i18n17.__)("Could not update module.", "wp-superpowers")));
      } finally {
        setBusy(false);
      }
    };
    const saveSettings = async () => {
      setBusy(true);
      setError(null);
      try {
        const updated = await updateModule(module.id, { settings });
        setSettings(updated.settings || settings);
        onUpdated(updated);
      } catch (caught) {
        setError(getErrorMessage(caught, (0, import_i18n17.__)("Could not save settings.", "wp-superpowers")));
      } finally {
        setBusy(false);
      }
    };
    const resetSettings = async () => {
      if (!window.confirm((0, import_i18n17.__)("Reset this module\u2019s settings to defaults? The On/Off toggle will not change.", "wp-superpowers"))) {
        return;
      }
      setBusy(true);
      setError(null);
      try {
        const updated = await resetModuleSettings(module.id);
        setSettings(updated.settings || {});
        onUpdated(updated);
      } catch (caught) {
        setError(getErrorMessage(caught, (0, import_i18n17.__)("Could not reset settings.", "wp-superpowers")));
      } finally {
        setBusy(false);
      }
    };
    return /* @__PURE__ */ wp.element.createElement(wp.element.Fragment, null, /* @__PURE__ */ wp.element.createElement(import_components17.Card, { className: `wps-card ${enabled ? "is-enabled" : ""}` }, /* @__PURE__ */ wp.element.createElement(import_components17.CardHeader, null, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-card__header" }, /* @__PURE__ */ wp.element.createElement("div", null, /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-card__title" }, module.name), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-card__desc" }, module.description)), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-card__toggle" }, /* @__PURE__ */ wp.element.createElement(import_components17.ToggleControl, { label: enabled ? (0, import_i18n17.__)("On", "wp-superpowers") : (0, import_i18n17.__)("Off", "wp-superpowers"), checked: enabled, onChange: toggle, disabled: busy, __nextHasNoMarginBottom: true }), !open && /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error })))), hasExtras && /* @__PURE__ */ wp.element.createElement(import_components17.CardBody, null, /* @__PURE__ */ wp.element.createElement(
      import_components17.Button,
      {
        variant: "secondary",
        isSmall: true,
        onClick: () => {
          setError(null);
          setOpen(true);
        },
        className: "wps-card__toggle-settings",
        "aria-haspopup": "dialog"
      },
      (0, import_i18n17.__)("Configure", "wp-superpowers")
    ))), open && /* @__PURE__ */ wp.element.createElement(import_components17.Modal, { title: module.name, onRequestClose: () => setOpen(false), className: "wps-modal" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-modal__body" }, module.description && /* @__PURE__ */ wp.element.createElement("p", { className: "wps-modal__desc" }, module.description), hasSchema && /* @__PURE__ */ wp.element.createElement("section", { className: "wps-modal-section" }, ActionPanel && /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-modal-section__title" }, (0, import_i18n17.__)("Settings", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(
      SettingsFields,
      {
        schema: module.schema,
        settings,
        onChange: (key, value) => setSettings((current) => ({ ...current, [key]: value }))
      }
    ), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-modal__footer" }, /* @__PURE__ */ wp.element.createElement(import_components17.Button, { variant: "primary", onClick: saveSettings, isBusy: busy, disabled: busy }, (0, import_i18n17.__)("Save settings", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement(import_components17.Button, { variant: "secondary", onClick: resetSettings, disabled: busy }, (0, import_i18n17.__)("Reset to default", "wp-superpowers")))), ActionPanel && /* @__PURE__ */ wp.element.createElement("section", { className: "wps-modal-section" }, hasSchema && /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-modal-section__title" }, (0, import_i18n17.__)("Tools", "wp-superpowers")), enabled ? /* @__PURE__ */ wp.element.createElement(ActionPanel, null) : /* @__PURE__ */ wp.element.createElement("p", { className: "wps-muted" }, (0, import_i18n17.__)("Enable this module to use its tools.", "wp-superpowers"))), /* @__PURE__ */ wp.element.createElement(NoticeBanner, { notice: error }))));
  }

  // src/App.jsx
  var config = window.wpSuperpowers || {};
  function App() {
    const [modules, setModules] = (0, import_element13.useState)([]);
    const [categories, setCategories] = (0, import_element13.useState)(config.categories || {});
    const [active, setActive] = (0, import_element13.useState)("all");
    const [search, setSearch] = (0, import_element13.useState)("");
    const [loading, setLoading] = (0, import_element13.useState)(true);
    const [error, setError] = (0, import_element13.useState)(null);
    (0, import_element13.useEffect)(() => {
      fetchModules().then((data) => {
        setModules(data.modules || []);
        if (data.categories) {
          setCategories(data.categories);
        }
      }).catch((e) => {
        setError(e.message || (0, import_i18n18.__)("Failed to load modules.", "wp-superpowers"));
      }).finally(() => setLoading(false));
    }, []);
    const onUpdated = (updated) => {
      setModules(
        (prev) => prev.map((m) => m.id === updated.id ? { ...m, ...updated } : m)
      );
    };
    const { counts, enabledCounts } = (0, import_element13.useMemo)(() => {
      const totals = { all: modules.length };
      const enabled = { all: 0 };
      Object.keys(categories).forEach((id) => {
        totals[id] = 0;
        enabled[id] = 0;
      });
      modules.forEach((module) => {
        if (module.enabled) {
          enabled.all += 1;
        }
        if (Object.prototype.hasOwnProperty.call(totals, module.category)) {
          totals[module.category] += 1;
          if (module.enabled) {
            enabled[module.category] += 1;
          }
        }
      });
      return { counts: totals, enabledCounts: enabled };
    }, [modules, categories]);
    const searchQuery = search.trim().toLowerCase();
    const isSearching = searchQuery.length > 0;
    const filtered = (0, import_element13.useMemo)(() => {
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
    const groups = (0, import_element13.useMemo)(() => {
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
      label: (0, import_i18n18.__)("All modules", "wp-superpowers"),
      description: (0, import_i18n18.__)("Browse every module across all categories.", "wp-superpowers")
    } : categories[active] || { label: active, description: "" };
    const toolbarTitle = isSearching ? (0, import_i18n18.__)("Search results", "wp-superpowers") : activeMeta.label;
    const toolbarDescription = isSearching ? (0, import_i18n18.sprintf)(
      /* translators: %s: search query */
      (0, import_i18n18.__)("Showing modules matching \u201C%s\u201D.", "wp-superpowers"),
      search.trim()
    ) : activeMeta.description;
    const enabledCount = enabledCounts.all || 0;
    return /* @__PURE__ */ wp.element.createElement("div", { className: "wps-app" }, loading && /* @__PURE__ */ wp.element.createElement("div", { className: "wps-loading" }, /* @__PURE__ */ wp.element.createElement(import_components18.Spinner, null)), error && /* @__PURE__ */ wp.element.createElement(import_components18.Notice, { status: "error", isDismissible: false }, error), !loading && !error && /* @__PURE__ */ wp.element.createElement("div", { className: "wps-shell" }, /* @__PURE__ */ wp.element.createElement("aside", { className: "wps-sidebar" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-brand" }, /* @__PURE__ */ wp.element.createElement("div", { className: "wps-brand__badge" }, (0, import_i18n18.__)("WP Superpowers", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("h1", { className: "wps-brand__title" }, (0, import_i18n18.__)("WP Superpowers", "wp-superpowers")), /* @__PURE__ */ wp.element.createElement("p", { className: "wps-brand__meta" }, (0, import_i18n18.sprintf)(
      /* translators: 1: enabled count, 2: total, 3: version */
      (0, import_i18n18.__)("%1$d of %2$d enabled \xB7 v%3$s", "wp-superpowers"),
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
      import_components18.TextControl,
      {
        type: "search",
        label: (0, import_i18n18.__)("Search modules", "wp-superpowers"),
        hideLabelFromVision: true,
        placeholder: (0, import_i18n18.__)("Search modules\u2026", "wp-superpowers"),
        value: search,
        onChange: setSearch,
        __nextHasNoMarginBottom: true,
        __next40pxDefaultSize: true
      }
    ))), filtered.length === 0 ? /* @__PURE__ */ wp.element.createElement("p", { className: "wps-empty" }, isSearching ? (0, import_i18n18.__)("No modules match your search.", "wp-superpowers") : (0, import_i18n18.__)("No modules in this category.", "wp-superpowers")) : groups.map((group) => /* @__PURE__ */ wp.element.createElement("section", { key: group.id, className: "wps-group" }, group.label && /* @__PURE__ */ wp.element.createElement("h3", { className: "wps-group-heading" }, group.label), /* @__PURE__ */ wp.element.createElement("div", { className: "wps-grid" }, group.modules.map((module) => /* @__PURE__ */ wp.element.createElement(
      ModuleCard,
      {
        key: module.id,
        module,
        onUpdated
      }
    ))))))));
  }

  // src/index.js
  var rootEl = document.getElementById("wp-superpowers-root");
  if (rootEl) {
    if (typeof import_element14.createRoot === "function") {
      (0, import_element14.createRoot)(rootEl).render(/* @__PURE__ */ wp.element.createElement(App, null));
    } else {
      (0, import_element14.render)(/* @__PURE__ */ wp.element.createElement(App, null), rootEl);
    }
  }
})();
//# sourceMappingURL=index.js.map
