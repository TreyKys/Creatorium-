/* ==========================================================================
   Beam — Minimalist iPhone 11 → iPhone 18 Setup Guide Engine
   Product of ND Labs (NeuroDev Labs · neurodevlabs.cloud)
   Covers all 37 iPhone variants (2019–2026) with concise, scannable steps.
   ========================================================================== */
(function () {
  "use strict";

  var STORAGE_KEY = "ndlabs.beam.selectedIphoneModel";

  var GROUPS = [
    {
      group: "iPhone 18 Series & Foldable (2026)",
      models: [
        { id: "iphone-18-pro-max", name: "iPhone 18 Pro Max", port: "usb-c", hotspot5g: true, speed: "60–85 MB/s", tip: "Sustained cooling keeps 5 GHz Hotspot fast on 100+ GB 4K libraries." },
        { id: "iphone-18-pro", name: "iPhone 18 Pro", port: "usb-c", hotspot5g: true, speed: "60–85 MB/s", tip: "Transfers raw 48MP ProRAW and 4K ProRes without compression." },
        { id: "iphone-duo", name: "iPhone Duo (Foldable)", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "Works folded or open; stays active even if the screen dims." },
        { id: "iphone-18-plus", name: "iPhone 18 Plus", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "5 GHz Hotspot is faster than its USB 2.0 cable speed." },
        { id: "iphone-18", name: "iPhone 18", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "5 GHz Hotspot avoids Windows USB cable dropouts." },
        { id: "iphone-18e", name: "iPhone 18e", port: "usb-c", hotspot5g: true, speed: "50–70 MB/s", tip: "Keep 'Maximize Compatibility' off in Hotspot settings for 5 GHz." }
      ]
    },
    {
      group: "iPhone 17 Series & iPhone Air (2025–2026)",
      models: [
        { id: "iphone-17-pro-max", name: "iPhone 17 Pro Max", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "Vapor-chamber cooling prevents Hotspot slowdowns on long 4K transfers." },
        { id: "iphone-17-pro", name: "iPhone 17 Pro", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "Keeps ProRAW, ProRes, and Live Photo pairs completely intact." },
        { id: "iphone-air", name: "iPhone Air (17 Air)", port: "usb-c", hotspot5g: true, speed: "50–75 MB/s", tip: "Remove thick cases during 80+ GB transfers to keep 5 GHz speeds high." },
        { id: "iphone-17", name: "iPhone 17", port: "usb-c", hotspot5g: true, speed: "50–75 MB/s", tip: "Wireless 5 GHz Hotspot outpaces its USB 2.0 port." },
        { id: "iphone-17e", name: "iPhone 17e", port: "usb-c", hotspot5g: true, speed: "45–65 MB/s", tip: "Keep 'Maximize Compatibility' off in Hotspot settings for 5 GHz." }
      ]
    },
    {
      group: "iPhone 16 Series (2024–2025)",
      models: [
        { id: "iphone-16-pro-max", name: "iPhone 16 Pro Max", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "Streams 4K120 video originals with zero temp storage on phone." },
        { id: "iphone-16-pro", name: "iPhone 16 Pro", port: "usb-c", hotspot5g: true, speed: "55–80 MB/s", tip: "Streams 4K120 video and 48MP ProRAW directly to Windows folders." },
        { id: "iphone-16-plus", name: "iPhone 16 Plus", port: "usb-c", hotspot5g: true, speed: "50–75 MB/s", tip: "5 GHz Hotspot is faster and more reliable than USB 2.0 cables." },
        { id: "iphone-16", name: "iPhone 16", port: "usb-c", hotspot5g: true, speed: "50–75 MB/s", tip: "5 GHz Hotspot bypasses Windows Explorer cable disconnects." },
        { id: "iphone-16e", name: "iPhone 16e", port: "usb-c", hotspot5g: true, speed: "45–65 MB/s", tip: "Apple C1 chip keeps battery drain low during large transfers." }
      ]
    },
    {
      group: "iPhone 15 Series (2023)",
      models: [
        { id: "iphone-15-pro-max", name: "iPhone 15 Pro Max", port: "usb-c", hotspot5g: true, speed: "50–75 MB/s", tip: "Handles ProRes 4K MOV and 48MP ProRAW with zero quality loss." },
        { id: "iphone-15-pro", name: "iPhone 15 Pro", port: "usb-c", hotspot5g: true, speed: "50–75 MB/s", tip: "Handles ProRes 4K MOV and 48MP ProRAW with zero quality loss." },
        { id: "iphone-15-plus", name: "iPhone 15 Plus", port: "usb-c", hotspot5g: true, speed: "45–65 MB/s", tip: "Leave 'Maximize Compatibility' off in Hotspot settings for 5 GHz." },
        { id: "iphone-15", name: "iPhone 15", port: "usb-c", hotspot5g: true, speed: "45–65 MB/s", tip: "Leave 'Maximize Compatibility' off in Hotspot settings for 5 GHz." }
      ]
    },
    {
      group: "iPhone 14 Series (2022)",
      models: [
        { id: "iphone-14-pro-max", name: "iPhone 14 Pro Max", port: "lightning", hotspot5g: true, speed: "45–65 MB/s", tip: "Pairs once via Lightning cable, then transfers wirelessly at 5 GHz." },
        { id: "iphone-14-pro", name: "iPhone 14 Pro", port: "lightning", hotspot5g: true, speed: "45–65 MB/s", tip: "Pairs once via Lightning cable, then transfers wirelessly at 5 GHz." },
        { id: "iphone-14-plus", name: "iPhone 14 Plus", port: "lightning", hotspot5g: true, speed: "45–65 MB/s", tip: "Last Lightning generation — 5 GHz Hotspot beats Lightning cable speeds." },
        { id: "iphone-14", name: "iPhone 14", port: "lightning", hotspot5g: true, speed: "45–65 MB/s", tip: "Last Lightning generation — 5 GHz Hotspot beats Lightning cable speeds." }
      ]
    },
    {
      group: "iPhone 13 Series & SE 3rd Gen (2021–2022)",
      models: [
        { id: "iphone-13-pro-max", name: "iPhone 13 Pro Max", port: "lightning", hotspot5g: true, speed: "45–65 MB/s", tip: "Moves multi-GB ProRes videos that normally crash Windows cable import." },
        { id: "iphone-13-pro", name: "iPhone 13 Pro", port: "lightning", hotspot5g: true, speed: "45–65 MB/s", tip: "Moves multi-GB ProRes videos that normally crash Windows cable import." },
        { id: "iphone-13", name: "iPhone 13", port: "lightning", hotspot5g: true, speed: "40–60 MB/s", tip: "Keep 'Maximize Compatibility' off in Hotspot settings for 5 GHz." },
        { id: "iphone-13-mini", name: "iPhone 13 mini", port: "lightning", hotspot5g: true, speed: "40–60 MB/s", tip: "Plug into a charger when moving 50+ GB libraries." },
        { id: "iphone-se-3", name: "iPhone SE (3rd generation, 2022)", port: "lightning", hotspot5g: false, speed: "35–55 MB/s", tip: "Hotspot on SE is 2.4 GHz — use a 5 GHz home Wi-Fi router for 2x speed." }
      ]
    },
    {
      group: "iPhone 12 Series (2020)",
      models: [
        { id: "iphone-12-pro-max", name: "iPhone 12 Pro Max", port: "lightning", hotspot5g: true, speed: "40–60 MB/s", tip: "First iPhone lineup with 5 GHz Hotspot — keep 'Maximize Compatibility' off." },
        { id: "iphone-12-pro", name: "iPhone 12 Pro", port: "lightning", hotspot5g: true, speed: "40–60 MB/s", tip: "Transfers Apple ProRAW and Dolby Vision HDR videos untouched." },
        { id: "iphone-12", name: "iPhone 12", port: "lightning", hotspot5g: true, speed: "40–60 MB/s", tip: "Turn 'Maximize Compatibility' off in Personal Hotspot for 5 GHz." },
        { id: "iphone-12-mini", name: "iPhone 12 mini", port: "lightning", hotspot5g: true, speed: "40–60 MB/s", tip: "Keep connected to power during large 50+ GB transfers." }
      ]
    },
    {
      group: "iPhone 11 Series & SE 2nd Gen (2019–2020)",
      models: [
        { id: "iphone-11-pro-max", name: "iPhone 11 Pro Max", port: "lightning", hotspot5g: false, speed: "35–55 MB/s", tip: "Requires iOS 16+. Join a 5 GHz Wi-Fi router for fastest Wi-Fi 6 speed." },
        { id: "iphone-11-pro", name: "iPhone 11 Pro", port: "lightning", hotspot5g: false, speed: "35–55 MB/s", tip: "Requires iOS 16+. Join a 5 GHz Wi-Fi router for fastest Wi-Fi 6 speed." },
        { id: "iphone-11", name: "iPhone 11", port: "lightning", hotspot5g: false, speed: "35–55 MB/s", tip: "Requires iOS 16+. Join a 5 GHz Wi-Fi router for fastest Wi-Fi 6 speed." },
        { id: "iphone-se-2", name: "iPhone SE (2nd generation, 2020)", port: "lightning", hotspot5g: false, speed: "35–50 MB/s", tip: "Requires iOS 16+. Connect to power and join a 5 GHz Wi-Fi router." }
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

  function cableShort(port) {
    return port === "lightning" ? "Lightning data cable" : "USB-C data cable";
  }

  function radioStepHTML(model) {
    if (model.hotspot5g) {
      return (
        "<span class=\"step-num\">06</span>" +
        "<div><strong>Beam offline over 5 GHz Hotspot</strong><p>" +
        "In <strong>Settings &rarr; Personal Hotspot</strong>, turn Hotspot <strong>On</strong> and switch <strong>Maximize Compatibility Off</strong> (Mobile Data can stay off). Connect your PC, open Beam &rarr; <strong>Allow Full Access</strong>, and open the shown link in Edge or Chrome." +
        "</p></div>"
      );
    }
    return (
      "<span class=\"step-num\">06</span>" +
      "<div><strong>Connect &amp; beam offline</strong><p>" +
      "<strong>" + model.name + "</strong> Hotspot uses 2.4 GHz (~20 MB/s) &mdash; for 2.5&times; faster speed, connect both devices to the same <strong>5 GHz Wi&#8209;Fi router</strong> (or Hotspot anywhere). Open Beam &rarr; <strong>Allow Full Access</strong>, then open the link in Edge or Chrome." +
      "</p></div>"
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
        '<div class="beam-guide__bar">' +
          '<div class="beam-guide__field">' +
            '<label class="beam-guide__label" for="beamModelSelect-' + instanceId + '">Your iPhone model</label>' +
            '<select id="beamModelSelect-' + instanceId + '" class="beam-guide__select" data-beam-model-select>' +
              optionsHTML +
            '</select>' +
          '</div>' +
          '<div class="beam-guide__pills" data-beam-specs></div>' +
        '</div>' +
        '<p class="beam-guide__tip" data-beam-model-note></p>' +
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
        '<span class="beam-pill">' + cableShort(model.port) + '</span>' +
        '<span class="beam-pill">' + (model.hotspot5g ? "5 GHz Hotspot" : "5 GHz Wi-Fi / Hotspot") + '</span>' +
        '<span class="beam-pill beam-pill--live">' + model.speed + '</span>';
    }

    var noteEl = root.querySelector("[data-beam-model-note]");
    if (noteEl) {
      noteEl.textContent = model.tip;
    }

    var stepsEl = root.querySelector("[data-beam-steps]");
    if (stepsEl) {
      stepsEl.innerHTML =
        '<li>' +
          '<span class="step-num">01</span>' +
          '<div><strong>Install Windows drivers &amp; Sideloadly</strong><p>' +
          'Remove Microsoft Store iTunes/iCloud if installed, then install Apple\'s standalone ' +
          '<a href="https://www.apple.com/itunes/download/win64" target="_blank" rel="noopener">iTunes</a>, ' +
          '<a href="https://updates.cdn-apple.com/2020/windows/001-39935-20200911-1A70AA56-F448-11EA-8CC0-99D41950005E/iCloudSetup.exe" target="_blank" rel="noopener">iCloud</a>, and ' +
          '<a href="https://sideloadly.io/" target="_blank" rel="noopener">Sideloadly</a>. Sign into iCloud once.' +
          '</p></div>' +
        '</li>' +
        '<li>' +
          '<span class="step-num">02</span>' +
          '<div><strong>Plug in once with a ' + cableShort(model.port) + '</strong><p>' +
          'Connect your <strong>' + model.name + '</strong> to your PC (avoid charge-only cables), unlock your phone, and tap <strong>Trust This Computer</strong>.' +
          '</p></div>' +
        '</li>' +
        '<li>' +
          '<span class="step-num">03</span>' +
          '<div><strong>Drop <code>Beam.ipa</code> into Sideloadly</strong><p>' +
          'Sign with any free Apple ID and click <strong>Start</strong>. Once it says <code>Done!</code>, unplug the cable.' +
          '</p></div>' +
        '</li>' +
        '<li>' +
          '<span class="step-num">04</span>' +
          '<div><strong>Trust your Apple ID</strong><p>' +
          'Open <strong>Settings &rarr; General &rarr; VPN &amp; Device Management</strong>, tap your Apple ID, and tap <strong>Trust</strong>.' +
          '</p></div>' +
        '</li>' +
        '<li>' +
          '<span class="step-num">05</span>' +
          '<div><strong>Enable Developer Mode</strong><p>' +
          'Appears <em>after</em> Step 3 finishes: go to <strong>Settings &rarr; Privacy &amp; Security &rarr; Developer Mode</strong> &rarr; toggle <strong>On</strong> &rarr; restart &amp; confirm.' +
          '</p></div>' +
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
