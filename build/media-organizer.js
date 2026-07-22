(() => {
  // src/media-organizer/index.js
  (function() {
    "use strict";
    const cfg = window.wpSuperpowersMedia || null;
    if (!cfg) {
      return;
    }
    const TAX = cfg.taxonomy || "wp_superpowers_media_folder";
    const FILTER_KEY = "wp_superpowers_mo_folder";
    const i18n = cfg.i18n || {};
    function setupApiFetch() {
      if (!window.wp || typeof window.wp.apiFetch !== "function" || setupApiFetch.done) {
        return;
      }
      setupApiFetch.done = true;
      const fetchApi = window.wp.apiFetch;
      if (cfg.nonce && typeof fetchApi.createNonceMiddleware === "function") {
        fetchApi.use(fetchApi.createNonceMiddleware(cfg.nonce));
      }
      if (cfg.restUrl && typeof fetchApi.createRootURLMiddleware === "function") {
        const root = String(cfg.restUrl).replace(/wp-superpowers\/v1\/?$/, "");
        if (root) {
          fetchApi.use(fetchApi.createRootURLMiddleware(root));
        }
      }
    }
    setupApiFetch();
    function apiErrorMessage(err) {
      if (!err) {
        return "Request failed.";
      }
      if (typeof err.message === "string" && err.message) {
        return err.message;
      }
      if (err.data && err.data.message) {
        return err.data.message;
      }
      if (typeof err.code === "string" && err.code) {
        return err.code;
      }
      return "Request failed.";
    }
    let state = {
      folders: cfg.folders || cfg.tree || [],
      allCount: cfg.allCount || 0,
      uncategorized: cfg.uncategorized || 0,
      active: cfg.active || "",
      mode: cfg.mode || "grid",
      filterTerm: ""
    };
    let internalDragActive = false;
    let documentDragGuardBound = false;
    function isFileDragEvent(e) {
      if (!e || !e.dataTransfer) {
        return false;
      }
      const types = e.dataTransfer.types;
      if (!types) {
        return false;
      }
      if (typeof types.contains === "function") {
        return types.contains("Files");
      }
      if (typeof types.indexOf === "function") {
        return types.indexOf("Files") !== -1;
      }
      return Array.prototype.indexOf.call(types, "Files") !== -1;
    }
    function hideUploaderOverlay() {
      document.querySelectorAll(".uploader-window").forEach(function(el) {
        el.style.setProperty("display", "none", "important");
        el.style.setProperty("opacity", "0", "important");
      });
    }
    function beginInternalDrag() {
      internalDragActive = true;
      hideUploaderOverlay();
      patchMediaUploaderShow();
    }
    function endInternalDrag() {
      internalDragActive = false;
      hideUploaderOverlay();
    }
    function patchUploaderDropzone() {
      if (!window.jQuery) {
        return;
      }
      const $body = window.jQuery(document.body);
      if ($body.data("wpsMoDropzonePatched")) {
        return;
      }
      $body.on("dropzone:enter.wpsMo", function(e) {
        if (internalDragActive) {
          e.stopImmediatePropagation();
          hideUploaderOverlay();
          return false;
        }
      });
      $body.data("wpsMoDropzonePatched", true);
    }
    function patchMediaUploaderShow() {
      try {
        const frame = window.wp && wp.media && wp.media.frames && wp.media.frames.browse;
        if (!frame || !frame.uploader || frame.uploader._wpsMoShowPatched) {
          return;
        }
        const originalShow = frame.uploader.show;
        frame.uploader.show = function() {
          if (internalDragActive) {
            return frame.uploader;
          }
          return originalShow.apply(this, arguments);
        };
        frame.uploader._wpsMoShowPatched = true;
      } catch (err) {
      }
    }
    function bindUploaderOverlayGuard() {
      if (documentDragGuardBound) {
        return;
      }
      documentDragGuardBound = true;
      document.addEventListener(
        "dragover",
        function(e) {
          if (!internalDragActive || isFileDragEvent(e)) {
            return;
          }
          hideUploaderOverlay();
        },
        true
      );
      patchUploaderDropzone();
    }
    const FOLDER_COLORS = [
      "",
      "#d63638",
      "#00a32a",
      "#dba617",
      "#9b51e0",
      "#d54e21",
      "#00a3ad",
      "#c9356e"
    ];
    const FOLDER_ICONS = [
      "category",
      "open-folder",
      "star-filled",
      "heart",
      "tag",
      "images-alt2",
      "archive",
      "portfolio"
    ];
    function api(path, method, body) {
      const restPath = "wp-superpowers/v1" + path;
      const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
      if (window.wp && typeof window.wp.apiFetch === "function") {
        const opts = {
          path: restPath,
          method: method || "GET"
        };
        if (isFormData) {
          opts.body = body;
        } else if (body) {
          opts.data = body;
        }
        return window.wp.apiFetch(opts).catch(function(err) {
          throw new Error(apiErrorMessage(err));
        });
      }
      const base = String(cfg.restUrl || "").replace(/\/$/, "");
      const url = base + path;
      const headers = {
        "X-WP-Nonce": cfg.nonce
      };
      if (!isFormData) {
        headers["Content-Type"] = "application/json";
      }
      return fetch(url, {
        method: method || "GET",
        headers,
        credentials: "same-origin",
        body: body ? isFormData ? body : JSON.stringify(body) : void 0
      }).then(function(res) {
        const ctype = (res.headers.get("content-type") || "").toLowerCase();
        if (ctype.indexOf("application/json") === -1) {
          throw new Error(
            res.ok ? "Unexpected response from server." : "Server error (HTTP " + res.status + "). Check wp-content/debug.log."
          );
        }
        return res.json().then(function(data) {
          if (!res.ok) {
            throw new Error(data && data.message || res.statusText);
          }
          return data;
        });
      });
    }
    function applyPayload(data) {
      if (!data) {
        return;
      }
      state.folders = data.folders || [];
      state.allCount = data.all_count != null ? data.all_count : state.allCount;
      state.uncategorized = data.uncategorized != null ? data.uncategorized : state.uncategorized;
      renderTree();
      closeMoveMenu();
      refreshOpenFolderSelects();
    }
    let refreshCountsTimer = null;
    function refreshFolderCounts() {
      if (refreshCountsTimer) {
        window.clearTimeout(refreshCountsTimer);
      }
      refreshCountsTimer = window.setTimeout(function() {
        refreshCountsTimer = null;
        api("/actions/media-folders", "GET").then(applyPayload).catch(function() {
        });
      }, 300);
    }
    let libraryHooksBound = false;
    function bindLibraryLifecycleHooks() {
      if (libraryHooksBound || isListMode()) {
        return false;
      }
      if (!window.wp || !wp.media || !wp.media.frame || !wp.media.frame.state) {
        return false;
      }
      const library = wp.media.frame.state().get("library");
      if (!library || typeof library.on !== "function") {
        return false;
      }
      libraryHooksBound = true;
      if (wp.Uploader && wp.Uploader.queue && typeof wp.Uploader.queue.on === "function") {
        wp.Uploader.queue.on("add", function() {
          if (state.active) {
            selectFolder("");
          }
        });
        wp.Uploader.queue.on("reset", function() {
          refreshFolderCounts();
        });
      }
      library.on("remove", function() {
        refreshFolderCounts();
      });
      return true;
    }
    function folderSelectOptionsHtml(currentId) {
      const selected = parseInt(currentId, 10) || 0;
      let html = '<option value="0"' + (selected === 0 ? " selected" : "") + ">" + esc(i18n.uncategorized || "Uncategorized") + "</option>";
      state.folders.forEach(function(f) {
        html += '<option value="' + f.id + '"' + (selected === parseInt(f.id, 10) ? " selected" : "") + ">" + esc(f.name) + "</option>";
      });
      return html;
    }
    function refreshOpenFolderSelects() {
      document.querySelectorAll(".wps-mo-folder-select").forEach(function(select) {
        const current = parseInt(select.value, 10) || 0;
        select.innerHTML = folderSelectOptionsHtml(current);
        select.value = String(current);
        if (select.hasAttribute("data-classic-folder-select")) {
          select.setAttribute("data-previous-folder", String(current));
        }
      });
    }
    function initClassicFolderSelects() {
      document.querySelectorAll(".wps-mo-folder-select[data-classic-folder-select]").forEach(function(select) {
        if (!select.hasAttribute("data-previous-folder")) {
          select.setAttribute("data-previous-folder", select.value || "0");
        }
        if (select._wpsMoFocusBound) {
          return;
        }
        select._wpsMoFocusBound = true;
        select.addEventListener("focus", function() {
          select.setAttribute("data-previous-folder", select.value || "0");
        });
      });
    }
    function injectAttachmentPanel(view) {
      if (!view || !view.$el || !view.model) {
        return;
      }
      view.$el.find(".wps-mo-attachment-panel").remove();
      const $settings = view.$el.find(".settings").first();
      const $target = $settings.length ? $settings : view.$el.find(".attachment-info").first();
      if (!$target.length) {
        return;
      }
      const currentId = view.model.get("wp_superpowers_folder_id");
      const isImage = view.model.get("type") === "image";
      const attachmentId = view.model.get("id");
      const filename = String(view.model.get("filename") || "");
      const basename = filename.replace(/\.[^.]+$/, "");
      const panelTitle = i18n.panelTitle || "WP Superpowers";
      let html = '<div class="wps-mo-attachment-panel">';
      html += '<div class="wps-mo-panel-header">';
      html += '<span class="wps-mo-panel-title dashicons dashicons-superhero" aria-hidden="true"></span>';
      html += '<span class="wps-mo-panel-title-text">' + esc(panelTitle) + "</span>";
      html += "</div>";
      html += '<div class="wps-mo-panel-body">';
      html += '<div class="wps-mo-panel-row wps-mo-attachment-folder">';
      html += '<label class="wps-mo-panel-label" for="wps-mo-folder-' + view.cid + '">' + esc(i18n.folder || "Folder") + "</label>";
      html += '<select id="wps-mo-folder-' + view.cid + '" class="wps-mo-folder-select">' + folderSelectOptionsHtml(currentId) + "</select>";
      html += "</div>";
      html += '<div class="wps-mo-panel-row wps-mo-attachment-file-tools" data-attachment-id="' + esc(String(attachmentId)) + '" data-filename="' + esc(basename) + '">';
      html += '<span class="wps-mo-panel-label">' + esc(i18n.fileTools || "File tools") + "</span>";
      html += '<div class="wps-mo-file-tools-btns">';
      html += '<button type="button" class="button wps-mo-replace-btn"><span class="dashicons dashicons-upload" aria-hidden="true"></span>' + esc(i18n.replaceFile || "Replace file") + "</button>";
      html += '<button type="button" class="button wps-mo-rename-btn"><span class="dashicons dashicons-edit" aria-hidden="true"></span>' + esc(i18n.rename || "Rename") + "</button>";
      if (isImage) {
        html += '<button type="button" class="button wps-mo-regenerate-btn"><span class="dashicons dashicons-image-rotate" aria-hidden="true"></span>' + esc(i18n.regenerateThumbnails || "Regenerate thumbnails") + "</button>";
      }
      html += '<input type="file" class="wps-mo-replace-input" hidden />';
      html += "</div></div></div></div>";
      $target.append(html);
      const toolsEl = $target.find(".wps-mo-attachment-file-tools").last().get(0);
      if (toolsEl) {
        toolsEl._wpsMoView = view;
      }
    }
    function setFileToolsDisabled(root, disabled) {
      if (!root) {
        return;
      }
      root.querySelectorAll(".wps-mo-file-tools-btns button").forEach(function(btn) {
        btn.disabled = disabled;
      });
    }
    function bustCachedUrl(url, stamp) {
      if (!url) {
        return url;
      }
      const token = stamp || Date.now();
      return url + (url.indexOf("?") >= 0 ? "&" : "?") + "_wpsv=" + token;
    }
    function refreshAttachmentDetailsView(view, attachment) {
      if (!view || !attachment) {
        return;
      }
      view.model.set(attachment);
      if (typeof view.render === "function") {
        view.render();
      }
      injectAttachmentPanel(view);
      const stamp = Date.now();
      const previewUrl = attachment.sizes && attachment.sizes.full && attachment.sizes.full.url || attachment.sizes && attachment.sizes.large && attachment.sizes.large.url || attachment.url || attachment.icon;
      const thumbUrl = attachment.sizes && attachment.sizes.thumbnail && attachment.sizes.thumbnail.url || previewUrl;
      if (view.$el && previewUrl) {
        view.$el.find("img.details-image").attr("src", bustCachedUrl(previewUrl, stamp));
      }
      const id = attachment.id;
      if (id) {
        document.querySelectorAll(
          '.attachments .attachment[data-id="' + id + '"] img, li.attachment[data-id="' + id + '"] img'
        ).forEach(function(img) {
          img.src = bustCachedUrl(thumbUrl || previewUrl, stamp);
        });
      }
    }
    function refreshClassicAttachmentPreview(attachment) {
      if (!attachment || !attachment.id) {
        return;
      }
      const id = attachment.id;
      const stamp = Date.now();
      const previewUrl = attachment.sizes && attachment.sizes.full && attachment.sizes.full.url || attachment.sizes && attachment.sizes.large && attachment.sizes.large.url || attachment.url || attachment.icon;
      document.querySelectorAll(
        "#media-head-" + id + " img.thumbnail, #thumbnail-head-" + id + " img, .wp_attachment_image img.thumbnail"
      ).forEach(function(img) {
        img.src = bustCachedUrl(previewUrl, stamp);
      });
      const video = document.querySelector(
        "#media-head-" + id + " video, .wp_attachment_holder video"
      );
      if (video && attachment.url) {
        const bustedUrl = bustCachedUrl(attachment.url, stamp);
        video.querySelectorAll("source").forEach(function(source) {
          source.src = bustedUrl;
        });
        if (!video.querySelector("source")) {
          video.src = bustedUrl;
        }
        if (typeof video.load === "function") {
          video.load();
        }
      }
      if (attachment.url) {
        const urlInput = document.getElementById("attachment_url");
        if (urlInput) {
          urlInput.value = attachment.url;
        }
        const downloadLink = document.querySelector(".misc-pub-download a");
        if (downloadLink) {
          downloadLink.href = attachment.url;
        }
      }
      if (attachment.filename) {
        const filenameEl = document.querySelector(".misc-pub-filename strong");
        if (filenameEl) {
          filenameEl.textContent = attachment.filename;
        }
        const basename = String(attachment.filename).replace(/\.[^.]+$/, "");
        document.querySelectorAll(
          '.wps-mo-classic-file-tools[data-attachment-id="' + id + '"], .wps-mo-attachment-file-tools[data-attachment-id="' + id + '"]'
        ).forEach(function(el) {
          el.setAttribute("data-filename", basename);
        });
      }
      if (attachment.sizes && attachment.sizes.full) {
        const dims = document.getElementById("media-dims-" + id);
        if (dims) {
          dims.textContent = attachment.sizes.full.width + " by " + attachment.sizes.full.height + " pixels";
        }
      }
    }
    function isClassicAttachmentPanel(root) {
      if (cfg.context === "attachment-edit") {
        return true;
      }
      return !!(root && root.closest && root.closest(".wps-mo-classic-panel-wrap, .wps-mo-classic-file-tools"));
    }
    function performFileAction(attachmentId, payload, formData, options) {
      const opts = options || {};
      const body = formData || payload;
      return api("/actions/media-file", "POST", body).then(function(data) {
        if (opts.view && data && data.attachment) {
          refreshAttachmentDetailsView(opts.view, data.attachment);
        } else if (data && data.attachment && isClassicAttachmentPanel(opts.root)) {
          refreshClassicAttachmentPreview(data.attachment);
        } else if (opts.reload) {
          window.location.reload();
        } else if (opts.root && data && data.attachment && data.attachment.filename) {
          const next = String(data.attachment.filename).replace(/\.[^.]+$/, "");
          opts.root.setAttribute("data-filename", next);
        }
        return data;
      });
    }
    function getFileToolsRoot(el) {
      return el ? el.closest(
        ".wps-mo-classic-file-tools, .wps-mo-attachment-file-tools, .wps-mo-attachment-panel, .wps-mo-classic-panel-wrap"
      ) : null;
    }
    function getAttachmentIdFromRoot(root) {
      if (!root) {
        return 0;
      }
      const attr = root.getAttribute("data-attachment-id");
      if (attr) {
        return parseInt(attr, 10) || 0;
      }
      if (root._wpsMoView && root._wpsMoView.model) {
        return parseInt(root._wpsMoView.model.get("id"), 10) || 0;
      }
      return 0;
    }
    function bindFileToolsDelegation() {
      if (!document.body || document.body._wpsMoFileToolsDelegation) {
        return;
      }
      document.body._wpsMoFileToolsDelegation = true;
      document.body.addEventListener("click", function(e) {
        const replaceBtn = e.target.closest(".wps-mo-replace-btn");
        if (replaceBtn) {
          const root = getFileToolsRoot(replaceBtn);
          if (!root) {
            return;
          }
          e.preventDefault();
          const input = root.querySelector(".wps-mo-replace-input");
          if (input) {
            input.click();
          }
          return;
        }
        const renameBtn = e.target.closest(".wps-mo-rename-btn");
        if (renameBtn) {
          const root = getFileToolsRoot(renameBtn);
          if (!root) {
            return;
          }
          e.preventDefault();
          const attachmentId = getAttachmentIdFromRoot(root);
          if (!attachmentId) {
            return;
          }
          let current = root.getAttribute("data-filename") || "";
          if (!current && root._wpsMoView && root._wpsMoView.model) {
            current = String(root._wpsMoView.model.get("filename") || "").replace(
              /\.[^.]+$/,
              ""
            );
          }
          const name = window.prompt(i18n.renameFile || "New filename", current);
          if (!name || !name.trim()) {
            return;
          }
          setFileToolsDisabled(root, true);
          performFileAction(
            attachmentId,
            {
              op: "rename",
              id: attachmentId,
              basename: name.trim()
            },
            null,
            {
              view: root._wpsMoView || null,
              root
            }
          ).catch(function(err) {
            window.alert(apiErrorMessage(err));
          }).then(function() {
            setFileToolsDisabled(root, false);
          });
          return;
        }
        const regenBtn = e.target.closest(".wps-mo-regenerate-btn");
        if (regenBtn) {
          const root = getFileToolsRoot(regenBtn);
          if (!root) {
            return;
          }
          e.preventDefault();
          const attachmentId = getAttachmentIdFromRoot(root);
          if (!attachmentId) {
            return;
          }
          setFileToolsDisabled(root, true);
          performFileAction(
            attachmentId,
            {
              op: "regenerate",
              id: attachmentId
            },
            null,
            {
              view: root._wpsMoView || null,
              root
            }
          ).catch(function(err) {
            window.alert(apiErrorMessage(err));
          }).then(function() {
            setFileToolsDisabled(root, false);
          });
        }
      });
      document.body.addEventListener("change", function(e) {
        if (e.target.matches(".wps-mo-folder-select[data-classic-folder-select]")) {
          const select = e.target;
          const root2 = getFileToolsRoot(select);
          const attachmentId2 = getAttachmentIdFromRoot(root2);
          if (!attachmentId2) {
            return;
          }
          const folderId = parseInt(select.value, 10) || 0;
          const previousAttr = select.getAttribute("data-previous-folder");
          const previous = previousAttr !== null && previousAttr !== "" ? parseInt(previousAttr, 10) || 0 : null;
          if (previous !== null && folderId === previous) {
            return;
          }
          select.disabled = true;
          assignIdsToFolder([attachmentId2], folderId, { skipGridRefresh: true }).then(function() {
            select.setAttribute("data-previous-folder", String(folderId));
          }).catch(function(err) {
            if (previous !== null) {
              select.value = String(previous);
            }
            window.alert(err.message || "Could not move attachment.");
          }).then(function() {
            select.disabled = false;
          });
          return;
        }
        if (!e.target.matches(".wps-mo-replace-input")) {
          return;
        }
        const root = getFileToolsRoot(e.target);
        if (!root) {
          return;
        }
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) {
          return;
        }
        const attachmentId = getAttachmentIdFromRoot(root);
        if (!attachmentId) {
          return;
        }
        const formData = new FormData();
        formData.append("op", "replace");
        formData.append("id", String(attachmentId));
        formData.append("file", file);
        setFileToolsDisabled(root, true);
        performFileAction(attachmentId, null, formData, {
          view: root._wpsMoView || null,
          root
        }).catch(function(err) {
          window.alert(apiErrorMessage(err));
        }).then(function() {
          setFileToolsDisabled(root, false);
        });
      });
    }
    function patchAttachmentDetailsViews() {
      if (!window.wp || !wp.media || !wp.media.view || !wp.media.view.Attachment) {
        return false;
      }
      const Details = wp.media.view.Attachment.Details;
      if (!Details) {
        return false;
      }
      function extendDetails(View) {
        if (!View || View.prototype._wpsMoFolderPatched) {
          return View;
        }
        const parentEvents = typeof View.prototype.events === "function" ? View.prototype.events() : View.prototype.events || {};
        return View.extend({
          _wpsMoFolderPatched: true,
          events: Object.assign({}, parentEvents, {
            "change .wps-mo-folder-select": "wpsMoOnFolderChange"
          }),
          render: function() {
            View.prototype.render.apply(this, arguments);
            injectAttachmentPanel(this);
            return this;
          },
          wpsMoOnFolderChange: function(e) {
            const select = e.currentTarget || e.target;
            const folderId = parseInt(select.value, 10) || 0;
            const attachmentId = this.model.get("id");
            const previous = parseInt(this.model.get("wp_superpowers_folder_id"), 10) || 0;
            const view = this;
            if (folderId === previous) {
              return;
            }
            select.disabled = true;
            assignIdsToFolder([attachmentId], folderId, { skipGridRefresh: true }).then(function() {
              view.model.set("wp_superpowers_folder_id", folderId);
              const active = state.active;
              if (!active) {
                return;
              }
              const folder = state.folders.find(function(f) {
                return f.slug === active;
              });
              const staysVisible = active === "__uncategorized__" && folderId === 0 || folder && parseInt(folder.id, 10) === folderId;
              if (!staysVisible) {
                filterGrid(active);
              }
            }).catch(function(err) {
              select.value = String(previous);
              window.alert(err.message || "Could not move attachment.");
            }).then(function() {
              select.disabled = false;
            });
          }
        });
      }
      const TwoColumn = Details.TwoColumn;
      wp.media.view.Attachment.Details = extendDetails(Details);
      if (TwoColumn) {
        wp.media.view.Attachment.Details.TwoColumn = extendDetails(TwoColumn);
      }
      return true;
    }
    function esc(str) {
      const d = document.createElement("div");
      d.textContent = str == null ? "" : String(str);
      return d.innerHTML;
    }
    function isListMode() {
      return document.body.classList.contains("mode-list") || state.mode === "list";
    }
    function getSelectedIds() {
      if (isListMode()) {
        return Array.prototype.slice.call(document.querySelectorAll('#the-list input[name="media[]"]:checked')).map(function(el) {
          return parseInt(el.value, 10);
        }).filter(function(id) {
          return id > 0;
        });
      }
      try {
        if (window.wp && wp.media && wp.media.frame) {
          const selection = wp.media.frame.state().get("selection");
          if (selection && selection.length) {
            return selection.map(function(model) {
              return model.get("id");
            });
          }
        }
        const checked = document.querySelectorAll(
          ".attachments .attachment.selected, .attachments-browser .attachment.selected"
        );
        const ids = [];
        checked.forEach(function(el) {
          const id = parseInt(el.getAttribute("data-id"), 10);
          if (id) {
            ids.push(id);
          }
        });
        return ids;
      } catch (e) {
        return [];
      }
    }
    function filterList(slug) {
      const url = new URL(window.location.href);
      url.searchParams.delete("paged");
      url.searchParams.delete(TAX);
      if (!slug) {
        url.searchParams.delete(FILTER_KEY);
      } else {
        url.searchParams.set(FILTER_KEY, slug);
      }
      window.location.href = url.toString();
    }
    function filterGrid(slug) {
      state.active = slug || "";
      renderTree();
      try {
        if (!window.wp || !wp.media || !wp.media.frame) {
          return;
        }
        const library = wp.media.frame.state().get("library");
        if (!library) {
          return;
        }
        const props = library.props;
        props.unset(TAX);
        props.unset(FILTER_KEY);
        if (slug) {
          props.set(FILTER_KEY, slug);
        }
      } catch (e) {
      }
    }
    function selectFolder(slug) {
      if (isListMode()) {
        filterList(slug);
      } else {
        filterGrid(slug);
      }
    }
    function renderFolderItem(folder) {
      const isActive = state.active === folder.slug;
      const icon = folder.icon || "category";
      const color = folder.color || "";
      const iconStyle = color ? ' style="color:' + esc(color) + '"' : "";
      let html = '<li class="wps-mo-item' + (isActive ? " is-active" : "") + '" data-id="' + folder.id + '" data-slug="' + esc(folder.slug) + '" data-folder-id="' + folder.id + '">';
      html += '<div class="wps-mo-row">';
      html += '<button type="button" class="wps-mo-folder" data-select="' + esc(folder.slug) + '">';
      html += '<span class="wps-mo-icon dashicons dashicons-' + esc(icon) + '"' + iconStyle + "></span>";
      html += '<span class="wps-mo-name">' + esc(folder.name) + "</span>";
      html += '<span class="wps-mo-count">' + (folder.count || 0) + "</span>";
      html += "</button>";
      html += '<button type="button" class="wps-mo-menu-btn" data-menu="' + folder.id + '" title="\u22EF">\u22EF</button>';
      html += "</div>";
      html += '<div class="wps-mo-actions" data-actions="' + folder.id + '" hidden>';
      html += '<button type="button" data-act="rename" data-id="' + folder.id + '" data-name="' + esc(folder.name) + '">' + esc(i18n.rename || "Rename") + "</button>";
      html += '<button type="button" data-act="delete" data-id="' + folder.id + '">' + esc(i18n.delete || "Delete") + "</button>";
      html += '<div class="wps-mo-style-row">';
      html += '<span class="wps-mo-style-label">' + esc(i18n.color || "Color") + "</span>";
      html += '<div class="wps-mo-swatches">';
      FOLDER_COLORS.forEach(function(hex) {
        const isSelected = (color || "") === hex;
        html += '<button type="button" class="wps-mo-swatch' + (isSelected ? " is-selected" : "") + (hex ? "" : " is-none") + '" data-style-color="' + esc(hex) + '" data-id="' + folder.id + '" title="' + esc(hex || (i18n.defaultColor || "Default")) + '"' + (hex ? ' style="background-color:' + esc(hex) + '"' : "") + "></button>";
      });
      html += "</div></div>";
      html += '<div class="wps-mo-style-row">';
      html += '<span class="wps-mo-style-label">' + esc(i18n.icon || "Icon") + "</span>";
      html += '<div class="wps-mo-swatches">';
      FOLDER_ICONS.forEach(function(iconName) {
        const isSelected = icon === iconName;
        html += '<button type="button" class="wps-mo-icon-swatch' + (isSelected ? " is-selected" : "") + '" data-style-icon="' + esc(iconName) + '" data-id="' + folder.id + '" title="' + esc(iconName) + '"><span class="dashicons dashicons-' + esc(iconName) + '"></span></button>';
      });
      html += "</div></div>";
      html += "</div>";
      html += "</li>";
      return html;
    }
    function renderTree() {
      const root = document.getElementById("wps-mo-tree");
      if (!root) {
        return;
      }
      const term = (state.filterTerm || "").toLowerCase().trim();
      const folders = term ? state.folders.filter(function(folder) {
        return String(folder.name || "").toLowerCase().indexOf(term) !== -1;
      }) : state.folders;
      let html = "";
      html += '<li class="wps-mo-item' + (!state.active ? " is-active" : "") + '" data-folder-id="all">';
      html += '<div class="wps-mo-row">';
      html += '<button type="button" class="wps-mo-folder" data-select="">';
      html += '<span class="wps-mo-icon dashicons dashicons-admin-media"></span>';
      html += '<span class="wps-mo-name">' + esc(i18n.allMedia || "All media") + "</span>";
      html += '<span class="wps-mo-count">' + state.allCount + "</span>";
      html += "</button></div></li>";
      html += '<li class="wps-mo-item' + (state.active === "__uncategorized__" ? " is-active" : "") + '" data-folder-id="0">';
      html += '<div class="wps-mo-row">';
      html += '<button type="button" class="wps-mo-folder" data-select="__uncategorized__">';
      html += '<span class="wps-mo-icon dashicons dashicons-category"></span>';
      html += '<span class="wps-mo-name">' + esc(i18n.uncategorized || "Uncategorized") + "</span>";
      html += '<span class="wps-mo-count">' + state.uncategorized + "</span>";
      html += "</button></div></li>";
      if (!folders.length) {
        html += '<li class="wps-mo-empty">' + esc(
          term ? i18n.noMatch || "No folders match." : i18n.noFolders || "No folders yet."
        ) + "</li>";
      } else {
        folders.forEach(function(folder) {
          html += renderFolderItem(folder);
        });
      }
      root.innerHTML = html;
    }
    function styleFolder(id, payload) {
      const body = Object.assign({ op: "style", id }, payload);
      api("/actions/media-folders", "POST", body).then(applyPayload).catch(function(e) {
        window.alert(e.message);
      });
    }
    function createFolder() {
      const name = window.prompt(i18n.folderName || "Folder name");
      if (!name || !name.trim()) {
        return;
      }
      api("/actions/media-folders", "POST", {
        op: "create",
        name: name.trim()
      }).then(applyPayload).catch(function(e) {
        window.alert(e.message);
      });
    }
    function renameFolder(id, current) {
      const name = window.prompt(i18n.folderName || "Folder name", current || "");
      if (!name || !name.trim()) {
        return;
      }
      api("/actions/media-folders", "POST", {
        op: "rename",
        id,
        name: name.trim()
      }).then(applyPayload).catch(function(e) {
        window.alert(e.message);
      });
    }
    function deleteFolder(id) {
      if (!window.confirm(i18n.confirmDelete || "Delete this folder?")) {
        return;
      }
      api("/actions/media-folders", "POST", {
        op: "delete",
        id
      }).then(applyPayload).catch(function(e) {
        window.alert(e.message);
      });
    }
    function assignIdsToFolder(ids, folderId, options) {
      if (!ids || !ids.length) {
        return Promise.reject(new Error(i18n.selectFiles || "Select one or more files first."));
      }
      const opts = options || {};
      return api("/actions/media-folders/assign", "POST", {
        ids,
        folder_id: parseInt(folderId, 10) || 0
      }).then(function(data) {
        applyPayload(data);
        if (opts.skipGridRefresh) {
          return data;
        }
        if (isListMode()) {
          window.location.reload();
        } else {
          filterGrid(state.active);
        }
        return data;
      });
    }
    function closeMoveMenu() {
      const menu = document.getElementById("wps-mo-move-menu");
      if (menu) {
        menu.classList.remove("is-open");
      }
    }
    function openMoveMenu() {
      const ids = getSelectedIds();
      if (!ids.length) {
        window.alert(i18n.selectFiles || "Select one or more files first.");
        return;
      }
      const menu = document.getElementById("wps-mo-move-menu");
      if (!menu) {
        return;
      }
      let html = '<li><button type="button" data-move-to="0">' + esc(i18n.uncategorized || "Uncategorized") + "</button></li>";
      state.folders.forEach(function(f) {
        html += '<li><button type="button" data-move-to="' + f.id + '">' + esc(f.name) + "</button></li>";
      });
      menu.innerHTML = html;
      menu.classList.add("is-open");
    }
    function findMediaContent() {
      if (isListMode()) {
        return document.querySelector("form#posts-filter");
      }
      return document.getElementById("wp-media-grid") || document.querySelector(".wrap .media-frame") || document.querySelector(".wrap .wp-filter");
    }
    function mount() {
      if (document.getElementById("wps-mo-sidebar")) {
        return true;
      }
      const target = findMediaContent();
      if (!target || !target.parentNode) {
        return false;
      }
      document.body.classList.add("wps-mo-active");
      const sidebar = document.createElement("aside");
      sidebar.id = "wps-mo-sidebar";
      sidebar.className = "wps-mo-sidebar";
      sidebar.innerHTML = '<div class="wps-mo-header"><strong>' + esc(i18n.folders || "Folders") + '</strong><div class="wps-mo-header-actions"><button type="button" class="button button-small" id="wps-mo-move-btn">' + esc(i18n.moveTo || "Move to") + '</button><button type="button" class="button button-small" id="wps-mo-add-root" title="' + esc(i18n.newFolder || "New folder") + '">+</button><ul id="wps-mo-move-menu" class="wps-mo-move-menu"></ul></div></div><div class="wps-mo-search-wrap"><input type="search" id="wps-mo-search" class="wps-mo-search" placeholder="' + esc(i18n.searchFolders || "Search folders\u2026") + '" autocomplete="off" /></div><ul id="wps-mo-tree" class="wps-mo-tree"></ul>';
      target.parentNode.insertBefore(sidebar, target);
      renderTree();
      bindEvents(sidebar);
      return true;
    }
    function bindEvents(sidebar) {
      const search = sidebar.querySelector("#wps-mo-search");
      if (search) {
        search.addEventListener("input", function() {
          state.filterTerm = search.value || "";
          renderTree();
        });
      }
      sidebar.addEventListener("click", function(e) {
        const moveTarget = e.target.closest("[data-move-to]");
        if (moveTarget) {
          e.preventDefault();
          const folderId = moveTarget.getAttribute("data-move-to");
          const ids = getSelectedIds();
          assignIdsToFolder(ids, folderId).catch(function(err) {
            window.alert(err.message);
          });
          return;
        }
        const colorBtn = e.target.closest("[data-style-color]");
        if (colorBtn) {
          e.preventDefault();
          styleFolder(parseInt(colorBtn.getAttribute("data-id"), 10), {
            color: colorBtn.getAttribute("data-style-color") || ""
          });
          return;
        }
        const iconBtn = e.target.closest("[data-style-icon]");
        if (iconBtn) {
          e.preventDefault();
          styleFolder(parseInt(iconBtn.getAttribute("data-id"), 10), {
            icon: iconBtn.getAttribute("data-style-icon") || "category"
          });
          return;
        }
        const t = e.target.closest(
          "[data-select], [data-menu], [data-act], #wps-mo-add-root, #wps-mo-move-btn"
        );
        if (!t) {
          return;
        }
        if (t.id === "wps-mo-add-root") {
          e.preventDefault();
          closeMoveMenu();
          createFolder();
          return;
        }
        if (t.id === "wps-mo-move-btn") {
          e.preventDefault();
          e.stopPropagation();
          const menu = document.getElementById("wps-mo-move-menu");
          if (menu && menu.classList.contains("is-open")) {
            closeMoveMenu();
          } else {
            openMoveMenu();
          }
          return;
        }
        if (t.hasAttribute("data-select")) {
          e.preventDefault();
          closeMoveMenu();
          selectFolder(t.getAttribute("data-select"));
          return;
        }
        if (t.hasAttribute("data-menu")) {
          e.preventDefault();
          closeMoveMenu();
          const id = t.getAttribute("data-menu");
          const panel = sidebar.querySelector('[data-actions="' + id + '"]');
          if (!panel) {
            return;
          }
          const wasHidden = panel.hasAttribute("hidden");
          sidebar.querySelectorAll("[data-actions]").forEach(function(el) {
            el.setAttribute("hidden", "");
          });
          if (wasHidden) {
            panel.removeAttribute("hidden");
          }
          return;
        }
        if (t.hasAttribute("data-act")) {
          e.preventDefault();
          const act = t.getAttribute("data-act");
          const id = parseInt(t.getAttribute("data-id"), 10);
          if (act === "rename") {
            renameFolder(id, t.getAttribute("data-name"));
          } else if (act === "delete") {
            deleteFolder(id);
          }
        }
      });
      document.addEventListener("click", function(e) {
        if (!e.target.closest("#wps-mo-sidebar")) {
          closeMoveMenu();
        }
      });
      bindFolderDropTargets(sidebar);
    }
    function makeAttachmentsDraggable(root) {
      if (!root) {
        return;
      }
      root.querySelectorAll(".attachment").forEach(function(el) {
        if (!el.getAttribute("draggable")) {
          el.setAttribute("draggable", "true");
        }
      });
    }
    function bindGridDragDrop() {
      if (isListMode()) {
        return;
      }
      bindUploaderOverlayGuard();
      const browser = document.querySelector(".attachments-browser") || document.querySelector("#wp-media-grid") || document.querySelector(".media-frame-content");
      if (!browser || browser._wpsMoDragBound) {
        return;
      }
      browser._wpsMoDragBound = true;
      const observeRoot = function() {
        const attachments = browser.querySelector(".attachments");
        if (!attachments) {
          return false;
        }
        makeAttachmentsDraggable(attachments);
        const observer = new MutationObserver(function() {
          makeAttachmentsDraggable(attachments);
        });
        observer.observe(attachments, { childList: true, subtree: true });
        return true;
      };
      if (!observeRoot()) {
        let tries = 0;
        const retry = function() {
          if (observeRoot() || tries > 40) {
            return;
          }
          tries += 1;
          window.setTimeout(retry, 200);
        };
        retry();
      }
      browser.addEventListener("dragstart", function(e) {
        const attachment = e.target.closest(".attachment");
        if (!attachment || !e.dataTransfer) {
          return;
        }
        const id = parseInt(attachment.getAttribute("data-id"), 10);
        if (!id) {
          return;
        }
        let ids = getSelectedIds();
        if (ids.indexOf(id) === -1) {
          ids = [id];
        }
        e.dataTransfer.setData("application/json", JSON.stringify({ ids }));
        e.dataTransfer.setData("text/plain", String(id));
        e.dataTransfer.effectAllowed = "move";
        attachment.classList.add("wps-mo-dragging");
        beginInternalDrag();
      });
      browser.addEventListener("dragend", function(e) {
        const attachment = e.target.closest(".attachment");
        if (attachment) {
          attachment.classList.remove("wps-mo-dragging");
        }
        document.querySelectorAll(".wps-mo-item.is-drop-target").forEach(function(el) {
          el.classList.remove("is-drop-target");
        });
        endInternalDrag();
      });
    }
    function makeListRowsDraggable(root) {
      if (!root) {
        return;
      }
      root.querySelectorAll("tr").forEach(function(el) {
        if (el.getAttribute("draggable")) {
          return;
        }
        const checkbox = el.querySelector('input[name="media[]"]');
        if (!checkbox) {
          return;
        }
        el.setAttribute("draggable", "true");
      });
    }
    function bindListDragDrop() {
      if (!isListMode()) {
        return;
      }
      bindUploaderOverlayGuard();
      const list = document.getElementById("the-list");
      if (!list || list._wpsMoDragBound) {
        return;
      }
      list._wpsMoDragBound = true;
      makeListRowsDraggable(list);
      const observer = new MutationObserver(function() {
        makeListRowsDraggable(list);
      });
      observer.observe(list, { childList: true, subtree: true });
      list.addEventListener("dragstart", function(e) {
        const row = e.target.closest("tr");
        if (!row || !e.dataTransfer) {
          return;
        }
        const checkbox = row.querySelector('input[name="media[]"]');
        if (!checkbox) {
          return;
        }
        const id = parseInt(checkbox.value, 10);
        if (!id) {
          return;
        }
        let ids = getSelectedIds();
        if (ids.indexOf(id) === -1) {
          ids = [id];
        }
        e.dataTransfer.setData("application/json", JSON.stringify({ ids }));
        e.dataTransfer.setData("text/plain", String(id));
        e.dataTransfer.effectAllowed = "move";
        row.classList.add("wps-mo-dragging");
        beginInternalDrag();
      });
      list.addEventListener("dragend", function(e) {
        const row = e.target.closest("tr");
        if (row) {
          row.classList.remove("wps-mo-dragging");
        }
        document.querySelectorAll(".wps-mo-item.is-drop-target").forEach(function(el) {
          el.classList.remove("is-drop-target");
        });
        endInternalDrag();
      });
    }
    function bindFolderDropTargets(sidebar) {
      const tree = sidebar.querySelector("#wps-mo-tree");
      if (!tree) {
        return;
      }
      tree.addEventListener("dragover", function(e) {
        const item = e.target.closest(".wps-mo-item[data-folder-id]");
        if (!item) {
          return;
        }
        const folderId = item.getAttribute("data-folder-id");
        if (!folderId || folderId === "all") {
          return;
        }
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        tree.querySelectorAll(".wps-mo-item.is-drop-target").forEach(function(el) {
          if (el !== item) {
            el.classList.remove("is-drop-target");
          }
        });
        item.classList.add("is-drop-target");
      });
      tree.addEventListener("dragleave", function(e) {
        const item = e.target.closest(".wps-mo-item");
        if (!item) {
          return;
        }
        if (!item.contains(e.relatedTarget)) {
          item.classList.remove("is-drop-target");
        }
      });
      tree.addEventListener("drop", function(e) {
        const item = e.target.closest(".wps-mo-item[data-folder-id]");
        if (!item) {
          return;
        }
        e.preventDefault();
        item.classList.remove("is-drop-target");
        const folderId = item.getAttribute("data-folder-id");
        if (!folderId || folderId === "all") {
          return;
        }
        let ids = [];
        try {
          const raw = e.dataTransfer.getData("application/json");
          if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.ids)) {
              ids = parsed.ids.map(function(v) {
                return parseInt(v, 10);
              }).filter(function(v) {
                return v > 0;
              });
            }
          }
        } catch (err) {
          ids = [];
        }
        if (!ids.length) {
          const single = parseInt(e.dataTransfer.getData("text/plain"), 10);
          if (single) {
            ids = [single];
          }
        }
        if (!ids.length) {
          return;
        }
        assignIdsToFolder(ids, folderId).catch(function(err) {
          window.alert(err.message);
        });
      });
    }
    function patchGridLibrary() {
      let detailTries = 0;
      const patchDetails = function() {
        if (patchAttachmentDetailsViews()) {
          return;
        }
        detailTries += 1;
        if (detailTries < 40) {
          window.setTimeout(patchDetails, 100);
        }
      };
      patchDetails();
      const tryLibrary = function(attempts) {
        if (attempts <= 0) {
          return;
        }
        const ready = wp.media && wp.media.frame && wp.media.frame.state && wp.media.frame.state().get("library");
        if (ready) {
          bindLibraryLifecycleHooks();
          bindGridDragDrop();
          patchMediaUploaderShow();
          if (cfg.active && !isListMode()) {
            filterGrid(cfg.active);
          }
          return;
        }
        window.setTimeout(function() {
          tryLibrary(attempts - 1);
        }, 200);
      };
      tryLibrary(25);
    }
    function init() {
      bindFileToolsDelegation();
      initClassicFolderSelects();
      if (cfg.context === "attachment-edit") {
        return;
      }
      let tries = 0;
      const attempt = function() {
        if (mount()) {
          if (isListMode()) {
            bindListDragDrop();
          } else {
            patchGridLibrary();
          }
          return;
        }
        tries += 1;
        if (tries < 40) {
          window.setTimeout(attempt, 100);
        }
      };
      attempt();
    }
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  })();
})();
//# sourceMappingURL=media-organizer.js.map
