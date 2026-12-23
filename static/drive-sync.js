/*
 * Google Drive sync for the saved items, with no server of ours in between.
 *
 * The visitor signs in with Google in the browser; this page then reads and writes files in the
 * app's own hidden Drive folder (scope drive.appdata), which only this Google client can see.
 * What the visitor saved (`kept`) travels, and the recent list as titles and places only (below). Settings,
 * AI keys and the access token never do. The access token (valid about an hour, only for this app's hidden Drive folder) is kept in
 * localStorage with its expiry, so a reload or a new visit within the hour stays connected without a
 * tap; after that Google offers no silent renewal in a browser, so the visitor signs in again.
 *
 * Apps that share a Google Cloud project share that folder, so each file is marked with its app
 * (`prefix`) and another app's files are ignored. Files written before the mark existed have none and
 * are read by all, as before.
 *
 * One Drive file per saved item, named from a hash of the item's id, so two devices saving different
 * items never rewrite each other's file. Each file carries its item's `savedAt` in appProperties and
 * a deleted item stays behind as an empty file marked `del`, so a delete on one device is not undone
 * by another that still holds the item. The newer `savedAt` wins, per item (clocks are the devices'
 * own, so two edits in the same few seconds can resolve either way).
 *
 * The recently read list travels too, but not as saved items: each device writes one small file of its
 * own (`recent-<device>`, titles and places only, never page text) and never touches another device's,
 * so two devices cannot overwrite each other. Each device shows the union of all the files, newest
 * first. A device whose file has not changed for 90 days is forgotten.
 *
 * Learned marks (`marks`) are flat maps in localStorage, too many and too small for a file each.
 * Each device writes one file (`marks-<device>`) holding every entry it knows as [when, value], a
 * removed one with a null value, and takes the newest of each entry from all the files.
 *
 * Drive content is untrusted input: every downloaded item goes through the app's `validate` before
 * it reaches the store, and one that fails is left alone, never overwritten.
 *
 * `reconcile` is pure and has no browser dependency, so it can be run and tested under Node.
 */
