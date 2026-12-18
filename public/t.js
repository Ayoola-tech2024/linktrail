(function () {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__linktrailInitialized) return;
  window.__linktrailInitialized = true;

  var STORAGE_KEY = "__pl_sid";
  var scriptEl = document.currentScript;

  function resolveEndpoint() {
    if (scriptEl) {
      var override = scriptEl.getAttribute("data-endpoint");
      if (override) return override;
      if (scriptEl.src) {
        try {
          return new URL(scriptEl.src, window.location.href).origin + "/ingest";
        } catch {}
      }
    }
    return window.location.origin + "/ingest";
  }

  var ENDPOINT = resolveEndpoint();

  function resolveOwnerKey() {
    if (!scriptEl) return null;
    var attr = scriptEl.getAttribute("data-key");
    if (attr) return attr;
    if (scriptEl.src) {
      try {
        return new URL(scriptEl.src, window.location.href).searchParams.get("k");
      } catch {}
    }
    return null;
  }

  var OWNER_ID = resolveOwnerKey();

  function generateFallbackId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return (
      "pl_" +
      Math.random().toString(36).slice(2, 10) +
      Date.now().toString(36)
    );
  }

  function initSession() {
    var sid = null;
    try {
      var params = new URLSearchParams(window.location.search);
      var fromUrl = params.get("__pl");
      if (fromUrl && fromUrl.length >= 8 && fromUrl.length <= 128) {
        sid = fromUrl;
        sessionStorage.setItem(STORAGE_KEY, sid);
        params.delete("__pl");
        var cleanQuery = params.toString();
        var cleanUrl =
          window.location.pathname +
          (cleanQuery ? "?" + cleanQuery : "") +
          window.location.hash;
        window.history.replaceState(window.history.state, "", cleanUrl);
      } else {
        sid = sessionStorage.getItem(STORAGE_KEY);
      }

      if (!sid) {
        sid = generateFallbackId();
        sessionStorage.setItem(STORAGE_KEY, sid);
      }
    } catch {
      sid = sid || generateFallbackId();
    }
    return sid;
  }

  var sessionId = initSession();

  function send(eventName, properties) {
    if (!eventName || !sessionId) return;

    var payload = JSON.stringify({
      session_id: sessionId,
      event_name: String(eventName).slice(0, 64),
      owner_id: OWNER_ID || null,
      site: window.location.host || null,
      path: window.location.pathname + window.location.search,
      properties: properties && typeof properties === "object" ? properties : {},
    });

    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([payload], { type: "text/plain" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
    } catch {}

    try {
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: payload,
        keepalive: true,
      }).catch(function () {});
    } catch {}
  }

  // Scroll milestone tracking
  var firedScroll = {};
  var MILESTONES = [25, 50, 75, 100];

  function resetScrollMilestones() {
    firedScroll = {};
  }

  function onScroll() {
    var docEl = document.documentElement;
    var scrollTop = window.scrollY || docEl.scrollTop || 0;
    var viewport = window.innerHeight || docEl.clientHeight || 0;
    var total = Math.max(docEl.scrollHeight || 0, 1);
    var pct = Math.min(100, Math.round(((scrollTop + viewport) / total) * 100));

    for (var i = 0; i < MILESTONES.length; i++) {
      var m = MILESTONES[i];
      if (pct >= m && !firedScroll[m]) {
        firedScroll[m] = true;
        send("scroll_" + m, { depth: m });
      }
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });

  // Declarative DOM click tracking (`data-pl-event`)
  document.addEventListener(
    "click",
    function (evt) {
      var target = evt.target;
      if (!target || typeof target.closest !== "function") return;
      var el = target.closest("[data-pl-event]");
      if (!el) return;
      var name = el.getAttribute("data-pl-event");
      if (!name) return;

      var props = {};
      var href = el.getAttribute("href");
      if (href) props.href = href;
      var label = (el.textContent || "").trim().slice(0, 80);
      if (label) props.label = label;

      send(name, props);
    },
    { passive: true }
  );

  // Active dwell time tracking via visibilitychange & pagehide
  var activeStart = document.visibilityState === "hidden" ? null : Date.now();
  var accumulatedMs = 0;

  function flushDwell() {
    if (activeStart !== null) {
      accumulatedMs += Date.now() - activeStart;
      activeStart = null;
    }
    if (accumulatedMs >= 1000) {
      send("dwell", { dwell_ms: accumulatedMs });
      accumulatedMs = 0;
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      flushDwell();
    } else if (activeStart === null) {
      activeStart = Date.now();
    }
  });

  window.addEventListener("pagehide", flushDwell);

  // SPA navigation observer (pushState + popstate)
  var lastPath = window.location.pathname + window.location.search;

  function handleRouteChange() {
    var nextPath = window.location.pathname + window.location.search;
    if (nextPath !== lastPath) {
      lastPath = nextPath;
      resetScrollMilestones();
      send("pageview", { title: document.title || "" });
    }
  }

  var origPushState = window.history.pushState;
  window.history.pushState = function () {
    var result = origPushState.apply(this, arguments);
    handleRouteChange();
    return result;
  };

  window.addEventListener("popstate", handleRouteChange);

  // Public API
  window.linktrail = {
    track: function (name, properties) {
      send(name, properties);
    },
    getSessionId: function () {
      return sessionId;
    },
  };

  // Initial pageview
  send("pageview", {
    title: document.title || "",
    referrer: document.referrer || "",
  });
})();
