(() => {
  // src/media-organizer/api.js
  var config = {};
  function apiErrorMessage(error) {
    var _a;
    if (!error) {
      return "Request failed.";
    }
    return error.message || ((_a = error.data) == null ? void 0 : _a.message) || error.code || "Request failed.";
  }
  function configureApi(nextConfig) {
    var _a;
    config = nextConfig || {};
    const apiFetch = (_a = window.wp) == null ? void 0 : _a.apiFetch;
    if (!apiFetch || configureApi.done) {
      return;
    }
    configureApi.done = true;
    if (config.nonce && apiFetch.createNonceMiddleware) {
      apiFetch.use(apiFetch.createNonceMiddleware(config.nonce));
    }
    if (config.restUrl && apiFetch.createRootURLMiddleware) {
      const root = String(config.restUrl).replace(/wp-superpowers\/v1\/?$/, "");
      if (root) {
        apiFetch.use(apiFetch.createRootURLMiddleware(root));
      }
    }
  }
  function api(path, method = "GET", body) {
    var _a;
    const isFormData = "undefined" !== typeof FormData && body instanceof FormData;
    if ((_a = window.wp) == null ? void 0 : _a.apiFetch) {
      const options = {
        path: `wp-superpowers/v1${path}`,
        method
      };
      if (isFormData) {
        options.body = body;
      } else if (body) {
        options.data = body;
      }
      return window.wp.apiFetch(options).catch((error) => {
        throw new Error(apiErrorMessage(error));
      });
    }
    const headers = { "X-WP-Nonce": config.nonce };
    if (!isFormData) {
      headers["Content-Type"] = "application/json";
    }
    return fetch(`${String(config.restUrl || "").replace(/\/$/, "")}${path}`, {
      method,
      headers,
      credentials: "same-origin",
      body: body ? isFormData ? body : JSON.stringify(body) : void 0
    }).then(async (response) => {
      const type = (response.headers.get("content-type") || "").toLowerCase();
      if (!type.includes("application/json")) {
        throw new Error(
          response.ok ? "Unexpected response from server." : `Server error (HTTP ${response.status}). Check wp-content/debug.log.`
        );
      }
      const data = await response.json();
      if (!response.ok) {
        throw new Error((data == null ? void 0 : data.message) || response.statusText);
      }
      return data;
    });
  }

  // src/media-organizer/drag-drop.js
  function initDragDrop({ assign, getSelectedIds, isListMode }) {
    let internalDrag = false;
    let guardBound = false;
    const hideUploader = () => document.querySelectorAll(".uploader-window").forEach((element) => {
      element.style.setProperty("display", "none", "important");
      element.style.setProperty("opacity", "0", "important");
    });
    const isFileDrag = (event) => {
      var _a;
      const types = (_a = event == null ? void 0 : event.dataTransfer) == null ? void 0 : _a.types;
      return !!types && Array.from(types).includes("Files");
    };
    const patchUploader = () => {
      var _a, _b, _c, _d;
      const uploader = (_d = (_c = (_b = (_a = window.wp) == null ? void 0 : _a.media) == null ? void 0 : _b.frames) == null ? void 0 : _c.browse) == null ? void 0 : _d.uploader;
      if (!uploader || uploader._wpsMoShowPatched) {
        return;
      }
      const show = uploader.show;
      uploader.show = function() {
        return internalDrag ? uploader : show.apply(this, arguments);
      };
      uploader._wpsMoShowPatched = true;
    };
    const bindGuard = () => {
      if (guardBound) {
        return;
      }
      guardBound = true;
      document.addEventListener("dragover", (event) => {
        if (internalDrag && !isFileDrag(event)) {
          hideUploader();
        }
      }, true);
      if (window.jQuery) {
        const body = window.jQuery(document.body);
        if (!body.data("wpsMoDropzonePatched")) {
          body.on("dropzone:enter.wpsMo", (event) => {
            if (internalDrag) {
              event.stopImmediatePropagation();
              hideUploader();
              return false;
            }
          });
          body.data("wpsMoDropzonePatched", true);
        }
      }
    };
    const begin = () => {
      internalDrag = true;
      hideUploader();
      patchUploader();
    };
    const end = () => {
      internalDrag = false;
      hideUploader();
      document.querySelectorAll(".wps-mo-item.is-drop-target").forEach((item) => item.classList.remove("is-drop-target"));
    };
    const dragData = (event, id) => {
      let ids = getSelectedIds();
      if (!ids.includes(id)) {
        ids = [id];
      }
      event.dataTransfer.setData("application/json", JSON.stringify({ ids }));
      event.dataTransfer.setData("text/plain", String(id));
      event.dataTransfer.effectAllowed = "move";
      begin();
    };
    const makeDraggable = (root, selector, canDrag) => {
      root == null ? void 0 : root.querySelectorAll(selector).forEach((element) => {
        if (!element.hasAttribute("draggable") && canDrag(element)) {
          element.setAttribute("draggable", "true");
        }
      });
    };
    const observe = (root, selector, canDrag) => {
      if (!root) {
        return;
      }
      makeDraggable(root, selector, canDrag);
      new MutationObserver(() => makeDraggable(root, selector, canDrag)).observe(root, { childList: true, subtree: true });
    };
    const bindGrid = () => {
      const browser = document.querySelector(".attachments-browser") || document.querySelector("#wp-media-grid") || document.querySelector(".media-frame-content");
      if (!browser || browser._wpsMoDragBound) {
        return false;
      }
      browser._wpsMoDragBound = true;
      const attachObserver = () => {
        const root = browser.querySelector(".attachments");
        if (!root) {
          return false;
        }
        observe(root, ".attachment", () => true);
        return true;
      };
      if (!attachObserver()) {
        let tries = 0;
        const retry = () => {
          if (attachObserver() || ++tries > 40) {
            return;
          }
          window.setTimeout(retry, 200);
        };
        retry();
      }
      browser.addEventListener("dragstart", (event) => {
        const item = event.target.closest(".attachment");
        const id = Number.parseInt(item == null ? void 0 : item.dataset.id, 10) || 0;
        if (item && id && event.dataTransfer) {
          dragData(event, id);
          item.classList.add("wps-mo-dragging");
        }
      });
      browser.addEventListener("dragend", (event) => {
        var _a;
        (_a = event.target.closest(".attachment")) == null ? void 0 : _a.classList.remove("wps-mo-dragging");
        end();
      });
      return true;
    };
    const bindList = () => {
      const list = document.getElementById("the-list");
      if (!list || list._wpsMoDragBound) {
        return false;
      }
      list._wpsMoDragBound = true;
      observe(list, "tr", (row) => !!row.querySelector('input[name="media[]"]'));
      list.addEventListener("dragstart", (event) => {
        var _a;
        const row = event.target.closest("tr");
        const id = Number.parseInt((_a = row == null ? void 0 : row.querySelector('input[name="media[]"]')) == null ? void 0 : _a.value, 10) || 0;
        if (row && id && event.dataTransfer) {
          dragData(event, id);
          row.classList.add("wps-mo-dragging");
        }
      });
      list.addEventListener("dragend", (event) => {
        var _a;
        (_a = event.target.closest("tr")) == null ? void 0 : _a.classList.remove("wps-mo-dragging");
        end();
      });
      return true;
    };
    const bindTargets = (sidebar) => {
      const tree = sidebar == null ? void 0 : sidebar.querySelector("#wps-mo-tree");
      if (!tree || tree._wpsMoDropBound) {
        return;
      }
      tree._wpsMoDropBound = true;
      tree.addEventListener("dragover", (event) => {
        const item = event.target.closest(".wps-mo-item[data-folder-id]");
        if (!item || !item.dataset.folderId || "all" === item.dataset.folderId) {
          return;
        }
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        tree.querySelectorAll(".wps-mo-item.is-drop-target").forEach((current) => {
          if (current !== item) {
            current.classList.remove("is-drop-target");
          }
        });
        item.classList.add("is-drop-target");
      });
      tree.addEventListener("dragleave", (event) => {
        const item = event.target.closest(".wps-mo-item");
        if (item && !item.contains(event.relatedTarget)) {
          item.classList.remove("is-drop-target");
        }
      });
      tree.addEventListener("drop", (event) => {
        const item = event.target.closest(".wps-mo-item[data-folder-id]");
        const folderId = item == null ? void 0 : item.dataset.folderId;
        if (!item || !folderId || "all" === folderId) {
          return;
        }
        event.preventDefault();
        item.classList.remove("is-drop-target");
        let ids = [];
        try {
          ids = JSON.parse(event.dataTransfer.getData("application/json") || "{}").ids || [];
        } catch (error) {
          ids = [];
        }
        ids = ids.map((value) => Number.parseInt(value, 10)).filter((value) => value > 0);
        if (!ids.length) {
          const id = Number.parseInt(event.dataTransfer.getData("text/plain"), 10);
          ids = id ? [id] : [];
        }
        if (ids.length) {
          assign(ids, folderId).catch((error) => window.alert(error.message));
        }
      });
    };
    bindGuard();
    return {
      bind(sidebar) {
        bindTargets(sidebar);
        return isListMode() ? bindList() : bindGrid();
      },
      patchUploader
    };
  }

  // src/media-organizer/file-tools.js
  function initFileTools({ api: api2, assign, config: config3, esc, folderOptions, state }) {
    const i18n = config3.i18n || {};
    const injectPanel = (view) => {
      if (!(view == null ? void 0 : view.$el) || !view.model) {
        return;
      }
      view.$el.find(".wps-mo-attachment-panel").remove();
      const target = view.$el.find(".settings").first().length ? view.$el.find(".settings").first() : view.$el.find(".attachment-info").first();
      if (!target.length) {
        return;
      }
      const id = view.model.get("id");
      const filename = String(view.model.get("filename") || "").replace(/\.[^.]+$/, "");
      const image = "image" === view.model.get("type");
      target.append(`<div class="wps-mo-attachment-panel"><div class="wps-mo-panel-header"><span class="wps-mo-panel-title dashicons dashicons-superhero" aria-hidden="true"></span><span class="wps-mo-panel-title-text">${esc(i18n.panelTitle || "WP Superpowers")}</span></div><div class="wps-mo-panel-body"><div class="wps-mo-panel-row wps-mo-attachment-folder"><label class="wps-mo-panel-label" for="wps-mo-folder-${view.cid}">${esc(i18n.folder || "Folder")}</label><select id="wps-mo-folder-${view.cid}" class="wps-mo-folder-select">${folderOptions(view.model.get("wp_superpowers_folder_id"))}</select></div><div class="wps-mo-panel-row wps-mo-attachment-file-tools" data-attachment-id="${id}" data-filename="${esc(filename)}"><span class="wps-mo-panel-label">${esc(i18n.fileTools || "File tools")}</span><div class="wps-mo-file-tools-btns"><button type="button" class="button wps-mo-replace-btn"><span class="dashicons dashicons-upload" aria-hidden="true"></span>${esc(i18n.replaceFile || "Replace file")}</button><button type="button" class="button wps-mo-rename-btn"><span class="dashicons dashicons-edit" aria-hidden="true"></span>${esc(i18n.rename || "Rename")}</button>${image ? `<button type="button" class="button wps-mo-regenerate-btn"><span class="dashicons dashicons-image-rotate" aria-hidden="true"></span>${esc(i18n.regenerateThumbnails || "Regenerate thumbnails")}</button>` : ""}<input type="file" class="wps-mo-replace-input" hidden /></div></div></div></div>`);
      const root = target.find(".wps-mo-attachment-file-tools").last().get(0);
      if (root) {
        root._wpsMoView = view;
      }
    };
    const refreshView = (view, attachment) => {
      var _a, _b, _c, _d, _e, _f, _g, _h;
      if (!view || !attachment) {
        return;
      }
      view.model.set(attachment);
      (_a = view.render) == null ? void 0 : _a.call(view);
      injectPanel(view);
      const stamp = Date.now();
      const preview = ((_c = (_b = attachment.sizes) == null ? void 0 : _b.full) == null ? void 0 : _c.url) || ((_e = (_d = attachment.sizes) == null ? void 0 : _d.large) == null ? void 0 : _e.url) || attachment.url || attachment.icon;
      const thumb = ((_g = (_f = attachment.sizes) == null ? void 0 : _f.thumbnail) == null ? void 0 : _g.url) || preview;
      if (preview) {
        (_h = view.$el) == null ? void 0 : _h.find("img.details-image").attr("src", `${preview}${preview.includes("?") ? "&" : "?"}_wpsv=${stamp}`);
      }
      if (attachment.id && thumb) {
        document.querySelectorAll(`.attachments .attachment[data-id="${attachment.id}"] img, li.attachment[data-id="${attachment.id}"] img`).forEach((image) => {
          image.src = `${thumb}${thumb.includes("?") ? "&" : "?"}_wpsv=${stamp}`;
        });
      }
    };
    const refreshClassic = (attachment) => {
      var _a, _b, _c, _d, _e;
      if (!(attachment == null ? void 0 : attachment.id)) {
        return;
      }
      const preview = ((_b = (_a = attachment.sizes) == null ? void 0 : _a.full) == null ? void 0 : _b.url) || ((_d = (_c = attachment.sizes) == null ? void 0 : _c.large) == null ? void 0 : _d.url) || attachment.url || attachment.icon;
      const stamp = Date.now();
      if (preview) {
        document.querySelectorAll(`#media-head-${attachment.id} img.thumbnail, #thumbnail-head-${attachment.id} img, .wp_attachment_image img.thumbnail`).forEach((image) => {
          image.src = `${preview}${preview.includes("?") ? "&" : "?"}_wpsv=${stamp}`;
        });
      }
      if (attachment.url) {
        const input = document.getElementById("attachment_url");
        if (input) {
          input.value = attachment.url;
        }
        const link = document.querySelector(".misc-pub-download a");
        if (link) {
          link.href = attachment.url;
        }
      }
      if (attachment.filename) {
        (_e = document.querySelector(".misc-pub-filename strong")) == null ? void 0 : _e.replaceChildren(attachment.filename);
        const basename = String(attachment.filename).replace(/\.[^.]+$/, "");
        document.querySelectorAll(`[data-attachment-id="${attachment.id}"]`).forEach((root) => root.dataset.filename = basename);
      }
    };
    const rootFor = (element) => element == null ? void 0 : element.closest(".wps-mo-classic-file-tools, .wps-mo-attachment-file-tools, .wps-mo-attachment-panel, .wps-mo-classic-panel-wrap");
    const attachmentId = (root) => {
      var _a, _b;
      return Number.parseInt((root == null ? void 0 : root.dataset.attachmentId) || ((_b = (_a = root == null ? void 0 : root._wpsMoView) == null ? void 0 : _a.model) == null ? void 0 : _b.get("id")), 10) || 0;
    };
    const disable = (root, disabled) => root == null ? void 0 : root.querySelectorAll(".wps-mo-file-tools-btns button").forEach((button) => button.disabled = disabled);
    const perform = (root, payload, body = payload) => api2("/actions/media-file", "POST", body).then((data) => {
      if (root._wpsMoView && (data == null ? void 0 : data.attachment)) {
        refreshView(root._wpsMoView, data.attachment);
      } else if ((data == null ? void 0 : data.attachment) && ("attachment-edit" === config3.context || root.closest(".wps-mo-classic-panel-wrap, .wps-mo-classic-file-tools"))) {
        refreshClassic(data.attachment);
      }
      return data;
    });
    const bindDelegation = () => {
      if (!document.body || document.body._wpsMoFileToolsDelegation) {
        return;
      }
      document.body._wpsMoFileToolsDelegation = true;
      document.body.addEventListener("click", (event) => {
        var _a, _b, _c;
        const button = event.target.closest(".wps-mo-replace-btn, .wps-mo-rename-btn, .wps-mo-regenerate-btn");
        if (!button) {
          return;
        }
        const root = rootFor(button);
        const id = attachmentId(root);
        if (!root || !id) {
          return;
        }
        event.preventDefault();
        if (button.matches(".wps-mo-replace-btn")) {
          (_a = root.querySelector(".wps-mo-replace-input")) == null ? void 0 : _a.click();
          return;
        }
        let payload;
        if (button.matches(".wps-mo-rename-btn")) {
          const current = root.dataset.filename || String(((_c = (_b = root._wpsMoView) == null ? void 0 : _b.model) == null ? void 0 : _c.get("filename")) || "").replace(/\.[^.]+$/, "");
          const name = window.prompt(i18n.renameFile || "New filename", current);
          if (!(name == null ? void 0 : name.trim())) {
            return;
          }
          payload = { op: "rename", id, basename: name.trim() };
        } else {
          payload = { op: "regenerate", id };
        }
        disable(root, true);
        perform(root, payload).catch((error) => window.alert(apiErrorMessage(error))).finally(() => disable(root, false));
      });
      document.body.addEventListener("change", (event) => {
        var _a;
        const select = event.target.closest(".wps-mo-folder-select[data-classic-folder-select]");
        if (select) {
          const root2 = rootFor(select);
          const id2 = attachmentId(root2);
          const next = Number.parseInt(select.value, 10) || 0;
          const previous = Number.parseInt(select.dataset.previousFolder, 10) || 0;
          if (!id2 || next === previous) {
            return;
          }
          select.disabled = true;
          assign([id2], next, { skipGridRefresh: true }).then(() => select.dataset.previousFolder = String(next)).catch((error) => {
            select.value = String(previous);
            window.alert(error.message || "Could not move attachment.");
          }).finally(() => select.disabled = false);
          return;
        }
        if (!event.target.matches(".wps-mo-replace-input")) {
          return;
        }
        const root = rootFor(event.target);
        const id = attachmentId(root);
        const file = (_a = event.target.files) == null ? void 0 : _a[0];
        event.target.value = "";
        if (!root || !id || !file) {
          return;
        }
        const formData = new FormData();
        formData.append("op", "replace");
        formData.append("id", String(id));
        formData.append("file", file);
        disable(root, true);
        perform(root, null, formData).catch((error) => window.alert(apiErrorMessage(error))).finally(() => disable(root, false));
      });
      document.querySelectorAll(".wps-mo-folder-select[data-classic-folder-select]").forEach((select) => {
        var _a;
        (_a = select.dataset).previousFolder || (_a.previousFolder = select.value || "0");
        if (!select._wpsMoFocusBound) {
          select._wpsMoFocusBound = true;
          select.addEventListener("focus", () => select.dataset.previousFolder = select.value || "0");
        }
      });
    };
    const patchViews = () => {
      var _a, _b, _c, _d;
      const Details = (_d = (_c = (_b = (_a = window.wp) == null ? void 0 : _a.media) == null ? void 0 : _b.view) == null ? void 0 : _c.Attachment) == null ? void 0 : _d.Details;
      if (!Details) {
        return false;
      }
      const extend = (View) => {
        if (!View || View.prototype._wpsMoFolderPatched) {
          return View;
        }
        const events = "function" === typeof View.prototype.events ? View.prototype.events() : View.prototype.events || {};
        return View.extend({
          _wpsMoFolderPatched: true,
          events: { ...events, "change .wps-mo-folder-select": "wpsMoOnFolderChange" },
          render() {
            View.prototype.render.apply(this, arguments);
            injectPanel(this);
            return this;
          },
          wpsMoOnFolderChange(event) {
            const select = event.currentTarget || event.target;
            const next = Number.parseInt(select.value, 10) || 0;
            const previous = Number.parseInt(this.model.get("wp_superpowers_folder_id"), 10) || 0;
            if (next === previous) {
              return;
            }
            select.disabled = true;
            assign([this.model.get("id")], next, { skipGridRefresh: true }).then(() => {
              var _a2, _b2;
              this.model.set("wp_superpowers_folder_id", next);
              if (state.active) {
                const folder = state.folders.find((item) => item.slug === state.active);
                if (!("__uncategorized__" === state.active && 0 === next) && Number.parseInt(folder == null ? void 0 : folder.id, 10) !== next) {
                  (_b2 = (_a2 = this.model.collection) == null ? void 0 : _a2.props) == null ? void 0 : _b2.set("wp_superpowers_mo_folder", state.active);
                }
              }
            }).catch((error) => {
              select.value = String(previous);
              window.alert(error.message || "Could not move attachment.");
            }).finally(() => select.disabled = false);
          }
        });
      };
      const TwoColumn = Details.TwoColumn;
      window.wp.media.view.Attachment.Details = extend(Details);
      if (TwoColumn) {
        window.wp.media.view.Attachment.Details.TwoColumn = extend(TwoColumn);
      }
      return true;
    };
    bindDelegation();
    return { patchViews };
  }

  // src/media-organizer/folders.js
  var COLORS = ["", "#d63638", "#00a32a", "#dba617", "#9b51e0", "#d54e21", "#00a3ad", "#c9356e"];
  var ICONS = ["category", "open-folder", "star-filled", "heart", "tag", "images-alt2", "archive", "portfolio"];
  function createFolders({ api: api2, config: config3, esc, getSelectedIds, isListMode, state }) {
    const i18n = config3.i18n || {};
    const taxonomy = config3.taxonomy || "wp_superpowers_media_folder";
    const filterKey = "wp_superpowers_mo_folder";
    let refreshTimer = null;
    const folderOptions = (currentId) => {
      const selected = Number.parseInt(currentId, 10) || 0;
      return [
        `<option value="0"${0 === selected ? " selected" : ""}>${esc(i18n.uncategorized || "Uncategorized")}</option>`,
        ...state.folders.map(
          (folder) => `<option value="${folder.id}"${selected === Number.parseInt(folder.id, 10) ? " selected" : ""}>${esc(folder.name)}</option>`
        )
      ].join("");
    };
    const refreshSelects = () => {
      document.querySelectorAll(".wps-mo-folder-select").forEach((select) => {
        const current = Number.parseInt(select.value, 10) || 0;
        select.innerHTML = folderOptions(current);
        select.value = String(current);
        if (select.hasAttribute("data-classic-folder-select")) {
          select.dataset.previousFolder = String(current);
        }
      });
    };
    const closeMoveMenu = () => {
      var _a;
      return (_a = document.getElementById("wps-mo-move-menu")) == null ? void 0 : _a.classList.remove("is-open");
    };
    const renderItem = (folder) => {
      const icon = folder.icon || "category";
      const color = folder.color || "";
      const swatches = COLORS.map(
        (value) => `<button type="button" class="wps-mo-swatch${color === value ? " is-selected" : ""}${value ? "" : " is-none"}" data-style-color="${esc(value)}" data-id="${folder.id}" title="${esc(value || i18n.defaultColor || "Default")}"${value ? ` style="background-color:${esc(value)}"` : ""}></button>`
      ).join("");
      const icons = ICONS.map(
        (value) => `<button type="button" class="wps-mo-icon-swatch${icon === value ? " is-selected" : ""}" data-style-icon="${esc(value)}" data-id="${folder.id}" title="${esc(value)}"><span class="dashicons dashicons-${esc(value)}"></span></button>`
      ).join("");
      return `<li class="wps-mo-item${state.active === folder.slug ? " is-active" : ""}" data-id="${folder.id}" data-slug="${esc(folder.slug)}" data-folder-id="${folder.id}">
			<div class="wps-mo-row"><button type="button" class="wps-mo-folder" data-select="${esc(folder.slug)}"><span class="wps-mo-icon dashicons dashicons-${esc(icon)}"${color ? ` style="color:${esc(color)}"` : ""}></span><span class="wps-mo-name">${esc(folder.name)}</span><span class="wps-mo-count">${folder.count || 0}</span></button><button type="button" class="wps-mo-menu-btn" data-menu="${folder.id}" aria-label="${esc(i18n.folderActions || "Folder actions")}">\u22EF</button></div>
			<div class="wps-mo-actions" data-actions="${folder.id}" hidden><button type="button" data-act="rename" data-id="${folder.id}" data-name="${esc(folder.name)}">${esc(i18n.rename || "Rename")}</button><button type="button" data-act="delete" data-id="${folder.id}">${esc(i18n.delete || "Delete")}</button><div class="wps-mo-style-row"><span class="wps-mo-style-label">${esc(i18n.color || "Color")}</span><div class="wps-mo-swatches">${swatches}</div></div><div class="wps-mo-style-row"><span class="wps-mo-style-label">${esc(i18n.icon || "Icon")}</span><div class="wps-mo-swatches">${icons}</div></div></div>
		</li>`;
    };
    const render = () => {
      const root = document.getElementById("wps-mo-tree");
      if (!root) {
        return;
      }
      const term = state.filterTerm.toLowerCase().trim();
      const folders = term ? state.folders.filter((folder) => String(folder.name || "").toLowerCase().includes(term)) : state.folders;
      root.innerHTML = `<li class="wps-mo-item${state.active ? "" : " is-active"}" data-folder-id="all"><div class="wps-mo-row"><button type="button" class="wps-mo-folder" data-select=""><span class="wps-mo-icon dashicons dashicons-admin-media"></span><span class="wps-mo-name">${esc(i18n.allMedia || "All media")}</span><span class="wps-mo-count">${state.allCount}</span></button></div></li>
			<li class="wps-mo-item${"__uncategorized__" === state.active ? " is-active" : ""}" data-folder-id="0"><div class="wps-mo-row"><button type="button" class="wps-mo-folder" data-select="__uncategorized__"><span class="wps-mo-icon dashicons dashicons-category"></span><span class="wps-mo-name">${esc(i18n.uncategorized || "Uncategorized")}</span><span class="wps-mo-count">${state.uncategorized}</span></button></div></li>
			${folders.length ? folders.map(renderItem).join("") : `<li class="wps-mo-empty">${esc(term ? i18n.noMatch || "No folders match." : i18n.noFolders || "No folders yet.")}</li>`}`;
    };
    const applyPayload = (data) => {
      if (!data) {
        return;
      }
      state.folders = data.folders || [];
      state.allCount = null != data.all_count ? data.all_count : state.allCount;
      state.uncategorized = null != data.uncategorized ? data.uncategorized : state.uncategorized;
      render();
      closeMoveMenu();
      refreshSelects();
    };
    const filterGrid = (slug) => {
      var _a, _b, _c, _d;
      state.active = slug || "";
      render();
      try {
        const library = (_d = (_c = (_b = (_a = window.wp) == null ? void 0 : _a.media) == null ? void 0 : _b.frame) == null ? void 0 : _c.state()) == null ? void 0 : _d.get("library");
        const props = library == null ? void 0 : library.props;
        if (!props) {
          return;
        }
        props.unset(taxonomy);
        props.unset(filterKey);
        if (slug) {
          props.set(filterKey, slug);
        }
      } catch (error) {
      }
    };
    const selectFolder = (slug) => {
      if (isListMode()) {
        const url = new URL(window.location.href);
        url.searchParams.delete("paged");
        url.searchParams.delete(taxonomy);
        slug ? url.searchParams.set(filterKey, slug) : url.searchParams.delete(filterKey);
        window.location.href = url.toString();
      } else {
        filterGrid(slug);
      }
    };
    const assign = (ids, folderId, options = {}) => {
      if (!(ids == null ? void 0 : ids.length)) {
        return Promise.reject(new Error(i18n.selectFiles || "Select one or more files first."));
      }
      return api2("/actions/media-folders/assign", "POST", {
        ids,
        folder_id: Number.parseInt(folderId, 10) || 0
      }).then((data) => {
        applyPayload(data);
        if (!options.skipGridRefresh) {
          isListMode() ? window.location.reload() : filterGrid(state.active);
        }
        return data;
      });
    };
    const mutate = (payload) => api2("/actions/media-folders", "POST", payload).then(applyPayload).catch((error) => window.alert(error.message));
    const openMoveMenu = () => {
      const ids = getSelectedIds();
      if (!ids.length) {
        window.alert(i18n.selectFiles || "Select one or more files first.");
        return;
      }
      const menu = document.getElementById("wps-mo-move-menu");
      if (menu) {
        menu.innerHTML = [
          `<li><button type="button" data-move-to="0">${esc(i18n.uncategorized || "Uncategorized")}</button></li>`,
          ...state.folders.map((folder) => `<li><button type="button" data-move-to="${folder.id}">${esc(folder.name)}</button></li>`)
        ].join("");
        menu.classList.add("is-open");
      }
    };
    const bindEvents = (sidebar) => {
      var _a;
      (_a = sidebar.querySelector("#wps-mo-search")) == null ? void 0 : _a.addEventListener("input", (event) => {
        state.filterTerm = event.target.value || "";
        render();
      });
      sidebar.addEventListener("click", (event) => {
        const target = event.target.closest("[data-move-to], [data-style-color], [data-style-icon], [data-select], [data-menu], [data-act], #wps-mo-add-root, #wps-mo-move-btn");
        if (!target) {
          return;
        }
        event.preventDefault();
        if (target.dataset.moveTo) {
          assign(getSelectedIds(), target.dataset.moveTo).catch((error) => window.alert(error.message));
        } else if (target.hasAttribute("data-style-color")) {
          mutate({ op: "style", id: Number.parseInt(target.dataset.id, 10), color: target.dataset.styleColor || "" });
        } else if (target.dataset.styleIcon) {
          mutate({ op: "style", id: Number.parseInt(target.dataset.id, 10), icon: target.dataset.styleIcon });
        } else if ("wps-mo-add-root" === target.id) {
          const name = window.prompt(i18n.folderName || "Folder name");
          if (name == null ? void 0 : name.trim()) {
            mutate({ op: "create", name: name.trim() });
          }
        } else if ("wps-mo-move-btn" === target.id) {
          const menu = document.getElementById("wps-mo-move-menu");
          (menu == null ? void 0 : menu.classList.contains("is-open")) ? closeMoveMenu() : openMoveMenu();
        } else if (target.hasAttribute("data-select")) {
          closeMoveMenu();
          selectFolder(target.dataset.select);
        } else if (target.dataset.menu) {
          closeMoveMenu();
          const panel = sidebar.querySelector(`[data-actions="${target.dataset.menu}"]`);
          const open = panel == null ? void 0 : panel.hasAttribute("hidden");
          sidebar.querySelectorAll("[data-actions]").forEach((item) => item.setAttribute("hidden", ""));
          if (open) {
            panel.removeAttribute("hidden");
          }
        } else if (target.dataset.act) {
          const id = Number.parseInt(target.dataset.id, 10);
          if ("rename" === target.dataset.act) {
            const name = window.prompt(i18n.folderName || "Folder name", target.dataset.name || "");
            if (name == null ? void 0 : name.trim()) {
              mutate({ op: "rename", id, name: name.trim() });
            }
          } else if (window.confirm(i18n.confirmDelete || "Delete this folder?")) {
            mutate({ op: "delete", id });
          }
        }
      });
      document.addEventListener("click", (event) => {
        if (!event.target.closest("#wps-mo-sidebar")) {
          closeMoveMenu();
        }
      });
    };
    const mount = () => {
      if (document.getElementById("wps-mo-sidebar")) {
        return true;
      }
      const target = isListMode() ? document.querySelector("form#posts-filter") : document.getElementById("wp-media-grid") || document.querySelector(".wrap .media-frame") || document.querySelector(".wrap .wp-filter");
      if (!(target == null ? void 0 : target.parentNode)) {
        return false;
      }
      document.body.classList.add("wps-mo-active");
      const sidebar = document.createElement("aside");
      sidebar.id = "wps-mo-sidebar";
      sidebar.className = "wps-mo-sidebar";
      sidebar.innerHTML = `<div class="wps-mo-header"><strong>${esc(i18n.folders || "Folders")}</strong><div class="wps-mo-header-actions"><button type="button" class="button button-small" id="wps-mo-move-btn">${esc(i18n.moveTo || "Move to")}</button><button type="button" class="button button-small" id="wps-mo-add-root" title="${esc(i18n.newFolder || "New folder")}">+</button><ul id="wps-mo-move-menu" class="wps-mo-move-menu"></ul></div></div><div class="wps-mo-search-wrap"><label class="screen-reader-text" for="wps-mo-search">${esc(i18n.searchFolders || "Search folders")}</label><input type="search" id="wps-mo-search" class="wps-mo-search" placeholder="${esc(i18n.searchFolders || "Search folders\u2026")}" autocomplete="off" /></div><ul id="wps-mo-tree" class="wps-mo-tree"></ul>`;
      target.parentNode.insertBefore(sidebar, target);
      render();
      bindEvents(sidebar);
      return true;
    };
    const refreshCounts = () => {
      window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        api2("/actions/media-folders").then(applyPayload).catch(() => {
        });
      }, 300);
    };
    return { applyPayload, assign, filterGrid, folderOptions, mount, refreshCounts, render };
  }

  // src/media-organizer/index.js
  var config2 = window.wpSuperpowersMedia || null;
  if (config2) {
    configureApi(config2);
    const state = {
      folders: config2.folders || config2.tree || [],
      allCount: config2.allCount || 0,
      uncategorized: config2.uncategorized || 0,
      active: config2.active || "",
      mode: config2.mode || "grid",
      filterTerm: ""
    };
    const esc = (value) => {
      const element = document.createElement("div");
      element.textContent = null == value ? "" : String(value);
      return element.innerHTML;
    };
    const isListMode = () => document.body.classList.contains("mode-list") || "list" === state.mode;
    const getSelectedIds = () => {
      var _a, _b, _c, _d;
      if (isListMode()) {
        return Array.from(document.querySelectorAll('#the-list input[name="media[]"]:checked')).map((element) => Number.parseInt(element.value, 10)).filter((id) => id > 0);
      }
      try {
        const selection = (_d = (_c = (_b = (_a = window.wp) == null ? void 0 : _a.media) == null ? void 0 : _b.frame) == null ? void 0 : _c.state()) == null ? void 0 : _d.get("selection");
        if (selection == null ? void 0 : selection.length) {
          return selection.map((model) => model.get("id"));
        }
        return Array.from(document.querySelectorAll(".attachments .attachment.selected, .attachments-browser .attachment.selected")).map((element) => Number.parseInt(element.dataset.id, 10)).filter((id) => id > 0);
      } catch (error) {
        return [];
      }
    };
    const folders = createFolders({
      api,
      config: config2,
      esc,
      getSelectedIds,
      isListMode,
      state
    });
    const fileTools = initFileTools({
      api,
      assign: folders.assign,
      config: config2,
      esc,
      folderOptions: folders.folderOptions,
      state
    });
    const dragDrop = initDragDrop({
      assign: folders.assign,
      getSelectedIds,
      isListMode
    });
    const bindLibraryLifecycle = () => {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i;
      if (isListMode()) {
        return false;
      }
      const library = (_e = (_d = (_c = (_b = (_a = window.wp) == null ? void 0 : _a.media) == null ? void 0 : _b.frame) == null ? void 0 : _c.state) == null ? void 0 : _d.call(_c)) == null ? void 0 : _e.get("library");
      if (!library || library._wpsMoLifecycleBound) {
        return !!library;
      }
      library._wpsMoLifecycleBound = true;
      const queue = (_g = (_f = window.wp) == null ? void 0 : _f.Uploader) == null ? void 0 : _g.queue;
      (_h = queue == null ? void 0 : queue.on) == null ? void 0 : _h.call(queue, "add", () => {
        if (state.active) {
          folders.filterGrid("");
        }
      });
      (_i = queue == null ? void 0 : queue.on) == null ? void 0 : _i.call(queue, "reset", folders.refreshCounts);
      library.on("remove", folders.refreshCounts);
      return true;
    };
    const patchGrid = () => {
      let detailTries = 0;
      const patchDetails = () => {
        if (fileTools.patchViews() || ++detailTries >= 40) {
          return;
        }
        window.setTimeout(patchDetails, 100);
      };
      patchDetails();
      let tries = 25;
      const waitForLibrary = () => {
        var _a, _b, _c, _d, _e;
        if ((_e = (_d = (_c = (_b = (_a = window.wp) == null ? void 0 : _a.media) == null ? void 0 : _b.frame) == null ? void 0 : _c.state) == null ? void 0 : _d.call(_c)) == null ? void 0 : _e.get("library")) {
          bindLibraryLifecycle();
          dragDrop.bind(document.getElementById("wps-mo-sidebar"));
          dragDrop.patchUploader();
          if (config2.active) {
            folders.filterGrid(config2.active);
          }
          return;
        }
        if (--tries > 0) {
          window.setTimeout(waitForLibrary, 200);
        }
      };
      waitForLibrary();
    };
    const init = () => {
      if ("attachment-edit" === config2.context) {
        return;
      }
      let tries = 0;
      const attempt = () => {
        if (folders.mount()) {
          const sidebar = document.getElementById("wps-mo-sidebar");
          if (isListMode()) {
            dragDrop.bind(sidebar);
          } else {
            patchGrid();
          }
          return;
        }
        if (++tries < 40) {
          window.setTimeout(attempt, 100);
        }
      };
      attempt();
    };
    if ("loading" === document.readyState) {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
//# sourceMappingURL=media-organizer.js.map