(function (root) {
  "use strict";

  var SCOPE = "https://www.googleapis.com/auth/drive.appdata";
  var API = "https://www.googleapis.com/drive/v3";
  var UPLOAD = "https://www.googleapis.com/upload/drive/v3";
  var GSI_SRC = "https://accounts.google.com/gsi/client";
  var NAME_PATTERN = /^item-[0-9a-f]{40}$/;
  var RECENT_NAME = /^recent-[0-9a-f]{16}$/;
  var MARKS_NAME = /^marks-[0-9a-f]{16}$/;
  var RECENT_MAX = 120;
  var TOMBSTONE_MS = 90 * 24 * 60 * 60 * 1000;
  var CHANGE_DELAY_MS = 5000;
  var STALE_MS = 60 * 1000;
  // A tap this close to the end of the hour renews the sign-in already, so a sync never meets an expired one.
  var RENEW_AHEAD_MS = 5 * 60 * 1000;
  // How long the notice shows before Google's window opens. Well inside the few seconds a browser
  // allows between a tap and a window opened for it.
  var NOTICE_MS = 2500;
  var PARALLEL = 4;

  function SyncError(code, message) {
    var error = new Error(message);
    error.name = "SyncError";
    error.code = code; // "auth", "network" or "drive"
    return error;
  }

  // What to do so local and remote agree. `local` and `remote` map a file name to the saved item
  // ({savedAt}) or the Drive file ({fileId, sa, del}); `ledger` is what this device last synced
  // ({sa}). `deleted` maps the names of the items the visitor deleted or unsaved here to true: only
  // those are marked deleted on Drive. An item that is merely missing here (the browser dropped this
  // site's storage, say) is never taken as a deletion; Drive's copy is brought back instead.
  function reconcile(local, remote, ledger, now, deleted) {
    deleted = deleted || {};
    var names = {};
    [local, remote, ledger].forEach(function (map) {
      Object.keys(map).forEach(function (name) { names[name] = true; });
    });
    var actions = [];
    Object.keys(names).forEach(function (name) {
      var l = local[name];
      var r = remote[name];
      var e = ledger[name];
      if (l && !r) {
        actions.push({ type: "push", name: name, sa: l.savedAt });
      } else if (l && r && !r.del) {
        if (r.sa > l.savedAt) actions.push({ type: "pull", name: name, fileId: r.fileId, sa: r.sa });
        else if (r.sa < l.savedAt) actions.push({ type: "push", name: name, fileId: r.fileId, sa: l.savedAt });
        else actions.push({ type: "note", name: name, sa: r.sa });
      } else if (l && r) {
        if (r.sa > l.savedAt) actions.push({ type: "removeLocal", name: name });
        else actions.push({ type: "push", name: name, fileId: r.fileId, sa: l.savedAt });
      } else if (r && !r.del) {
        if (e && r.sa <= e.sa && deleted[name]) actions.push({ type: "tombstone", name: name, fileId: r.fileId, sa: now });
        else actions.push({ type: "pull", name: name, fileId: r.fileId, sa: r.sa });
      } else if (r) {
        if (now - r.sa > TOMBSTONE_MS) actions.push({ type: "prune", name: name, fileId: r.fileId });
        else actions.push({ type: "forget", name: name });
      } else {
        actions.push({ type: "forget", name: name });
      }
    });
    return actions;
  }

  // The entries this device writes to its own recent file: what it has now and what the file already
  // held, minus what was hidden. A device whose storage was cleared therefore never writes an empty list
  // over a file that had entries.
  function mergeOwnRecents(current, previous, hidden) {
    var best = {};
    (previous || []).concat(current || []).forEach(function (entry) {
      if (!best[entry.id] || best[entry.id].at <= entry.at) best[entry.id] = entry;
    });
    return Object.keys(best).map(function (id) { return best[id]; }).filter(function (entry) {
      return entry.at > (hidden[entry.id] || 0);
    }).sort(function (a, b) { return b.at - a.at; }).slice(0, RECENT_MAX);
  }

  // Folds what this device's stores hold now into what it knew: a changed entry is stamped `now`, and
  // one that left a store that was read is kept as removed. `first` is a device that never synced marks:
  // its undated values are older than anything already on Drive.
  function noteMarks(known, current, read, now, first) {
    var out = Object.assign({}, known);
    Object.keys(current).forEach(function (key) {
      var value = current[key];
      if (out[key] && out[key][1] === value) return;
      var dated = typeof value === "string" ? Date.parse(value) : NaN;
      out[key] = [out[key] ? now : dated || (first ? 1 : now), value];
    });
    Object.keys(out).forEach(function (key) {
      if (out[key][1] !== null && read[key.split("|")[0]] && !(key in current)) out[key] = [now, null];
    });
    return out;
  }

  function hex(buffer) {
    return Array.prototype.map.call(new Uint8Array(buffer), function (byte) {
      return ("0" + byte.toString(16)).slice(-2);
    }).join("");
  }

  function nameOf(id, subtle) {
    var bytes = new TextEncoder().encode(id);
    return subtle.digest("SHA-256", bytes).then(function (digest) {
      return "item-" + hex(digest).slice(0, 40);
    });
  }

  function mapLimit(items, limit, run) {
    var next = 0;
    function worker() {
      if (next >= items.length) return Promise.resolve();
      var item = items[next++];
      return run(item).then(worker);
    }
    var workers = [];
    for (var i = 0; i < Math.min(limit, items.length); i++) workers.push(worker());
    return Promise.all(workers);
  }

  function multipart(metadata, content) {
    var boundary = "drivesync" + Math.random().toString(36).slice(2);
    var body = "--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" +
      JSON.stringify(metadata) + "\r\n--" + boundary + "\r\nContent-Type: application/json\r\n\r\n" +
      content + "\r\n--" + boundary + "--";
    return { body: body, type: "multipart/related; boundary=" + boundary };
  }

  // options: clientId, prefix (storage keys), store {listKept, put, remove}, recents {own() -> {entries, hidden},
  // receive({entries, hidden}) -> changed} for the recent list, marks {name: storage key} for the flat
  // maps of learned marks, validate(item) -> item
  // (throws on a bad one), onPulled() after the local store changed, and for tests fetch, subtle,
  // local, now.
  function create(options) {
    var clientId = options.clientId || "";
    var store = options.store;
    var fetchFn = options.fetch || function () { return root.fetch.apply(root, arguments); };
    var subtle = options.subtle || (root.crypto && root.crypto.subtle);
    var local = options.local || root.localStorage;
    var now = options.now || Date.now;
    var enabledKey = options.prefix + ":drive-on";
    var ledgerKey = options.prefix + ":drive-ledger";
    var tokenKey = options.prefix + ":drive-token";
    var accountKey = options.prefix + ":drive-account";
    var deviceKey = options.prefix + ":drive-device";
    var recentSigKey = options.prefix + ":drive-recent-sig";
    var deletedKey = options.prefix + ":drive-deleted";
    var marksKey = options.prefix + ":drive-marks";

    var status = { phase: clientId ? "signedOut" : "off", at: 0, detail: "", skipped: 0 };
    var listeners = [];
    var running = null;
    var again = false;
    var changeTimer = null;
    var tokenClient = null;
    var recentFiles = {};
    var marksFiles = {};
    var gsiPromise = null;
    var pendingToken = null;
    var renewalDeclined = false;
    var asking = false;
    var expiryTimer = null;
    var lastSyncAt = 0;

    function setStatus(phase, detail, extra) {
      status = { phase: phase, at: now(), detail: detail || "", skipped: (extra && extra.skipped) || 0 };
      listeners.forEach(function (listener) { listener(status); });
    }

    function read(storage, key) {
      try { return storage.getItem(key); } catch (err) { return null; }
    }
    function write(storage, key, value) {
      try {
        if (value === null) storage.removeItem(key); else storage.setItem(key, value);
      } catch (err) { /* private browsing: the choice holds until the page is reloaded */ }
    }

    function readLedger() {
      try {
        var parsed = JSON.parse(read(local, ledgerKey) || "{}");
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
      } catch (err) {
        return {};
      }
    }

    // The ids the visitor deleted or unsaved here (id -> when), kept until Drive has been told. Only these
    // are marked deleted on Drive; see reconcile.
    function readDeleted() {
      try {
        var parsed = JSON.parse(read(local, deletedKey) || "{}");
        return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
      } catch (err) {
        return {};
      }
    }

    function cachedToken() {
      try {
        var stored = JSON.parse(read(local, tokenKey) || "null");
        if (stored && typeof stored.token === "string" && stored.exp - 60000 > now()) return stored.token;
      } catch (err) { /* a damaged value is the same as none */ }
      return null;
    }

    function loadGsi() {
      if (gsiPromise) return gsiPromise;
      gsiPromise = new Promise(function (resolve, reject) {
        if (root.google && root.google.accounts && root.google.accounts.oauth2) {
          resolve();
          return;
        }
        var script = root.document.createElement("script");
        script.src = GSI_SRC;
        script.async = true;
        script.onload = function () { resolve(); };
        script.onerror = function () {
          gsiPromise = null;
          reject(SyncError("network", "Google sign-in could not be loaded"));
        };
        root.document.head.appendChild(script);
      }).then(function () {
        // Set up the token client now, not inside the tap: a first request made in the same moment as
        // the setup can open Google's window late, and Chrome then blocks it as a popup.
        ensureTokenClient();
      });
      return gsiPromise;
    }

    function ensureTokenClient() {
      if (tokenClient) return tokenClient;
      tokenClient = root.google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: SCOPE,
        callback: function (response) {
          var pending = pendingToken;
          pendingToken = null;
          if (!pending) return;
          if (response.error || !response.access_token) {
            pending.reject(SyncError("auth", response.error || "no token"));
            return;
          }
          write(local, tokenKey, JSON.stringify({
            token: response.access_token,
            exp: now() + Number(response.expires_in || 3600) * 1000,
          }));
          armExpiry();
          pending.resolve(response.access_token);
        },
        error_callback: function (failure) {
          var pending = pendingToken;
          pendingToken = null;
          if (pending) pending.reject(SyncError("auth", (failure && failure.type) || "sign-in closed"));
        },
      });
      return tokenClient;
    }

    // A page left open past the hour: when the sign-in is nearly up, say so (the strip at the top) without
    // waiting for a failed sync, so the next tap renews it and no reload is needed.
    function armExpiry() {
      clearTimeout(expiryTimer);
      var stored = null;
      try { stored = JSON.parse(read(local, tokenKey) || "null"); } catch (err) { return; }
      if (!stored || typeof stored.exp !== "number") return;
      var wait = Math.min(Math.max(stored.exp - RENEW_AHEAD_MS - now(), 0), 2147483647);
      expiryTimer = setTimeout(function () {
        if (read(local, enabledKey) === "1" && needsRenewal() && status.phase !== "syncing") setStatus("needsSignIn");
      }, wait);
    }

    function needsRenewal() {
      try {
        var stored = JSON.parse(read(local, tokenKey) || "null");
        if (stored && typeof stored.token === "string") return stored.exp - RENEW_AHEAD_MS <= now();
      } catch (err) { /* a damaged value is the same as none */ }
      return true;
    }

    // Must be called straight from a click: the sign-in popup is blocked otherwise. With the account
    // known, Google skips its account chooser and the window closes by itself.
    function requestToken() {
      if (!root.google || !root.google.accounts) {
        return Promise.reject(SyncError("network", "Google sign-in is not loaded yet"));
      }
      return new Promise(function (resolve, reject) {
        pendingToken = { resolve: resolve, reject: reject };
        var request = { prompt: "" };
        var hint = read(local, accountKey);
        if (hint) request.login_hint = hint;
        ensureTokenClient().requestAccessToken(request);
      });
    }

    // Says why Google's window is about to open (onRenewing), then opens it. Call straight from a tap.
    function requestAfterNotice() {
      if (!options.onRenewing) return requestToken();
      asking = true;
      options.onRenewing();
      return new Promise(function (resolve) { setTimeout(resolve, NOTICE_MS); }).then(requestToken).then(function (token) {
        asking = false;
        return token;
      }, function (err) {
        asking = false;
        throw err;
      });
    }

    // The signed-in account's email, kept only as a hint for the next sign-in. Best effort: without it
    // the sign-in still works, it just shows Google's account chooser.
    function rememberAccount() {
      if (read(local, accountKey)) return Promise.resolve();
      return drive(API + "/about?fields=user(emailAddress)").then(function (response) {
        return response.json();
      }).then(function (body) {
        var email = body && body.user && body.user.emailAddress;
        if (typeof email === "string" && email) write(local, accountKey, email);
      }).catch(function () { /* the hint is optional */ });
    }

    function drive(url, init) {
      var token = cachedToken();
      if (!token) return Promise.reject(SyncError("auth", "no access token"));
      var request = Object.assign({}, init);
      request.headers = Object.assign({ Authorization: "Bearer " + token }, init && init.headers);
      return fetchFn(url, request).then(function (response) {
        if (response.status === 401) {
          write(local, tokenKey, null);
          throw SyncError("auth", "token rejected");
        }
        if (!response.ok) throw SyncError("drive", "Drive answered " + response.status);
        return response;
      }, function () {
        throw SyncError("network", "no connection");
      });
    }

    function listRemote() {
      var remote = {};
      recentFiles = {};
      marksFiles = {};
      function page(token) {
        var url = API + "/files?spaces=appDataFolder&pageSize=1000&fields=" +
          encodeURIComponent("nextPageToken,files(id,name,appProperties)") +
          (token ? "&pageToken=" + encodeURIComponent(token) : "");
        return drive(url).then(function (response) { return response.json(); }).then(function (body) {
          (body.files || []).forEach(function (file) {
            var props = file.appProperties || {};
            var sa = Number(props.sa);
            if (props.app && props.app !== options.prefix) return;
            if (NAME_PATTERN.test(file.name) && isFinite(sa)) {
              // This app's marked file wins over an unmarked one of the same name.
              if (remote[file.name] && remote[file.name].marked && !props.app) return;
              remote[file.name] = { fileId: file.id, sa: sa, del: props.del === "1", marked: Boolean(props.app) };
            } else if (RECENT_NAME.test(file.name) && isFinite(sa)) {
              recentFiles[file.name] = { fileId: file.id, sa: sa };
            } else if (MARKS_NAME.test(file.name) && props.app) {
              marksFiles[file.name] = { fileId: file.id };
            }
          });
          return body.nextPageToken ? page(body.nextPageToken) : remote;
        });
      }
      return page(null);
    }

    function upload(name, fileId, sa, deleted, content) {
      var props = { sa: String(sa), del: deleted ? "1" : "0" };
      // Only a new file, or this device's own recent list, is surely this app's; an older unmarked
      // item may have been written by another app, so updating it leaves it unmarked. A marks file is
      // only listed when it already carries this app's name.
      if (!fileId || RECENT_NAME.test(name)) props.app = options.prefix;
      var metadata = fileId ? { appProperties: props } : { name: name, parents: ["appDataFolder"], appProperties: props };
      var form = multipart(metadata, content);
      var url = UPLOAD + "/files" + (fileId ? "/" + encodeURIComponent(fileId) : "") + "?uploadType=multipart";
      return drive(url, { method: fileId ? "PATCH" : "POST", headers: { "Content-Type": form.type }, body: form.body });
    }

    function download(fileId) {
      return drive(API + "/files/" + encodeURIComponent(fileId) + "?alt=media").then(function (response) { return response.text(); });
    }

    function apply(action, localByName, ledger, outcome) {
      var item = localByName[action.name];
      switch (action.type) {
        case "push":
          return upload(action.name, action.fileId, action.sa, false, JSON.stringify({ v: 1, item: item })).then(function () {
            ledger[action.name] = { sa: action.sa };
          });
        case "pull":
          return download(action.fileId).then(function (text) {
            var parsed = JSON.parse(text);
            var pulled = options.validate(parsed && parsed.item);
            pulled.kept = true;
            pulled.savedAt = action.sa;
            return store.put(pulled).then(function () {
              ledger[action.name] = { sa: action.sa };
              outcome.changed = true;
            });
          }).catch(function (err) {
            if (err instanceof SyntaxError || (err && err.name !== "SyncError")) {
              outcome.skipped++;
              return undefined;
            }
            throw err;
          });
        case "removeLocal":
          return store.remove(item.id).then(function () {
            delete ledger[action.name];
            outcome.changed = true;
          });
        case "tombstone":
          return upload(action.name, action.fileId, action.sa, true, "{}").then(function () {
            delete ledger[action.name];
          });
        case "prune":
          return drive(API + "/files/" + encodeURIComponent(action.fileId), { method: "DELETE" }).then(function () {
            delete ledger[action.name];
          });
        case "note":
          ledger[action.name] = { sa: action.sa };
          return Promise.resolve();
        default: // "forget"
          delete ledger[action.name];
          return Promise.resolve();
      }
    }

    function deviceName() {
      var id = read(local, deviceKey);
      if (!id || !/^[0-9a-f]{16}$/.test(id)) {
        var bytes = new Uint8Array(8);
        (options.random || function (array) { return root.crypto.getRandomValues(array); })(bytes);
        id = hex(bytes.buffer);
        write(local, deviceKey, id);
      }
      return "recent-" + id;
    }

    // One recent entry from another device's file: only well-formed ones are taken, and the app's own
    // `receive` checks the rest (the place or the search it points at).
    function cleanEntry(entry) {
      var at = entry && Number(entry.at);
      if (!entry || typeof entry.id !== "string" || entry.id.length > 1200 || !isFinite(at)) return null;
      if (typeof entry.kind !== "string" || !entry.kind || entry.kind.length > 20) return null;
      if (typeof entry.title !== "string" || entry.title.length > 400) return null;
      return Object.assign({}, entry, { at: at });
    }

    function readRecentFile(text) {
      var parsed = JSON.parse(text);
      var entries = parsed && Array.isArray(parsed.entries) ? parsed.entries.slice(0, RECENT_MAX).map(cleanEntry).filter(Boolean) : [];
      var hidden = {};
      var list = parsed && Array.isArray(parsed.hidden) ? parsed.hidden.slice(0, RECENT_MAX * 2) : [];
      list.forEach(function (mark) {
        var at = mark && Number(mark.at);
        if (mark && typeof mark.id === "string" && isFinite(at)) hidden[mark.id] = at;
      });
      return { entries: entries, hidden: hidden };
    }

    // The recent list: read the other devices' files, hand the union to the app, then write this
    // device's own file if it changed.
    function syncRecents(outcome) {
      var handler = options.recents;
      if (!handler) return Promise.resolve();
      var mine = deviceName();
      var ownBefore = [];
      // This device's own file is read too: when its storage was cleared, what it held comes back from there.
      return Promise.all(Object.keys(recentFiles).map(function (name) {
        return download(recentFiles[name].fileId).then(readRecentFile).then(function (file) {
          if (name === mine) ownBefore = file.entries;
          return file;
        }).catch(function (err) {
          if (err && err.name === "SyncError") throw err;
          return null; // a damaged file is left alone
        });
      })).then(function (files) {
        var best = {};
        var hidden = {};
        files.filter(Boolean).forEach(function (file) {
          file.entries.forEach(function (entry) {
            if (!best[entry.id] || best[entry.id].at < entry.at) best[entry.id] = entry;
          });
          Object.keys(file.hidden).forEach(function (id) { hidden[id] = Math.max(hidden[id] || 0, file.hidden[id]); });
        });
        return Promise.resolve(handler.receive({ entries: Object.keys(best).map(function (id) { return best[id]; }), hidden: hidden }))
          .then(function (changed) { if (changed) outcome.changed = true; });
      }).then(function () {
        return Promise.resolve(handler.own());
      }).then(function (own) {
        var entries = mergeOwnRecents(own.entries, ownBefore, own.hidden || {});
        var hiddenList = Object.keys(own.hidden || {}).map(function (id) { return { id: id, at: own.hidden[id] }; })
          .sort(function (a, b) { return b.at - a.at; }).slice(0, RECENT_MAX * 2);
        var content = JSON.stringify({ v: 1, entries: entries, hidden: hiddenList });
        var known = recentFiles[mine];
        if (known && read(local, recentSigKey) === content) return undefined;
        return upload(mine, known && known.fileId, now(), false, content).then(function () {
          write(local, recentSigKey, content);
        });
      }).then(function () {
        var stale = Object.keys(recentFiles).filter(function (name) {
          return name !== mine && now() - recentFiles[name].sa > TOMBSTONE_MS;
        });
        return Promise.all(stale.map(function (name) {
          return drive(API + "/files/" + encodeURIComponent(recentFiles[name].fileId), { method: "DELETE" });
        }));
      });
    }

    // A store's map, or null when it is absent or unreadable: nothing is then taken as removed from it.
    function readStore(name) {
      try {
        var map = JSON.parse(read(local, options.marks[name]) || "null");
        return map && typeof map === "object" && !Array.isArray(map) ? map : null;
      } catch (err) {
        return null;
      }
    }

    function cleanMarks(entries) {
      var clean = {};
      Object.keys(entries || {}).forEach(function (key) {
        var mark = entries[key];
        var name = key.split("|")[0];
        if (!Object.prototype.hasOwnProperty.call(options.marks, name) || key.length > 200 || !Array.isArray(mark)) return;
        var value = mark[1];
        var good = value === null || (typeof value === "string" && value.length <= 40) || Number.isInteger(value);
        if (good && mark[0] > 0 && isFinite(mark[0])) clean[key] = [Number(mark[0]), value];
      });
      return clean;
    }

    function readMarksFile(name) {
      return download(marksFiles[name].fileId).then(function (text) {
        return cleanMarks(JSON.parse(text).entries);
      }).catch(function (err) {
        if (err && err.name === "SyncError") throw err;
        return {}; // a damaged file is left alone
      });
    }

    function canonical(entries) {
      return JSON.stringify({ v: 1, entries: Object.keys(entries).sort().reduce(function (out, key) {
        out[key] = entries[key];
        return out;
      }, {}) });
    }

    // Writes the merged entries into the stores; true when one of them changed.
    function writeStores(entries) {
      var changed = false;
      Object.keys(options.marks).forEach(function (name) {
        var before = readStore(name);
        if (!before && read(local, options.marks[name]) !== null) return; // unreadable: left as it is
        var after = Object.assign({}, before);
        var touched = false;
        Object.keys(entries).forEach(function (key) {
          if (key.split("|")[0] !== name) return;
          var id = key.slice(name.length + 1);
          var value = entries[key][1];
          if (value === null ? !(id in after) : after[id] === value) return;
          if (value === null) delete after[id]; else after[id] = value;
          touched = true;
        });
        if (touched) {
          write(local, options.marks[name], JSON.stringify(after));
          changed = true;
        }
      });
      return changed;
    }

    function syncMarks(outcome) {
      if (!options.marks) return Promise.resolve();
      var mine = deviceName().replace("recent-", "marks-");
      var names = Object.keys(marksFiles);
      return Promise.all(names.map(readMarksFile)).then(function (files) {
        // Read, merge and write with no await between, so a tap during the sync is not lost.
        var stored = read(local, marksKey);
        var known = {};
        try { known = cleanMarks(JSON.parse(stored || "{}").entries); } catch (err) { /* rebuilt below */ }
        var current = {};
        var present = {};
        Object.keys(options.marks).forEach(function (name) {
          var map = readStore(name);
          if (!map) return;
          present[name] = true;
          Object.keys(map).forEach(function (id) { current[name + "|" + id] = map[id]; });
        });
        var merged = noteMarks(known, current, present, now(), stored === null);
        files.forEach(function (file) {
          Object.keys(file).forEach(function (key) {
            if (!merged[key] || file[key][0] > merged[key][0]) merged[key] = file[key];
          });
        });
        if (writeStores(merged)) outcome.changed = true;
        var content = canonical(merged);
        write(local, marksKey, content);
        var own = names.indexOf(mine);
        if (own !== -1 ? canonical(files[own]) === content : !Object.keys(merged).length) return undefined;
        return upload(mine, marksFiles[mine] && marksFiles[mine].fileId, now(), false, content);
      });
    }

    function runOnce() {
      var outcome = { changed: false, skipped: 0 };
      var ledger = readLedger();
      var localByName = {};
      var deletedIds = readDeleted();
      var deletedByName = {};
      return Promise.all(Object.keys(deletedIds).map(function (id) {
        return nameOf(id, subtle).then(function (name) { deletedByName[name] = id; });
      })).then(function () {
        return Promise.all([store.listKept(), listRemote()]);
      }).then(function (results) {
        return Promise.all(results[0].map(function (item) {
          return nameOf(item.id, subtle).then(function (name) { localByName[name] = item; });
        })).then(function () {
          // An item saved again after it was deleted is no longer a deletion.
          var marks = {};
          Object.keys(deletedByName).forEach(function (name) { if (!localByName[name]) marks[name] = true; });
          var actions = reconcile(localByName, results[1], ledger, now(), marks);
          return mapLimit(actions, PARALLEL, function (action) {
            return apply(action, localByName, ledger, outcome);
          }).then(function () {
            // Drive knows about the deletions now (or never had the item); forget the marks.
            var kept = {};
            Object.keys(deletedByName).forEach(function (name) {
              var told = actions.some(function (a) { return a.name === name && (a.type === "tombstone" || a.type === "forget" || a.type === "prune"); });
              if (!told && now() - deletedIds[deletedByName[name]] < TOMBSTONE_MS) kept[deletedByName[name]] = deletedIds[deletedByName[name]];
            });
            write(local, deletedKey, Object.keys(kept).length ? JSON.stringify(kept) : null);
          });
        });
      }).then(function () {
        write(local, ledgerKey, JSON.stringify(ledger));
        return syncRecents(outcome).then(function () { return syncMarks(outcome); }).then(function () { return outcome; });
      }, function (err) {
        write(local, ledgerKey, JSON.stringify(ledger)); // what did finish is not redone
        throw err;
      });
    }

    function syncNow() {
      if (!clientId || read(local, enabledKey) !== "1") return Promise.resolve();
      if (running) {
        again = true;
        return running;
      }
      if (!cachedToken()) {
        setStatus("needsSignIn");
        return Promise.resolve();
      }
      setStatus("syncing");
      running = runOnce().then(function (outcome) {
        lastSyncAt = now();
        setStatus("synced", "", { skipped: outcome.skipped });
        rememberAccount();
        if (outcome.changed && options.onPulled) options.onPulled();
      }, function (err) {
        if (err.code === "auth") setStatus("needsSignIn");
        else setStatus("error", err.code === "network" ? "network" : "drive");
      }).then(function () {
        running = null;
        if (again) {
          again = false;
          return syncNow();
        }
        return undefined;
      });
      return running;
    }

    return {
      configured: !!clientId,
      state: function () { return status; },
      onStatus: function (listener) { listeners.push(listener); },

      // Loads Google's sign-in script ahead of the click that needs it, and only for a visitor who
      // opened the sync settings or already connected: everyone else makes no request to Google.
      preload: function () {
        if (!clientId) return Promise.resolve();
        return loadGsi().catch(function () { setStatus("error", "network"); });
      },

      // Start from the page load: a connected visitor with a live token syncs without asking.
      resume: function () {
        if (!clientId || read(local, enabledKey) !== "1") return Promise.resolve();
        if (cachedToken()) {
          // Loaded now so a tap after the hour can renew the sign-in without a reload.
          loadGsi().catch(function () { /* the next tap retries */ });
          armExpiry();
          return syncNow();
        }
        setStatus("needsSignIn");
        return loadGsi().catch(function () { /* the button retries */ });
      },

      // Call from every tap while connected: when the hour is (nearly) up, this tap renews the sign-in,
      // so the visitor rarely sees the crossed-out cloud. After the visitor closes Google's window it
      // stays quiet until they tap the cloud (connect).
      renewOnGesture: function () {
        if (!clientId || read(local, enabledKey) !== "1" || renewalDeclined || pendingToken || asking) return;
        if (!needsRenewal() || !root.google || !root.google.accounts) return;
        requestAfterNotice().then(function () {
          if (read(local, enabledKey) !== "1") write(local, tokenKey, null); // disconnected meanwhile
          return syncNow();
        }, function () { renewalDeclined = true; });
      },

      // Call straight from a click; the notice (onRenewing) tells the visitor why Google's window opens.
      connect: function () {
        if (!clientId) return Promise.reject(SyncError("auth", "no client id"));
        if (asking) return Promise.resolve();
        renewalDeclined = false;
        return requestAfterNotice().then(function () {
          write(local, enabledKey, "1");
          return syncNow();
        }, function (err) {
          setStatus(err.code === "auth" ? "signedOut" : "error", err.code === "network" ? "network" : "");
        });
      },

      disconnect: function () {
        var token = cachedToken();
        if (token && root.google && root.google.accounts) root.google.accounts.oauth2.revoke(token);
        write(local, tokenKey, null);
        write(local, enabledKey, null);
        write(local, ledgerKey, null);
        write(local, deletedKey, null);
        write(local, marksKey, null);
        write(local, accountKey, null);
        setStatus("signedOut");
      },

      // The visitor deleted or unsaved this item here: the next sync marks it deleted on Drive. Without
      // this call an item that is only missing here is restored from Drive, never deleted there.
      markDeleted: function (id) {
        var marks = readDeleted();
        marks[id] = now();
        var ids = Object.keys(marks).sort(function (x, y) { return marks[y] - marks[x]; }).slice(0, 500);
        var trimmed = {};
        ids.forEach(function (key) { trimmed[key] = marks[key]; });
        write(local, deletedKey, JSON.stringify(trimmed));
      },

      // After a local save or delete; syncs a few seconds later so a burst becomes one pass.
      changed: function () {
        if (!clientId || read(local, enabledKey) !== "1") return;
        clearTimeout(changeTimer);
        changeTimer = setTimeout(syncNow, CHANGE_DELAY_MS);
      },

      // When the page becomes visible again after a while.
      refreshIfStale: function () {
        if (now() - lastSyncAt > STALE_MS) syncNow();
      },

      syncNow: syncNow,
    };
  }

  var api = { create: create, reconcile: reconcile, mergeOwnRecents: mergeOwnRecents, nameOf: nameOf, SyncError: SyncError };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.DriveSync = api;
})(typeof window !== "undefined" ? window : globalThis);
