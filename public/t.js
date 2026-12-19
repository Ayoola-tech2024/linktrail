(function () {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.__linktrailInitialized) return;
  window.__linktrailInitialized = true;

  var STORAGE_KEY = "__pl_sid";
  var ATTR_KEY = "__pl_attr";
  var VERIFIED_KEY = "__pl_hv";
  var DWELL_VERIFY_MS = 3000;
  var scriptEl = document.currentScript;

  function safeGet(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  }

  function safeSet(key, val) {
    try {
      sessionStorage.setItem(key, val);
    } catch {}
  }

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
        safeSet(STORAGE_KEY, sid);
        params.delete("__pl");
        var cleanQuery = params.toString();
        var cleanUrl =
          window.location.pathname +
          (cleanQuery ? "?" + cleanQuery : "") +
          window.location.hash;
        window.history.replaceState(window.history.state, "", cleanUrl);
      } else {
        sid = safeGet(STORAGE_KEY);
      }

      if (!sid) {
        sid = generateFallbackId();
        safeSet(STORAGE_KEY, sid);
      }
    } catch {
      sid = sid || generateFallbackId();
    }
    return sid;
  }

  function readFirstTouchAttribution() {
    var existing = null;
    var raw = safeGet(ATTR_KEY);
    if (raw) {
      try {
        existing = JSON.parse(raw);
      } catch {}
    }

    var params;
    try {
      params = new URLSearchParams(window.location.search);
    } catch {
      params = null;
    }

    var utmSource = params ? params.get("utm_source") : null;
    var utmMedium = params ? params.get("utm_medium") : null;
    var utmCampaign = params ? params.get("utm_campaign") : null;
    var utmTerm = params ? params.get("utm_term") : null;
    var utmContent = params ? params.get("utm_content") : null;
    var refParam = params ? params.get("ref") : null;

    var hasFreshCampaign = Boolean(
      utmSource || utmMedium || utmCampaign || utmTerm || utmContent || refParam
    );

    if (existing && !hasFreshCampaign) {
      return existing;
    }

    var referrer = "";
    try {
      referrer = document.referrer || "";
    } catch {}

    var attr = {
      referrer: (existing && existing.referrer) || referrer || null,
      utm_source: utmSource || (existing && existing.utm_source) || null,
      utm_medium: utmMedium || (existing && existing.utm_medium) || null,
      utm_campaign: utmCampaign || (existing && existing.utm_campaign) || null,
      utm_term: utmTerm || (existing && existing.utm_term) || null,
      utm_content: utmContent || (existing && existing.utm_content) || null,
      ref_param: refParam || (existing && existing.ref_param) || null,
    };

    try {
      safeSet(ATTR_KEY, JSON.stringify(attr));
    } catch {}

    return attr;
  }

  function getClientSignals() {
    var screenStr = null;
    try {
      if (window.screen && window.screen.width && window.screen.height) {
        screenStr = window.screen.width + "x" + window.screen.height;
      }
    } catch {}

    var lang = null;
    try {
      lang = navigator.language || null;
    } catch {}

    var tz = null;
    try {
      if (typeof Intl !== "undefined" && Intl.DateTimeFormat) {
        tz = Intl.DateTimeFormat().resolvedOptions().timeZone || null;
      }
    } catch {}

    return {
      webdriver: Boolean(typeof navigator !== "undefined" && navigator.webdriver),
      screen: screenStr,
      language: lang,
      timezone: tz,
    };
  }

  var sessionId = initSession();
  var attribution = readFirstTouchAttribution();
  var clientSignals = getClientSignals();

  function send(eventName, properties, includeAttribution) {
    if (!eventName || !sessionId) return;

    var body = {
      session_id: sessionId,
      event_name: String(eventName).slice(0, 64),
      owner_id: OWNER_ID || null,
      site: window.location.host || null,
      path: window.location.pathname + window.location.search,
      webdriver: clientSignals.webdriver,
      screen: clientSignals.screen,
      language: clientSignals.language,
      timezone: clientSignals.timezone,
      properties: properties && typeof properties === "object" ? properties : {},
    };

    if (includeAttribution && attribution) {
      if (attribution.referrer) body.referrer = attribution.referrer;
      if (attribution.utm_source) body.utm_source = attribution.utm_source;
      if (attribution.utm_medium) body.utm_medium = attribution.utm_medium;
      if (attribution.utm_campaign) body.utm_campaign = attribution.utm_campaign;
      if (attribution.utm_term) body.utm_term = attribution.utm_term;
      if (attribution.utm_content) body.utm_content = attribution.utm_content;
      if (attribution.ref_param) body.ref_param = attribution.ref_param;
    }

    var payload = JSON.stringify(body);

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

  // Human-signal verification (once per session)
  var humanVerified = safeGet(VERIFIED_KEY) === "1";
  var verifyTimer = null;
  var visibleAccumulatedMs = 0;
  var visibleStart = document.visibilityState === "visible" ? Date.now() : null;

  function getCurrentVisibleDwellMs() {
    var total = visibleAccumulatedMs;
    if (visibleStart !== null && document.visibilityState === "visible") {
      total += Date.now() - visibleStart;
    }
    return Math.max(0, Math.round(total));
  }

  function emitHumanVerified(trigger) {
    if (humanVerified) return;
    humanVerified = true;
    safeSet(VERIFIED_KEY, "1");

    if (verifyTimer !== null) {
      clearTimeout(verifyTimer);
      verifyTimer = null;
    }

    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("touchstart", onTouchStart);
    window.removeEventListener("keydown", onKeyDown);

    var dwellMs = getCurrentVisibleDwellMs();
    send(
      "human_verified",
      {
        signal_trigger: trigger,
        dwell_ms: dwellMs,
        webdriver: clientSignals.webdriver,
        screen: clientSignals.screen,
        language: clientSignals.language,
        timezone: clientSignals.timezone,
      },
      true
    );
  }

  function onPointerMove() {
    emitHumanVerified("pointermove");
  }
  function onTouchStart() {
    emitHumanVerified("touchstart");
  }
  function onKeyDown() {
    emitHumanVerified("keydown");
  }

  function scheduleVisibleDwellCheck() {
    if (humanVerified || verifyTimer !== null) return;
    if (document.visibilityState !== "visible") return;
    var remaining = Math.max(0, DWELL_VERIFY_MS - getCurrentVisibleDwellMs());
    verifyTimer = setTimeout(function () {
      verifyTimer = null;
      if (document.visibilityState === "visible") {
        emitHumanVerified("visible_dwell");
      }
    }, remaining);
  }

  if (!humanVerified) {
    window.addEventListener("pointermove", onPointerMove, { passive: true, once: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true, once: true });
    window.addEventListener("keydown", onKeyDown, { passive: true, once: true });
    scheduleVisibleDwellCheck();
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
    if (scrollTop > 0 && !humanVerified) {
      emitHumanVerified("scroll");
    }

    var viewport = window.innerHeight || docEl.clientHeight || 0;
    var total = Math.max(docEl.scrollHeight || 0, 1);
    var pct = Math.min(100, Math.round(((scrollTop + viewport) / total) * 100));

    for (var i = 0; i < MILESTONES.length; i++) {
      var m = MILESTONES[i];
      if (pct >= m && !firedScroll[m]) {
        firedScroll[m] = true;
        send("scroll_" + m, { depth: m }, false);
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

      send(name, props, true);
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
    if (visibleStart !== null) {
      visibleAccumulatedMs += Date.now() - visibleStart;
      visibleStart = null;
    }
    if (accumulatedMs >= 1000) {
      send("dwell", { dwell_ms: accumulatedMs }, false);
      accumulatedMs = 0;
    }
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") {
      if (verifyTimer !== null) {
        clearTimeout(verifyTimer);
        verifyTimer = null;
      }
      flushDwell();
    } else {
      if (activeStart === null) activeStart = Date.now();
      if (visibleStart === null) visibleStart = Date.now();
      scheduleVisibleDwellCheck();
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
      attribution = readFirstTouchAttribution();
      send("pageview", { title: document.title || "" }, true);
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
      send(name, properties, true);
    },
    getSessionId: function () {
      return sessionId;
    },
  };

  // Initial pageview with first-touch attribution
  send(
    "pageview",
    {
      title: document.title || "",
      referrer: attribution.referrer || "",
    },
    true
  );
})();
