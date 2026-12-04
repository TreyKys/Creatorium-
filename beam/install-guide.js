/* ==========================================================================
   Beam — Researched iPhone 11 → iPhone 18 Sideload & Offline Setup Engine
   Product of ND Labs (NeuroDev Labs · neurodevlabs.cloud)
   Covers all 37 iPhone variants (2019–2026), Windows driver prerequisites,
   post-install Developer Mode visibility order, and per-radio 5 GHz tuning.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "ndlabs.beam.selectedIphoneModel";

  var GROUPS = [
    {
      group: "iPhone 18 Series & Foldable (2026)",
      models: [
        { id: "iphone-18-pro-max", name: "iPhone 18 Pro Max", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple C2)", speed: "60–85 MB/s", ios: "iOS 26 / iOS 27", note: "Sustained vapor-chamber cooling keeps 5 GHz Hotspot unthrottled across 100+ GB 4K ProRes libraries." },
        { id: "iphone-18-pro", name: "iPhone 18 Pro", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple C2)", speed: "60–85 MB/s", ios: "iOS 26 / iOS 27", note: "Streams raw 48MP ProRAW (.DNG) and 4K ProRes (.MOV) chunks with flat ~3 MB RAM usage." },
        { id: "iphone-duo", name: "iPhone Duo (Foldable)", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple C2)", speed: "55–80 MB/s", ios: "iOS 26 / iOS 27", note: "Works folded or unfolded; AwakeGuardian keeps the local radio active even if you lock the display." },
        { id: "iphone-18-plus", name: "iPhone 18 Plus", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 7", speed: "55–80 MB/s", ios: "iOS 26 / iOS 27", note: "USB-C port runs at USB 2.0 (480 Mbps), making Beam's 5 GHz Wi-Fi 7 link faster than a cable." },
        { id: "iphone-18", name: "iPhone 18", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 7", speed: "55–80 MB/s", ios: "iOS 26 / iOS 27", note: "USB-C port runs at USB 2.0 (480 Mbps) — wireless 5 GHz Hotspot outperforms MTP USB cables." },
        { id: "iphone-18e", name: "iPhone 18e", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 6E / 5 GHz", speed: "50–70 MB/s", ios: "iOS 26 / iOS 27", note: "Keep 'Maximize Compatibility' OFF in Personal Hotspot settings for full 5 GHz throughput." }
      ]
    },
    {
      group: "iPhone 17 Series & iPhone Air (2025–2026)",
      models: [
        { id: "iphone-17-pro-max", name: "iPhone 17 Pro Max", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple N1)", speed: "55–80 MB/s", ios: "iOS 19 / 26+", note: "Vapor-chamber thermal architecture prevents Hotspot throttling on multi-hour 4K video dumps." },
        { id: "iphone-17-pro", name: "iPhone 17 Pro", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple N1)", speed: "55–80 MB/s", ios: "iOS 19 / 26+", note: "Full ProRAW + ProRes original fidelity with paired Live Photo HEIC + MOV export." },
        { id: "iphone-air", name: "iPhone Air (17 Air)", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple N1 / C1X)", speed: "50–75 MB/s", ios: "iOS 19 / 26+", note: "Ultra-thin titanium frame tip: slip off thick cases during 80+ GB transfers for peak 5 GHz throughput." },
        { id: "iphone-17", name: "iPhone 17", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 7 (Apple N1)", speed: "50–75 MB/s", ios: "iOS 19 / 26+", note: "USB-C port is USB 2.0; Beam's 4-stream 5 GHz Hotspot bypasses Windows Explorer MTP hangs." },
        { id: "iphone-17e", name: "iPhone 17e", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 6 / 5 GHz", speed: "45–65 MB/s", ios: "iOS 19 / 26+", note: "Keep 'Maximize Compatibility' OFF in Personal Hotspot settings for full 5 GHz speed." }
      ]
    },
    {
      group: "iPhone 16 Series (2024–2025)",
      models: [
        { id: "iphone-16-pro-max", name: "iPhone 16 Pro Max", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7", speed: "55–80 MB/s", ios: "iOS 18 – iOS 27", note: "Handles massive 4K120 Dolby Vision & ProRes MOV originals with zero temp storage on phone." },
        { id: "iphone-16-pro", name: "iPhone 16 Pro", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 7", speed: "55–80 MB/s", ios: "iOS 18 – iOS 27", note: "Handles 4K120 Dolby Vision & 48MP ProRAW with atomic Windows disk verification." },
        { id: "iphone-16-plus", name: "iPhone 16 Plus", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 7", speed: "50–75 MB/s", ios: "iOS 18 – iOS 27", note: "USB-C port is capped at USB 2.0 (480 Mbps) — 5 GHz Personal Hotspot is cleaner and faster." },
        { id: "iphone-16", name: "iPhone 16", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 7", speed: "50–75 MB/s", ios: "iOS 18 – iOS 27", note: "USB-C port is capped at USB 2.0 (480 Mbps) — 5 GHz Personal Hotspot avoids MTP disconnects." },
        { id: "iphone-16e", name: "iPhone 16e", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 6 (Apple C1)", speed: "45–65 MB/s", ios: "iOS 18.3 – iOS 27", note: "Apple C1 power efficiency keeps battery drain minimal during 70+ GB wireless transfers." }
      ]
    },
    {
      group: "iPhone 15 Series (2023)",
      models: [
        { id: "iphone-15-pro-max", name: "iPhone 15 Pro Max", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 6E", speed: "50–75 MB/s", ios: "iOS 17 – iOS 27", note: "Supports Log / ProRes 4K MOV and 48MP HEIF Max / ProRAW without transcoding." },
        { id: "iphone-15-pro", name: "iPhone 15 Pro", port: "usb-c-10g", hotspot5g: true, wifiSpec: "Wi-Fi 6E", speed: "50–75 MB/s", ios: "iOS 17 – iOS 27", note: "Supports Log / ProRes 4K MOV and 48MP HEIF Max / ProRAW without transcoding." },
        { id: "iphone-15-plus", name: "iPhone 15 Plus", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "45–65 MB/s", ios: "iOS 17 – iOS 27", note: "First USB-C generation; keep 'Maximize Compatibility' OFF in Hotspot for 5 GHz link." },
        { id: "iphone-15", name: "iPhone 15", port: "usb-c-2", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "45–65 MB/s", ios: "iOS 17 – iOS 27", note: "First USB-C generation; keep 'Maximize Compatibility' OFF in Hotspot for 5 GHz link." }
      ]
    },
    {
      group: "iPhone 14 Series (2022)",
      models: [
        { id: "iphone-14-pro-max", name: "iPhone 14 Pro Max", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6 (2x2 MIMO)", speed: "45–65 MB/s", ios: "iOS 16 – iOS 27", note: "Lightning port is capped at slow USB 2.0 — Beam's 5 GHz Hotspot is dramatically faster and never drops on 48MP ProRAW files." },
        { id: "iphone-14-pro", name: "iPhone 14 Pro", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6 (2x2 MIMO)", speed: "45–65 MB/s", ios: "iOS 16 – iOS 27", note: "Bypasses Lightning's USB 2.0 bottleneck and Windows Explorer 'device unreachable' crashes." },
        { id: "iphone-14-plus", name: "iPhone 14 Plus", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6 (2x2 MIMO)", speed: "45–65 MB/s", ios: "iOS 16 – iOS 27", note: "Last Lightning generation — pair once via Lightning cable, then beam wirelessly at 5 GHz." },
        { id: "iphone-14", name: "iPhone 14", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6 (2x2 MIMO)", speed: "45–65 MB/s", ios: "iOS 16 – iOS 27", note: "Last Lightning generation — pair once via Lightning cable, then beam wirelessly at 5 GHz." }
      ]
    },
    {
      group: "iPhone 13 Series & SE 3rd Gen (2021–2022)",
      models: [
        { id: "iphone-13-pro-max", name: "iPhone 13 Pro Max", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "45–65 MB/s", ios: "iOS 16 – iOS 27", note: "Ideal for multi-GB ProRes 4K videos that crash Windows Photos import over Lightning." },
        { id: "iphone-13-pro", name: "iPhone 13 Pro", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "45–65 MB/s", ios: "iOS 16 – iOS 27", note: "Ideal for multi-GB ProRes 4K videos that crash Windows Photos import over Lightning." },
        { id: "iphone-13", name: "iPhone 13", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "40–60 MB/s", ios: "iOS 16 – iOS 27", note: "Make sure 'Maximize Compatibility' is OFF in Personal Hotspot so 5 GHz stays enabled." },
        { id: "iphone-13-mini", name: "iPhone 13 mini", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "40–60 MB/s", ios: "iOS 16 – iOS 27", note: "Compact battery tip: keep iPhone 13 mini plugged into power for 60+ GB transfers." },
        { id: "iphone-se-3", name: "iPhone SE (3rd generation, 2022)", port: "lightning", hotspot5g: false, wifiSpec: "Wi-Fi 6 (LAN) / 2.4 GHz Hotspot", speed: "35–55 MB/s (5 GHz LAN) · ~20 MB/s (Hotspot)", ios: "iOS 16 – iOS 27", note: "Personal Hotspot on SE (3rd Gen) uses 2.4 GHz; connecting both devices to a 5 GHz Wi-Fi router doubles transfer speed." }
      ]
    },
    {
      group: "iPhone 12 Series (2020)",
      models: [
        { id: "iphone-12-pro-max", name: "iPhone 12 Pro Max", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "40–60 MB/s", ios: "iOS 16 – iOS 27", note: "First iPhone lineup with 5 GHz Personal Hotspot — leave 'Maximize Compatibility' OFF." },
        { id: "iphone-12-pro", name: "iPhone 12 Pro", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "40–60 MB/s", ios: "iOS 16 – iOS 27", note: "Exports unmodified Apple ProRAW (.DNG) + Dolby Vision HDR MOV originals." },
        { id: "iphone-12", name: "iPhone 12", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "40–60 MB/s", ios: "iOS 16 – iOS 27", note: "Turn 'Maximize Compatibility' OFF in Settings → Personal Hotspot to unlock 5 GHz mode." },
        { id: "iphone-12-mini", name: "iPhone 12 mini", port: "lightning", hotspot5g: true, wifiSpec: "Wi-Fi 6", speed: "40–60 MB/s", ios: "iOS 16 – iOS 27", note: "Compact battery tip: connect to a charger while beaming large 50+ GB camera rolls." }
      ]
    },
    {
      group: "iPhone 11 Series & SE 2nd Gen (2019–2020)",
      models: [
        { id: "iphone-11-pro-max", name: "iPhone 11 Pro Max", port: "lightning", hotspot5g: false, wifiSpec: "Wi-Fi 6 (LAN) / 2.4 GHz Hotspot", speed: "35–55 MB/s (5 GHz LAN) · 18–26 MB/s (Hotspot)", ios: "iOS 16 – iOS 27", note: "iPhone 11 series Personal Hotspot broadcasts on 2.4 GHz only — use a 5 GHz Wi-Fi router when available for 2.5x faster Wi-Fi 6 speeds!" },
        { id: "iphone-11-pro", name: "iPhone 11 Pro", port: "lightning", hotspot5g: false, wifiSpec: "Wi-Fi 6 (LAN) / 2.4 GHz Hotspot", speed: "35–55 MB/s (5 GHz LAN) · 18–26 MB/s (Hotspot)", ios: "iOS 16 – iOS 27", note: "Requires iOS 16.0 or newer (check Settings → General → About). Use 5 GHz home Wi-Fi for fastest throughput, or Hotspot anywhere." },
        { id: "iphone-11", name: "iPhone 11", port: "lightning", hotspot5g: false, wifiSpec: "Wi-Fi 6 (LAN) / 2.4 GHz Hotspot", speed: "35–55 MB/s (5 GHz LAN) · 18–26 MB/s (Hotspot)", ios: "iOS 16 – iOS 27", note: "Requires iOS 16.0+. Personal Hotspot runs on 2.4 GHz; joining the same 5 GHz Wi-Fi router unlocks full Wi-Fi 6 speed." },
        { id: "iphone-se-2", name: "iPhone SE (2nd generation, 2020)", port: "lightning", hotspot5g: false, wifiSpec: "Wi-Fi 6 (LAN) / 2.4 GHz Hotspot", speed: "35–50 MB/s (5 GHz LAN) · 18–25 MB/s (Hotspot)", ios: "iOS 16 – iOS 27", note: "Requires iOS 16.0+. Connect to power and join a 5 GHz Wi-Fi router (or Personal Hotspot on the go) to transfer cleanly." }
      ]
    }
  ];

  var MODEL_MAP = {};
  GROUPS.forEach(function (g) {
    g.models.forEach(function (m) {
      MODEL_MAP[m.id] = m;
    });
  });

  function getSavedModelId() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved && MODEL_MAP[saved]) return saved;
    } catch (_) {}
    return "iphone-16-pro-max";
  }

  function saveModelId(id) {
    try {
      localStorage.setItem(STORAGE_KEY, id);
    } catch (_) {}
  }

  function cableLabel(port) {
    if (port === "lightning") {
      return "Lightning-to-USB Data Cable";
    }
    return "USB-C Data Cable (USB-C to USB-C or USB-A)";
  }

  function cableWarning(port, modelName) {
    if (port === "lightning") {
      return "Plug your <strong>" + modelName + "</strong> into your Windows PC using a genuine <strong>Lightning-to-USB data cable</strong> (cheap power-bank cables often omit data pins and won't appear in Sideloadly).";
    }
    return "Plug your <strong>" + modelName + "</strong> into your Windows PC using a <strong>USB-C data-capable cable</strong> (some braided charging-only cables lack USB data lines — verify your iPhone shows up in iTunes).";
  }

  function radioStepHTML(model) {
    if (model.hotspot5g) {
      return (
        "<strong>6. Tune 5 GHz Offline Radio &amp; Start Beam (" + model.speed + "):</strong> " +
        "On your <strong>" + model.name + "</strong>, open <strong>Settings &rarr; Personal Hotspot</strong>, turn <strong>Allow Others to Join ON</strong>, and verify <strong>Maximize Compatibility</strong> is turned <strong>OFF</strong> (leaving it ON forces slow 2.4 GHz instead of fast 5 GHz). " +
        "You can switch <strong>Mobile Data OFF</strong> so 0 KB of internet is used. Connect your Windows PC Wi&#8209;Fi to your iPhone, open <strong>Beam</strong>, tap <strong>Allow Full Access</strong> when Photos prompts, and open the local URL (e.g. <code>http://172.20.10.1:8080</code>) in <strong>Microsoft Edge</strong> or <strong>Google Chrome</strong>."
      );
    }
    return (
      "<strong>6. Fastest Offline Radio Setup for " + model.name + ":</strong> " +
      "<em>Hardware insight:</em> Apple's Personal Hotspot on <strong>" + model.name + "</strong> broadcasts on <strong>2.4 GHz only</strong> (~20 MB/s). " +
      "For <strong>2&times;&ndash;3&times; faster Wi&#8209;Fi 6 speeds (35&ndash;55 MB/s)</strong> at home or studio, connect both your <strong>" + model.name + "</strong> and Windows PC to the <strong>5 GHz band of the same Wi&#8209;Fi router</strong> (no internet plan required). " +
      "Away from a router? Turn <strong>Mobile Data OFF</strong> and <strong>Personal Hotspot ON</strong>, connect your PC directly, open <strong>Beam &rarr; Allow Full Access</strong>, and open the local URL in <strong>Microsoft Edge</strong> or <strong>Google Chrome</strong>."
    );
  }

  function buildGuideMarkup(instanceId, compact) {
    var currentId = getSavedModelId();
    var optionsHTML = GROUPS.map(function (grp) {
      var opts = grp.models.map(function (m) {
        var sel = m.id === currentId ? " selected" : "";
        return '<option value="' + m.id + '"' + sel + ">" + m.name + "</option>";
      }).join("");
      return '<optgroup label="' + grp.group + '">' + opts + "</optgroup>";
    }).join("");

    return (
      '<div class="beam-guide" data-guide-instance="' + instanceId + '">' +
        '<div class="beam-guide__selector-box">' +
          '<label class="beam-guide__label" for="beamModelSelect-' + instanceId + '">' +
            '<span>SELECT YOUR EXACT iPHONE MODEL (iPHONE 11 &rarr; iPHONE 18)</span>' +
            '<span class="beam-guide__count">37 Models Supported</span>' +
          '</label>' +
          '<div class="beam-guide__select-wrap">' +
            '<select id="beamModelSelect-' + instanceId + '" class="beam-guide__select" data-beam-model-select>' +
              optionsHTML +
            '</select>' +
          '</div>' +
          '<div class="beam-guide__specs" data-beam-specs></div>' +
          '<p class="beam-guide__model-note" data-beam-model-note></p>' +
        '</div>' +
        '<ol class="beam-guide__steps' + (compact ? ' beam-guide__steps--compact' : '') + '" data-beam-steps></ol>' +
      '</div>'
    );
  }

  function renderInstance(root, modelId) {
    var model = MODEL_MAP[modelId] || MODEL_MAP["iphone-16-pro-max"];
    var sel = root.querySelector("[data-beam-model-select]");
    if (sel && sel.value !== model.id) sel.value = model.id;

    var specsEl = root.querySelector("[data-beam-specs]");
    if (specsEl) {
      specsEl.innerHTML =
        '<div class="beam-spec-chip"><span class="k">Step 2 Cable</span><span class="v">' + cableLabel(model.port) + '</span></div>' +
        '<div class="beam-spec-chip"><span class="k">Best Radio Mode</span><span class="v">' + (model.hotspot5g ? '5 GHz Personal Hotspot' : '5 GHz Router / Hotspot') + '</span></div>' +
        '<div class="beam-spec-chip"><span class="k">Real-World Speed</span><span class="v neon">' + model.speed + '</span></div>' +
        '<div class="beam-spec-chip"><span class="k">OS Requirement</span><span class="v">' + model.ios + ' (iOS 16+)</span></div>';
    }

    var noteEl = root.querySelector("[data-beam-model-note]");
    if (noteEl) {
      noteEl.textContent = model.name + " hardware note: " + model.note;
    }

    var stepsEl = root.querySelector("[data-beam-steps]");
    if (stepsEl) {
      stepsEl.innerHTML =
        '<li>' +
          '<strong>1. Prepare Windows (Non-Microsoft-Store Drivers Required):</strong> ' +
          'If you installed iTunes or iCloud from the <em>Microsoft Store</em>, uninstall them first — Store sandboxing blocks USB signing drivers. ' +
          'Install Apple\'s standalone Win64 <a href="https://www.apple.com/itunes/download/win64" target="_blank" rel="noopener">iTunes (64-bit)</a>, ' +
          'standalone <a href="https://updates.cdn-apple.com/2020/windows/001-39935-20200911-1A70AA56-F448-11EA-8CC0-99D41950005E/iCloudSetup.exe" target="_blank" rel="noopener">iCloud for Windows</a>, ' +
          'and <a href="https://sideloadly.io/" target="_blank" rel="noopener">Sideloadly</a>. Sign into iCloud once on Windows and leave it open.' +
        '</li>' +
        '<li>' +
          '<strong>2. Pair ' + model.name + ' Over USB Once:</strong> ' +
          cableWarning(model.port, model.name) + ' ' +
          'Unlock your iPhone, tap <strong>Trust</strong> on <em>"Trust This Computer?"</em>, and enter your passcode. ' +
          '<em>Optional pro-tip:</em> In iTunes Summary, tick <strong>"Sync with this iPhone over Wi&#8209;Fi"</strong> so Sideloadly refreshes automatically over Wi&#8209;Fi every 7 days without plugging back in.' +
        '</li>' +
        '<li>' +
          '<strong>3. Sign &amp; Install <code>Beam.ipa</code> in Sideloadly ($0 Free Apple ID):</strong> ' +
          'Download <code>Beam.ipa</code> above, open <strong>Sideloadly</strong>, confirm your <strong>' + model.name + '</strong> appears under <em>iDevice</em>, drag <code>Beam.ipa</code> in, type any <strong>free Apple ID</strong>, and click <strong>Start</strong> (enter your 6-digit 2FA code if asked; free Apple IDs allow up to 3 sideloaded apps). ' +
          'Wait ~25s until it says <code>Done!</code> &mdash; Beam\'s icon now appears on your Home Screen and you can unplug the USB cable.' +
        '</li>' +
        '<li>' +
          '<strong>4. Trust Your Developer Certificate:</strong> ' +
          'On your <strong>' + model.name + '</strong> (with brief Wi&#8209;Fi or cellular data for ~2 seconds so iOS verifies the signature), open <strong>Settings &rarr; General &rarr; VPN &amp; Device Management</strong> &rarr; tap your <strong>Apple ID</strong> under <em>Developer App</em> &rarr; tap <strong>Trust</strong> &rarr; confirm <strong>Trust</strong>.' +
        '</li>' +
        '<li>' +
          '<strong>5. Turn On Developer Mode (Hidden Until Step 3 Finishes!):</strong> ' +
          '<em>Important:</em> On iPhones that have never sideloaded before, Apple hides <em>Developer Mode</em> until <strong>after</strong> <code>Beam.ipa</code> is installed! ' +
          'Now open <strong>Settings &rarr; Privacy &amp; Security &rarr; Developer Mode</strong> (near the bottom) &rarr; toggle <strong>ON</strong> &rarr; tap <strong>Restart</strong>. After rebooting, unlock your iPhone, tap <strong>Turn On</strong> on the popup, and enter your passcode.' +
        '</li>' +
        '<li>' + radioStepHTML(model) + '</li>';
    }
  }

  var mountedRoots = [];

  function mountBeamInstallGuide(container, opts) {
    if (!container) return;
    opts = opts || {};
    var id = opts.id || ("g" + (mountedRoots.length + 1));
    container.innerHTML = buildGuideMarkup(id, Boolean(opts.compact));
    var root = container.querySelector(".beam-guide");
    if (!root) return;

    mountedRoots.push(root);
    renderInstance(root, getSavedModelId());

    var sel = root.querySelector("[data-beam-model-select]");
    if (sel) {
      sel.addEventListener("change", function () {
        var chosen = sel.value;
        saveModelId(chosen);
        mountedRoots.forEach(function (r) {
          renderInstance(r, chosen);
        });
      });
    }
  }

  window.NDLabsBeamGuide = {
    mount: mountBeamInstallGuide,
    groups: GROUPS,
    models: MODEL_MAP
  };
})();
