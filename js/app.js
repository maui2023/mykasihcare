/* MyKasihCare — Multi-page Bootstrap 5 Controller */
(function () {
  "use strict";

  const DEFAULT_LANG = "ms";
  const STORAGE_LANG_KEY = "mykasihcare_lang";
  const STORAGE_SIZE_KEY = "mykasihcare_text_size";
  const STORAGE_REVIEWS_KEY = "mykasihcare_user_reviews";

  const NAV_GROUPS = [
    { type: "link", page: "home", href: "index.html", key: "nav.home" },
    {
      type: "dropdown",
      id: "navInfo",
      key: "nav.groupInfo",
      items: [
        { page: "about", href: "about.html", key: "nav.about" },
        { page: "assistance", href: "assistance.html", key: "nav.assistance" },
        { page: "agencies", href: "agencies.html", key: "nav.agencies" }
      ]
    },
    {
      type: "dropdown",
      id: "navPrograms",
      key: "nav.groupPrograms",
      items: [
        { page: "programs", href: "programs.html", key: "nav.programs" },
        { page: "crowdfunding", href: "crowdfunding.html", key: "nav.crowdfunding" },
        { page: "cases", href: "cases.html", key: "nav.cases" }
      ]
    },
    {
      type: "dropdown",
      id: "navForms",
      key: "nav.groupForms",
      items: [
        { page: "apply", href: "apply.html", key: "nav.apply" },
        { page: "volunteer", href: "volunteer.html", key: "nav.volunteer" },
        { page: "feedback", href: "feedback.html", key: "nav.feedback" }
      ]
    }
  ];

  const state = {
    page: document.body.dataset.page || "home",
    lang: localStorage.getItem(STORAGE_LANG_KEY) || DEFAULT_LANG,
    textSize: localStorage.getItem(STORAGE_SIZE_KEY) || "normal",
    programFilter: "all",
    data: {}
  };

  function pick(value) {
    if (value == null) return "";
    if (typeof value === "string" || typeof value === "number") return String(value);
    return value[state.lang] || value[DEFAULT_LANG] || value.en || "";
  }

  function getPath(obj, path) {
    return path.split(".").reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : null), obj);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatRM(amount) {
    return "RM " + Number(amount || 0).toLocaleString("en-MY");
  }

  function getBiIcon(name) {
    const map = {
      basket: "bi-basket2-fill",
      "heart-pulse": "bi-heart-pulse-fill",
      "book-open": "bi-book-fill",
      "hand-heart": "bi-people-fill",
      "shield-alert": "bi-shield-exclamation",
      home: "bi-house-heart-fill"
    };
    return map[name] || "bi-heart-fill";
  }

  async function loadAllData() {
    const files = [
      ["ui", "data/ui.json"],
      ["org", "data/organization.json"],
      ["assistance", "data/assistance.json"],
      ["programs", "data/programs.json"],
      ["crowdfunding", "data/crowdfunding.json"],
      ["cases", "data/daily-cases.json"],
      ["agencies", "data/agencies.json"],
      ["reviews", "data/reviews.json"]
    ];
    const entries = await Promise.all(
      files.map(async ([k, url]) => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} loading ${url}`);
        return [k, await res.json()];
      })
    );
    entries.forEach(([k, json]) => {
      state.data[k] = json;
    });
  }

  function applyTextSize(size) {
    state.textSize = size;
    localStorage.setItem(STORAGE_SIZE_KEY, size);
    if (size === "normal") {
      document.documentElement.removeAttribute("data-text-size");
    } else {
      document.documentElement.setAttribute("data-text-size", size);
    }
    document.querySelectorAll(".size-btn").forEach((btn) => {
      const active = btn.dataset.size === size;
      btn.classList.toggle("btn-primary", active);
      btn.classList.toggle("btn-outline-secondary", !active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function renderSharedChrome() {
    const ui = state.data.ui;
    const org = state.data.org;

    const langOptions = (ui.languages || [])
      .map((l) => {
        const selected = l.code === state.lang ? "selected" : "";
        return `<option value="${esc(l.code)}" ${selected}>${esc(l.name)}</option>`;
      })
      .join("");

    const navLinks = NAV_GROUPS.map((group) => {
      if (group.type === "link") {
        const active = group.page === state.page;
        const label = pick(getPath(ui, group.key));
        return `<li class="nav-item"><a class="nav-link ${active ? "active" : ""}" href="${group.href}" ${
          active ? 'aria-current="page"' : ""
        }>${esc(label)}</a></li>`;
      }
      const hasActive = group.items.some((i) => i.page === state.page);
      const groupLabel = pick(getPath(ui, group.key));
      const subLinks = group.items
        .map((sub) => {
          const subActive = sub.page === state.page;
          const subLabel = pick(getPath(ui, sub.key));
          return `<li><a class="dropdown-item ${subActive ? "active" : ""}" href="${sub.href}" ${
            subActive ? 'aria-current="page"' : ""
          }>${esc(subLabel)}</a></li>`;
        })
        .join("");
      return `
        <li class="nav-item dropdown">
          <a class="nav-link dropdown-toggle ${hasActive ? "active" : ""}" href="#" id="${group.id}" role="button" data-bs-toggle="dropdown" aria-expanded="false">
            ${esc(groupLabel)}
          </a>
          <ul class="dropdown-menu" aria-labelledby="${group.id}">
            ${subLinks}
          </ul>
        </li>`;
    }).join("");

    document.getElementById("site-header").innerHTML = `
      <a href="#main-content" class="visually-hidden-focusable btn btn-primary m-2">${esc(
        pick(ui.accessibility.skipToContent)
      )}</a>
      <div class="utility-bar py-2">
        <div class="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div class="d-flex flex-wrap align-items-center gap-3">
            <span class="fw-bold text-primary"><i class="bi bi-telephone-fill me-1"></i>${esc(org.contact.phoneDisplay)}</span>
            <span class="d-none d-md-inline text-secondary">${esc(pick(org.contact.operatingHours))}</span>
          </div>
          <div class="d-flex flex-wrap align-items-center gap-3">
            <div class="d-flex align-items-center gap-1" role="group" aria-label="Text size">
              <span class="text-secondary fw-semibold me-1">${esc(pick(ui.accessibility.textSizeLabel))}</span>
              <button type="button" class="btn btn-sm btn-outline-secondary size-btn" data-size="normal">A</button>
              <button type="button" class="btn btn-sm btn-outline-secondary size-btn" data-size="large">A+</button>
              <button type="button" class="btn btn-sm btn-outline-secondary size-btn" data-size="xlarge">A++</button>
            </div>
            <div class="d-flex align-items-center gap-2">
              <label for="lang-select" class="text-secondary fw-semibold mb-0"><i class="bi bi-translate me-1"></i>${esc(
                pick(ui.nav.languageLabel)
              )}:</label>
              <select id="lang-select" class="form-select form-select-sm lang-select" aria-label="${esc(
                pick(ui.nav.languageLabel)
              )}">
                ${langOptions}
              </select>
            </div>
          </div>
        </div>
      </div>
      <nav class="navbar navbar-expand-lg bg-white border-bottom sticky-top shadow-sm">
        <div class="container">
          <a class="navbar-brand d-flex align-items-center gap-2" href="index.html">
            <span class="d-inline-flex align-items-center justify-content-center rounded bg-primary text-white" style="width:38px;height:38px;">
              <i class="bi bi-heart-fill"></i>
            </span>
            <span>
              <span class="d-block navbar-brand-title">${esc(org.name)}</span>
              <span class="d-block navbar-brand-sub">${esc(org.fullName)}</span>
            </span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNavbar">
            <ul class="navbar-nav ms-auto mb-2 mb-lg-0 gap-1 align-items-lg-center">
              ${navLinks}
              <li class="nav-item ms-lg-2">
                <button type="button" class="btn btn-primary btn-sm open-donate-btn">${esc(pick(ui.hero.ctaDonate))}</button>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    `;

    const socialLinks = org.socialMedia
      .map(
        (s) =>
          `<li class="mb-1"><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.platform)} (${esc(
            s.handle
          )})</a></li>`
      )
      .join("");

    document.getElementById("site-footer").innerHTML = `
      <footer class="site-footer py-5 mt-auto">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-5">
              <h2 class="h4 fw-bold text-white mb-2">${esc(org.name)}</h2>
              <p class="mb-2 opacity-75">${esc(pick(org.tagline))}</p>
              <p class="small mb-0 opacity-75"><i class="bi bi-geo-alt me-1"></i>${esc(pick(org.contact.address))}</p>
            </div>
            <div class="col-sm-6 col-lg-3">
              <h3 class="h6 fw-bold text-uppercase text-white mb-3">${esc(pick(ui.footer.quickLinks))}</h3>
              <ul class="list-unstyled mb-0">
                <li class="mb-1"><a href="about.html">${esc(pick(ui.nav.about))}</a></li>
                <li class="mb-1"><a href="assistance.html">${esc(pick(ui.nav.assistance))}</a></li>
                <li class="mb-1"><a href="crowdfunding.html">${esc(pick(ui.nav.crowdfunding))}</a></li>
                <li class="mb-1"><a href="apply.html">${esc(pick(ui.nav.apply))}</a></li>
                <li class="mb-1"><a href="agencies.html">${esc(pick(ui.nav.agencies))}</a></li>
              </ul>
            </div>
            <div class="col-sm-6 col-lg-4">
              <h3 class="h6 fw-bold text-uppercase text-white mb-3">${esc(pick(ui.footer.socialTitle))}</h3>
              <ul class="list-unstyled mb-0">${socialLinks}</ul>
            </div>
          </div>
          <hr class="border-secondary my-4" />
          <p class="small mb-0 opacity-75">&copy; 2026 ${esc(org.name)}. ${esc(pick(ui.footer.rights))}</p>
        </div>
      </footer>
    `;

    document.getElementById("donate-modal-root").innerHTML = `
      <div class="modal fade" id="donateModal" tabindex="-1" aria-labelledby="donateModalLabel" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h2 class="modal-title h5 fw-bold text-primary" id="donateModalLabel">${esc(pick(ui.donateModal.title))}</h2>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <p class="text-secondary">${esc(pick(ui.donateModal.subtitle))}</p>
              <div class="list-group mb-3">
                <div class="list-group-item d-flex justify-content-between">
                  <span class="text-secondary">${esc(pick(ui.donateModal.bankName))}</span>
                  <strong>${esc(org.donation.bankName)}</strong>
                </div>
                <div class="list-group-item d-flex justify-content-between">
                  <span class="text-secondary">${esc(pick(ui.donateModal.accountName))}</span>
                  <strong class="text-end">${esc(org.donation.accountName)}</strong>
                </div>
                <div class="list-group-item d-flex justify-content-between">
                  <span class="text-secondary">${esc(pick(ui.donateModal.accountNumber))}</span>
                  <strong class="text-primary fs-5">${esc(org.donation.accountNumber)}</strong>
                </div>
              </div>
              <p class="small fw-bold text-warning-emphasis mb-0">${esc(pick(org.donation.referenceHint))}</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-primary" id="copy-acc-btn">${esc(pick(ui.donateModal.copyBtn))}</button>
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">${esc(pick(ui.donateModal.close))}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    applyTextSize(state.textSize);
  }

  function applyStaticTranslations() {
    document.documentElement.lang = state.lang;
    const ui = state.data.ui;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getPath(ui, el.dataset.i18n);
      if (val) el.textContent = pick(val);
    });
  }

  function renderHome() {
    const org = state.data.org;
    const ui = state.data.ui;

    document.getElementById("hero-reg").textContent = org.registrationNo;
    document.getElementById("hero-tagline").textContent = pick(org.tagline);
    document.getElementById("hero-desc").textContent = pick(org.heroDescription);

    document.getElementById("home-quick-contact").innerHTML = `
      <p class="mb-2"><i class="bi bi-telephone me-2 text-primary"></i><strong>${esc(org.contact.phoneDisplay)}</strong></p>
      <p class="mb-2"><i class="bi bi-envelope me-2 text-primary"></i>${esc(org.contact.email)}</p>
      <p class="mb-2"><i class="bi bi-clock me-2 text-primary"></i>${esc(pick(org.contact.operatingHours))}</p>
      <p class="mb-0"><i class="bi bi-geo-alt me-2 text-primary"></i>${esc(pick(org.contact.address))}</p>
    `;

    document.getElementById("stats-strip").innerHTML = org.stats
      .map(
        (s) => `
        <div class="col-6 col-md-3">
          <div class="card text-center h-100">
            <div class="card-body py-3">
              <div class="fs-3 fw-bold text-primary">${esc(s.value)}</div>
              <div class="small fw-semibold text-secondary">${esc(pick(s.label))}</div>
            </div>
          </div>
        </div>`
      )
      .join("");

    const quickPages = [
      { href: "assistance.html", icon: "bi-basket2-fill", title: ui.nav.assistance, desc: ui.sections.assistance.subtitle },
      { href: "programs.html", icon: "bi-calendar-check-fill", title: ui.nav.programs, desc: ui.sections.programs.title },
      { href: "cases.html", icon: "bi-newspaper", title: ui.nav.cases, desc: ui.sections.cases.subtitle },
      { href: "agencies.html", icon: "bi-building-fill", title: ui.nav.agencies, desc: ui.sections.agencies.subtitle }
    ];

    document.getElementById("home-quick-cards").innerHTML = quickPages
      .map(
        (q) => `
        <div class="col-md-6 col-lg-3">
          <a href="${q.href}" class="card h-100 text-decoration-none text-dark">
            <div class="card-body">
              <div class="fs-3 text-primary mb-2"><i class="bi ${q.icon}"></i></div>
              <h3 class="h5 fw-bold">${esc(pick(q.title))}</h3>
              <p class="small text-secondary mb-0">${esc(pick(q.desc))}</p>
            </div>
          </a>
        </div>`
      )
      .join("");

    const uiCf = ui.sections.crowdfunding;
    document.getElementById("home-featured-campaigns").innerHTML = state.data.crowdfunding
      .slice(0, 2)
      .map((c) => {
        const pct = Math.min(100, Math.round((c.raisedRM / c.targetRM) * 100));
        return `
          <div class="col-md-6">
            <div class="card h-100">
              <div class="card-body d-flex flex-column justify-content-between">
                <div>
                  <span class="badge bg-soft-warm mb-2">${esc(pick(c.category))}</span>
                  <h3 class="h5 fw-bold">${esc(pick(c.title))}</h3>
                  <p class="text-secondary small">${esc(pick(c.description))}</p>
                </div>
                <div>
                  <div class="d-flex justify-content-between small fw-bold mb-1">
                    <span class="text-primary">${esc(formatRM(c.raisedRM))}</span>
                    <span class="text-secondary">${esc(pick(uiCf.target))}: ${esc(formatRM(c.targetRM))}</span>
                  </div>
                  <div class="progress mb-3" style="height: 12px;">
                    <div class="progress-bar bg-success" role="progressbar" style="width:${pct}%" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
                  </div>
                  <button type="button" class="btn btn-primary w-100 open-donate-btn">${esc(pick(uiCf.donateBtn))}</button>
                </div>
              </div>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderAbout() {
    const org = state.data.org;
    const ui = state.data.ui;
    document.getElementById("about-description").textContent = pick(org.aboutDescription);
    document.getElementById("about-mission").textContent = pick(org.mission);
    document.getElementById("about-vision").textContent = pick(org.vision);
    document.getElementById("about-values").innerHTML = org.values
      .map((v) => `<span class="badge bg-soft-green border border-success-subtle px-3 py-2">${esc(pick(v))}</span>`)
      .join("");

    document.getElementById("about-contact").innerHTML = `
      <dt class="small text-muted text-uppercase">${esc(pick(ui.forms.phone))}</dt>
      <dd class="mb-2"><a href="tel:${esc(org.contact.whatsappNumber)}">${esc(org.contact.phoneDisplay)}</a></dd>
      <dt class="small text-muted text-uppercase">Email</dt>
      <dd class="mb-2"><a href="mailto:${esc(org.contact.email)}">${esc(org.contact.email)}</a></dd>
      <dt class="small text-muted text-uppercase">${esc(pick(ui.forms.location))}</dt>
      <dd class="mb-2">${esc(pick(org.contact.address))}</dd>
      <dt class="small text-muted text-uppercase">${esc(pick(ui.forms.availability))}</dt>
      <dd class="mb-0">${esc(pick(org.contact.operatingHours))}</dd>
    `;

    document.getElementById("about-socials").innerHTML = org.socialMedia
      .map(
        (s) =>
          `<a class="btn btn-outline-primary btn-sm text-start" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer"><i class="bi bi-box-arrow-up-right me-2"></i>${esc(
            s.platform
          )} · ${esc(s.handle)}</a>`
      )
      .join("");
  }

  function renderAssistance() {
    const btnText = pick(state.data.ui.sections.assistance.applyBtn);
    document.getElementById("assistance-grid").innerHTML = state.data.assistance
      .map(
        (item) => `
        <div class="col-md-6 col-lg-4">
          <div class="card h-100">
            <div class="card-body d-flex flex-column justify-content-between">
              <div>
                <div class="fs-2 text-primary mb-2"><i class="bi ${getBiIcon(item.icon)}"></i></div>
                <h2 class="h5 fw-bold">${esc(pick(item.title))}</h2>
                <p class="text-secondary">${esc(pick(item.description))}</p>
                <div class="p-2 bg-light border-start border-4 border-primary small text-secondary mb-3">
                  ${esc(pick(item.eligibility))}
                </div>
              </div>
              <a href="apply.html?type=${encodeURIComponent(item.id)}" class="btn btn-outline-primary">${esc(btnText)}</a>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function renderPrograms() {
    const uiProg = state.data.ui.sections.programs;
    const filtered = state.data.programs.filter((p) =>
      state.programFilter === "all" ? true : p.status === state.programFilter
    );
    document.getElementById("programs-grid").innerHTML = filtered
      .map((p) => {
        const active = p.status === "active";
        const badgeCls = active ? "bg-soft-green" : "bg-secondary-subtle text-dark";
        const statusText = active ? pick(uiProg.filterActive) : pick(uiProg.filterCompleted);
        return `
          <div class="col-md-6">
            <div class="card h-100">
              <div class="card-body">
                <span class="badge ${badgeCls} mb-2">${esc(statusText)}</span>
                <h2 class="h5 fw-bold">${esc(pick(p.title))}</h2>
                <p class="text-secondary">${esc(pick(p.summary))}</p>
                <hr />
                <div class="small text-muted d-flex flex-wrap gap-3">
                  <span><strong>${esc(pick(uiProg.beneficiariesLabel))}:</strong> ${esc(p.beneficiaries)}</span>
                  <span><i class="bi bi-geo-alt me-1"></i>${esc(p.location)}</span>
                  <span><i class="bi bi-calendar me-1"></i>${esc(p.date)}</span>
                </div>
              </div>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderCrowdfunding() {
    const uiCf = state.data.ui.sections.crowdfunding;
    document.getElementById("crowdfunding-grid").innerHTML = state.data.crowdfunding
      .map((c) => {
        const pct = Math.min(100, Math.round((c.raisedRM / c.targetRM) * 100));
        const updatesHtml = (c.updates || [])
          .map(
            (u) => `<li class="list-group-item px-0"><small class="fw-bold text-primary d-block">${esc(u.date)}</small>${esc(
              pick(u.text)
            )}</li>`
          )
          .join("");
        return `
          <div class="col-lg-6">
            <div class="card h-100">
              <div class="card-body d-flex flex-column justify-content-between">
                <div>
                  <span class="badge bg-soft-warm mb-2">${esc(pick(c.category))}</span>
                  <h2 class="h4 fw-bold">${esc(pick(c.title))}</h2>
                  <p class="text-secondary">${esc(pick(c.description))}</p>
                  <div class="p-3 bg-light rounded border mb-3">
                    <div class="d-flex justify-content-between align-items-baseline mb-2">
                      <span class="fs-4 fw-bold text-primary">${esc(formatRM(c.raisedRM))}</span>
                      <span class="small text-secondary">${esc(pick(uiCf.target))}: ${esc(formatRM(c.targetRM))}</span>
                    </div>
                    <div class="progress mb-2" style="height: 14px;">
                      <div class="progress-bar bg-success" role="progressbar" style="width:${pct}%" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                    <div class="d-flex justify-content-between small fw-semibold text-secondary">
                      <span>${pct}% ${esc(pick(uiCf.raised))}</span>
                      <span>${esc(c.donorsCount)} ${esc(pick(uiCf.donors))}</span>
                    </div>
                  </div>
                  <h3 class="h6 fw-bold">${esc(pick(uiCf.updatesTitle))}</h3>
                  <ul class="list-group list-group-flush mb-3">${updatesHtml}</ul>
                </div>
                <button type="button" class="btn btn-primary btn-lg w-100 open-donate-btn">${esc(pick(uiCf.donateBtn))}</button>
              </div>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderCases() {
    const viewLabel = pick(state.data.ui.sections.cases.viewPost);
    document.getElementById("cases-grid").innerHTML = state.data.cases
      .map(
        (c) => `
        <div class="col-md-6 col-lg-4">
          <div class="card h-100">
            <div class="card-body d-flex flex-column justify-content-between">
              <div>
                <div class="d-flex justify-content-between align-items-center mb-2">
                  <span class="badge bg-soft-warm">${esc(pick(c.tag))}</span>
                  <small class="text-muted">${esc(c.date)}</small>
                </div>
                <h2 class="h5 fw-bold">${esc(pick(c.title))}</h2>
                <p class="text-secondary">${esc(pick(c.summary))}</p>
              </div>
              <div>
                <div class="small text-muted mb-3">
                  <i class="bi bi-geo-alt me-1"></i>${esc(c.location)} · <strong>${esc(c.platform)}</strong>
                </div>
                <a class="btn btn-outline-primary w-100" href="${esc(c.platformUrl)}" target="_blank" rel="noopener noreferrer">${esc(
          viewLabel
        )} (${esc(c.platform)})</a>
              </div>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function renderVolunteer() {
    const org = state.data.org;
    document.getElementById("volunteer-summary").textContent = pick(org.volunteerInfo.summary);
    document.getElementById("volunteer-roles").innerHTML = org.volunteerInfo.roles
      .map(
        (r) => `
        <div class="p-3 bg-light rounded border">
          <strong class="text-primary d-block">${esc(pick(r.title))}</strong>
          <span class="small text-secondary">${esc(pick(r.desc))}</span>
        </div>`
      )
      .join("");

    const volSelect = document.getElementById("vol-role");
    const prev = volSelect.value;
    volSelect.innerHTML = org.volunteerInfo.roles
      .map((r) => `<option value="${esc(r.id)}">${esc(pick(r.title))}</option>`)
      .join("");
    if (prev) volSelect.value = prev;
  }

  function renderApply() {
    const appSelect = document.getElementById("app-type");
    const prev = appSelect.value;
    appSelect.innerHTML = state.data.assistance
      .map((item) => `<option value="${esc(item.id)}">${esc(pick(item.title))}</option>`)
      .join("");
    const paramType = new URLSearchParams(window.location.search).get("type");
    if (prev) {
      appSelect.value = prev;
    } else if (paramType) {
      appSelect.value = paramType;
    }
  }

  function renderAgencies() {
    const uiAg = state.data.ui.sections.agencies;
    document.getElementById("agencies-grid").innerHTML = state.data.agencies
      .map(
        (a) => `
        <div class="col-md-6">
          <div class="card h-100">
            <div class="card-body d-flex flex-column justify-content-between">
              <div>
                <span class="badge bg-soft-green mb-2">${esc(a.shortName)}</span>
                <h2 class="h5 fw-bold text-primary">${esc(pick(a.name))}</h2>
                <p class="text-secondary">${esc(pick(a.description))}</p>
                <div class="p-3 bg-light rounded border small mb-3">
                  <div class="mb-1"><strong>${esc(pick(uiAg.eligibilityLabel))}</strong> ${esc(pick(a.eligibility))}</div>
                  <div><strong>${esc(pick(uiAg.hotlineLabel))}</strong> ${esc(a.hotline)}</div>
                </div>
              </div>
              <a class="btn btn-outline-primary" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">
                <i class="bi bi-box-arrow-up-right me-1"></i>${esc(pick(uiAg.visitSite))}
              </a>
            </div>
          </div>
        </div>`
      )
      .join("");
  }

  function renderReviews() {
    const localReviews = JSON.parse(localStorage.getItem(STORAGE_REVIEWS_KEY) || "[]");
    const allReviews = [...localReviews, ...state.data.reviews];
    document.getElementById("reviews-list").innerHTML = allReviews
      .map((r) => {
        const stars = "★".repeat(r.rating || 5) + "☆".repeat(5 - (r.rating || 5));
        return `
          <div class="card">
            <div class="card-body">
              <div class="d-flex justify-content-between align-items-start mb-2">
                <div>
                  <strong>${esc(r.name)}</strong>
                  <div class="small text-muted">${esc(pick(r.role))} · ${esc(r.date)}</div>
                </div>
                <span class="text-warning fw-bold">${stars}</span>
              </div>
              <p class="mb-0 text-secondary">"${esc(pick(r.comment))}"</p>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderPageContent() {
    switch (state.page) {
      case "home":
        renderHome();
        break;
      case "about":
        renderAbout();
        break;
      case "assistance":
        renderAssistance();
        break;
      case "programs":
        renderPrograms();
        break;
      case "crowdfunding":
        renderCrowdfunding();
        break;
      case "cases":
        renderCases();
        break;
      case "volunteer":
        renderVolunteer();
        break;
      case "apply":
        renderApply();
        break;
      case "agencies":
        renderAgencies();
        break;
      case "feedback":
        renderReviews();
        break;
    }
  }

  function renderAll() {
    renderSharedChrome();
    applyStaticTranslations();
    renderPageContent();
  }

  function buildRef(prefix) {
    const num = Math.floor(1000 + Math.random() * 9000);
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    return `MKC-${prefix}-${today}-${num}`;
  }

  function showFormSuccess(id, refCode, summaryText) {
    const formsUi = state.data.ui.forms;
    const contact = state.data.org.contact;
    const waUrl = `https://wa.me/${contact.whatsappNumber}?text=${encodeURIComponent(summaryText)}`;
    const mailUrl = `mailto:${contact.email}?subject=${encodeURIComponent(refCode)}&body=${encodeURIComponent(summaryText)}`;
    const box = document.getElementById(id);
    box.innerHTML = `
      <h3 class="h5 fw-bold">${esc(pick(formsUi.successTitle))}</h3>
      <p class="mb-2"><strong>${esc(pick(formsUi.refLabel))}</strong> ${esc(refCode)}</p>
      <div class="d-flex flex-wrap gap-2">
        <a class="btn btn-primary btn-sm" href="${waUrl}" target="_blank" rel="noopener noreferrer">${esc(
      pick(formsUi.sendWhatsapp)
    )}</a>
        <a class="btn btn-outline-primary btn-sm" href="${mailUrl}">${esc(pick(formsUi.sendEmail))}</a>
      </div>
    `;
    box.hidden = false;
  }

  function bindGlobalEvents() {
    document.addEventListener("change", (e) => {
      if (e.target.id === "lang-select") {
        state.lang = e.target.value;
        localStorage.setItem(STORAGE_LANG_KEY, state.lang);
        renderAll();
      }
    });

    document.addEventListener("click", async (e) => {
      const sizeBtn = e.target.closest(".size-btn");
      if (sizeBtn) {
        applyTextSize(sizeBtn.dataset.size);
        return;
      }

      const filterBtn = e.target.closest(".filter-btn");
      if (filterBtn && state.page === "programs") {
        state.programFilter = filterBtn.dataset.filter;
        document.querySelectorAll(".filter-btn").forEach((b) => {
          const active = b === filterBtn;
          b.classList.toggle("btn-primary", active);
          b.classList.toggle("btn-outline-primary", !active);
        });
        renderPrograms();
        return;
      }

      if (e.target.closest(".open-donate-btn")) {
        const modalEl = document.getElementById("donateModal");
        if (modalEl && window.bootstrap) {
          window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
        }
        return;
      }

      if (e.target.closest("#copy-acc-btn")) {
        const acc = state.data.org.donation.accountNumber;
        try {
          await navigator.clipboard.writeText(acc);
          const btn = document.getElementById("copy-acc-btn");
          btn.textContent = pick(state.data.ui.donateModal.copied);
          setTimeout(() => {
            btn.textContent = pick(state.data.ui.donateModal.copyBtn);
          }, 2000);
        } catch (_) {}
      }
    });
  }

  function bindPageForms() {
    const volForm = document.getElementById("volunteer-form");
    if (volForm) {
      volForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const errEl = document.getElementById("vol-error");
        const name = volForm.name.value.trim();
        const phone = volForm.phone.value.trim();
        const location = volForm.location.value.trim();
        if (!name || !phone || !location) {
          errEl.textContent = pick(state.data.ui.forms.validationError);
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        const ref = buildRef("VOL");
        const roleText = volForm.role.options[volForm.role.selectedIndex]?.text || volForm.role.value;
        const msg = `[${ref}] Sukarelawan\nNama: ${name}\nTel: ${phone}\nLokasi: ${location}\nBidang: ${roleText}`;
        showFormSuccess("vol-success", ref, msg);
        volForm.reset();
      });
    }

    const appForm = document.getElementById("assistance-form");
    if (appForm) {
      appForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const errEl = document.getElementById("app-error");
        const name = appForm.name.value.trim();
        const phone = appForm.phone.value.trim();
        const location = appForm.location.value.trim();
        const situation = appForm.situation.value.trim();
        if (!name || !phone || !location || !situation) {
          errEl.textContent = pick(state.data.ui.forms.validationError);
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        const ref = buildRef("AID");
        const aidText = appForm.assistanceType.options[appForm.assistanceType.selectedIndex]?.text || "";
        const msg = `[${ref}] Permohonan Bantuan\nJenis: ${aidText}\nNama: ${name}\nTel: ${phone}\nLokasi: ${location}\nSituasi: ${situation}`;
        showFormSuccess("app-success", ref, msg);
        appForm.reset();
      });
    }

    const fbForm = document.getElementById("feedback-form");
    if (fbForm) {
      const fbType = document.getElementById("fb-type");
      const fbRatingWrap = document.getElementById("fb-rating-wrap");
      fbType.addEventListener("change", () => {
        fbRatingWrap.hidden = fbType.value === "complaint";
      });
      fbForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const errEl = document.getElementById("fb-error");
        const name = fbForm.name.value.trim();
        const message = fbForm.message.value.trim();
        if (!name || !message) {
          errEl.textContent = pick(state.data.ui.forms.validationError);
          errEl.hidden = false;
          return;
        }
        errEl.hidden = true;
        const ref = buildRef("FB");
        if (fbType.value === "review") {
          const localReviews = JSON.parse(localStorage.getItem(STORAGE_REVIEWS_KEY) || "[]");
          localReviews.unshift({
            id: ref,
            name,
            role: { ms: "Komuniti", en: "Community", ta: "சமூகம்", zh: "社区成员" },
            rating: Number(fbForm.rating.value || 5),
            date: new Date().toISOString().slice(0, 10),
            comment: message
          });
          localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(localReviews));
          renderReviews();
        }
        const msg = `[${ref}] ${fbType.value.toUpperCase()}\nNama: ${name}\nTel: ${fbForm.phone.value.trim() || "-"}\nMesej: ${message}`;
        showFormSuccess("fb-success", ref, msg);
        fbForm.reset();
        fbRatingWrap.hidden = false;
      });
    }
  }

  async function init() {
    try {
      await loadAllData();
      renderAll();
      bindGlobalEvents();
      bindPageForms();
    } catch (err) {
      console.error(err);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
