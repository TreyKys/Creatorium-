/* NEURODEV LABS — site.js : nav state, mobile menu, scroll reveals */
(function () {
  "use strict";

  var nav = document.querySelector(".nav");
  var burger = document.querySelector(".nav__burger");
  var links = document.querySelector(".nav__links");

  window.addEventListener("scroll", function () {
    nav.classList.toggle("is-scrolled", window.scrollY > 40);
  }, { passive: true });

  if (burger && links) {
    burger.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      burger.classList.toggle("is-open", open);
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("is-open");
        burger.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { observer.observe(el); });

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* Beam Download Modal + Model Dropdown + ND Labs Remote Control Hydration */
  var beamModal = document.getElementById("beamDownloadModal");
  var openBeamBtn = document.getElementById("openBeamModalBtn");
  var closeBeamBtn = document.getElementById("closeBeamModalBtn");
  var homeGuideMount = document.getElementById("homeBeamInstallMount");

  if (homeGuideMount && window.NDLabsBeamGuide) {
    window.NDLabsBeamGuide.mount(homeGuideMount, { id: "home-modal", compact: true });
  }

  function openBeamModal() {
    if (beamModal) beamModal.hidden = false;
  }
  function closeBeamModal() {
    if (beamModal) beamModal.hidden = true;
  }

  if (openBeamBtn && beamModal) {
    openBeamBtn.addEventListener("click", openBeamModal);
    if (closeBeamBtn) closeBeamBtn.addEventListener("click", closeBeamModal);
    beamModal.addEventListener("click", function (e) {
      if (e.target === beamModal) closeBeamModal();
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !beamModal.hidden) closeBeamModal();
    });
  }

  if (beamModal) {
    var ctrl = typeof AbortController === "function" ? new AbortController() : null;
    var tmr = ctrl ? setTimeout(function () { ctrl.abort(); }, 5000) : null;
    fetch("beam/control.json?t=" + Date.now(), { cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (cfg) {
        if (tmr) clearTimeout(tmr);
        if (!cfg) return;
        var dlLink = document.getElementById("beamModalDownloadLink");
        var dlLabel = document.getElementById("beamModalDownloadLabel");
        var meta = document.getElementById("beamModalMeta");
        var homeVer = document.getElementById("homeBeamVersion");
        var pausedBox = document.getElementById("beamModalPaused");
        var activeBox = document.getElementById("beamModalActive");

        if (cfg.ipaDirectURL && dlLink) dlLink.href = cfg.ipaDirectURL;
        var ver = cfg.latestVersion ? "v" + cfg.latestVersion : "";

        if (cfg.status && cfg.status !== "active") {
          if (activeBox) activeBox.hidden = true;
          if (pausedBox) {
            pausedBox.hidden = false;
            pausedBox.textContent = (cfg.deactivationTitle ? cfg.deactivationTitle + " — " : "") +
              (cfg.deactivationMessage || "Downloads are temporarily paused by ND Labs.");
          }
          return;
        }

        if (ver) {
          if (dlLabel) dlLabel.textContent = "Download Beam.ipa (" + ver + ")";
          if (meta) meta.textContent = "Product of ND Labs · Release " + ver;
          if (homeVer) homeVer.textContent = "Product of ND Labs · " + ver;
        }
      })
      .catch(function () {
        if (tmr) clearTimeout(tmr);
      });
  }
})();
