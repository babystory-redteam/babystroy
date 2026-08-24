/* =========================================================
   MyHub CV — script.js
   Vanilla JS renderer. Fetches data.json once, caches it,
   and re-renders from the cache on every language switch.
   ========================================================= */

(function () {
  "use strict";

  var LANG_KEY = "myhub-lang";
  var THEME_KEY = "myhub-theme";

  var state = {
    data: null,
    lang: localStorage.getItem(LANG_KEY) || "ko"
  };

  var SOCIAL_ICONS = {
    github:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2C6.48 2 2 6.58 2 12.2C2 16.66 4.87 20.44 8.84 21.79C9.34 21.88 9.5 21.56 9.5 21.29C9.5 21.05 9.49 20.24 9.49 19.37C6.73 19.93 6.14 18.09 6.14 18.09C5.68 16.94 5.03 16.62 5.03 16.62C4.13 16.01 5.1 16.02 5.1 16.02C6.1 16.09 6.63 17.06 6.63 17.06C7.5 18.56 8.92 18.13 9.49 17.87C9.58 17.22 9.84 16.79 10.13 16.54C7.93 16.29 5.62 15.44 5.62 11.62C5.62 10.53 6 9.64 6.65 8.94C6.55 8.69 6.21 7.66 6.75 6.29C6.75 6.29 7.59 6.02 9.48 7.29C10.29 7.07 11.15 6.96 12 6.96C12.85 6.96 13.71 7.07 14.52 7.29C16.41 6.02 17.25 6.29 17.25 6.29C17.79 7.66 17.45 8.69 17.35 8.94C18 9.64 18.38 10.53 18.38 11.62C18.38 15.45 16.06 16.29 13.85 16.53C14.21 16.84 14.53 17.45 14.53 18.38C14.53 19.72 14.51 20.96 14.51 21.29C14.51 21.56 14.68 21.89 15.17 21.79C19.14 20.44 22 16.66 22 12.2C22 6.58 17.52 2 12 2Z" fill="currentColor"/></svg>',
    linkedin:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" stroke-width="1.6"/><path d="M7.5 10V17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="7.5" cy="7" r="0.9" fill="currentColor"/><path d="M11.5 17V13.2C11.5 11.98 12.35 11 13.5 11C14.65 11 15.5 11.98 15.5 13.2V17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 10V17" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    email:
      '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" stroke-width="1.6"/><path d="M4 7L11.1 12.4C11.64 12.8 12.36 12.8 12.9 12.4L20 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ---------- helpers ---------- */

  function t(field) {
    if (field == null) return "";
    if (typeof field === "string" || typeof field === "number") return field;
    return field[state.lang] != null ? field[state.lang] : (field.ko != null ? field.ko : field.en);
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function isEmpty(value) {
    if (value == null) return true;
    if (Array.isArray(value)) return value.length === 0;
    if (typeof value === "object") return Object.keys(value).length === 0;
    if (typeof value === "string") return value.trim() === "";
    return false;
  }

  function formatPeriod(period) {
    if (!period) return "";
    var end = period.end
      ? period.end
      : (state.lang === "en" ? "Present" : "현재");
    return period.start + " – " + end;
  }

  function showToast(msg) {
    var toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.hidden = false;
    requestAnimationFrame(function () { toast.classList.add("show"); });
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.hidden = true; }, 250);
    }, 1800);
  }

  /* ---------- section renderers ---------- */

  function renderProfile(profile) {
    var panel = document.getElementById("profilePanel");
    panel.innerHTML = "";
    if (!profile) return;

    if (profile.photo) {
      var photoWrap = el("div", "profile-photo-wrap");
      var img = el("img");
      img.src = profile.photo;
      img.alt = t(profile.name);
      photoWrap.appendChild(img);
      panel.appendChild(photoWrap);
    }

    var nameBlock = el("div", "profile-name-block");
    var nameLine = document.createElement("div");
    var nameKo = el("span", "profile-name-ko", profile.name ? profile.name.ko : "");
    nameLine.appendChild(nameKo);
    if (profile.namePostfix && profile.namePostfix.ko) {
      nameLine.appendChild(el("span", "profile-name-postfix", t(profile.namePostfix)));
    }
    nameBlock.appendChild(nameLine);
    if (profile.name && profile.name.en) {
      nameBlock.appendChild(el("div", "profile-name-en", profile.name.en));
    }
    panel.appendChild(nameBlock);

    if (!isEmpty(profile.badges)) {
      var badgeWrap = el("div", "profile-badges");
      profile.badges.forEach(function (b) {
        badgeWrap.appendChild(el("span", "badge", t(b)));
      });
      panel.appendChild(badgeWrap);
    }

    panel.appendChild(el("div", "profile-divider"));

    if (profile.details && !isEmpty(profile.details)) {
      var detailsBlock = el("div", "profile-block");
      Object.keys(profile.details).forEach(function (key) {
        var item = profile.details[key];
        if (!item || isEmpty(item.value)) return;
        var row = el("div", "profile-row");
        row.appendChild(el("span", "profile-row-label", t(item.label)));
        row.appendChild(el("span", "profile-row-value", t(item.value)));
        detailsBlock.appendChild(row);
      });
      if (detailsBlock.children.length) panel.appendChild(detailsBlock);
    }

    if (profile.contact && !isEmpty(profile.contact)) {
      var contactBlock = el("div", "profile-block");
      Object.keys(profile.contact).forEach(function (key) {
        var item = profile.contact[key];
        if (!item || isEmpty(item.value)) return;
        var row = el("div", "profile-row");
        row.appendChild(el("span", "profile-row-label", t(item.label)));
        var valueEl = el("span", "profile-row-value");
        if (key === "email") {
          var a = el("a", null, item.value);
          a.href = "mailto:" + item.value;
          valueEl.appendChild(a);
        } else {
          valueEl.textContent = item.value;
        }
        row.appendChild(valueEl);
        contactBlock.appendChild(row);
      });
      if (contactBlock.children.length) panel.appendChild(contactBlock);
    }

    if (profile.affiliation && !isEmpty(profile.affiliation.value)) {
      panel.appendChild(el("div", "profile-affiliation", t(profile.affiliation.value)));
    }

    if (!isEmpty(profile.social)) {
      var socialWrap = el("div", "profile-social");
      profile.social.forEach(function (s) {
        var a = el("a", "social-btn");
        a.href = s.url;
        a.target = s.type === "email" ? "_self" : "_blank";
        a.rel = "noopener noreferrer";
        a.setAttribute("aria-label", s.label || s.type);
        a.title = s.label || s.type;
        a.innerHTML = SOCIAL_ICONS[s.type] || "";
        socialWrap.appendChild(a);
      });
      panel.appendChild(socialWrap);
    }
  }

  function makeSectionCard(id, titleText) {
    var card = el("section", "section-card");
    card.id = id;
    card.appendChild(el("h2", "section-title", titleText));
    return card;
  }

  function renderIntro(container, data) {
    var text = data.introduction ? t(data.introduction) : "";
    if (isEmpty(text)) return null;
    var card = makeSectionCard("about", navLabel(data, "about"));
    card.appendChild(el("p", "intro-text", text));
    container.appendChild(card);
    return card;
  }

  function renderEducation(container, data) {
    if (isEmpty(data.education)) return null;
    var card = makeSectionCard("education", navLabel(data, "education"));
    var list = el("div", "entry-list");
    data.education.forEach(function (edu) {
      var entry = el("div", "entry");
      entry.appendChild(el("div", "entry-period", edu.year));
      var body = el("div", "entry-body");
      var titleRow = el("div", "entry-title-row");
      titleRow.appendChild(el("span", "entry-title", t(edu.school)));
      titleRow.appendChild(el("span", "entry-tag accent", t(edu.degree)));
      body.appendChild(titleRow);
      body.appendChild(el("p", "entry-sub", t(edu.major)));
      if (!isEmpty(edu.gpa)) {
        body.appendChild(el("p", "entry-meta", (state.lang === "en" ? "GPA " : "학점 ") + edu.gpa));
      }
      entry.appendChild(body);
      list.appendChild(entry);
    });
    card.appendChild(list);
    container.appendChild(card);
    return card;
  }

  function renderCareer(container, data) {
    if (isEmpty(data.career)) return null;
    var card = makeSectionCard("career", navLabel(data, "career"));
    var list = el("div", "entry-list");
    data.career.forEach(function (job) {
      var entry = el("div", "entry");
      entry.appendChild(el("div", "entry-period", formatPeriod(job.period)));
      var body = el("div", "entry-body");
      body.appendChild(el("div", "entry-title", t(job.org)));
      body.appendChild(el("p", "entry-sub", t(job.description)));
      entry.appendChild(body);
      list.appendChild(entry);
    });
    card.appendChild(list);
    container.appendChild(card);
    return card;
  }

  function renderProjects(container, data) {
    if (isEmpty(data.projects)) return null;
    var card = makeSectionCard("projects", navLabel(data, "projects"));
    var list = el("div", "entry-list");
    data.projects.forEach(function (proj) {
      var entry = el("div", "project-entry");
      var metaCol = el("div", "project-meta-col");
      metaCol.appendChild(el("span", "entry-tag accent", t(proj.category)));
      metaCol.appendChild(el("span", "entry-period", formatPeriod(proj.period)));
      entry.appendChild(metaCol);

      var body = el("div", "entry-body");
      body.appendChild(el("div", "entry-title", t(proj.name)));
      body.appendChild(el("p", "entry-sub", t(proj.performedFor)));
      body.appendChild(el("p", "entry-meta", (state.lang === "en" ? "Role: " : "역할: ") + t(proj.role)));
      entry.appendChild(body);

      list.appendChild(entry);
    });
    card.appendChild(list);
    container.appendChild(card);
    return card;
  }

  function renderPublications(container, data) {
    if (isEmpty(data.publications)) return null;
    var card = makeSectionCard("publications", navLabel(data, "publications"));
    var list = el("div", "entry-list");
    data.publications.forEach(function (pub) {
      var entry = el("div", "entry");
      entry.appendChild(el("div", "entry-period", pub.date));
      var body = el("div", "entry-body");
      var titleRow = el("div", "entry-title-row");
      titleRow.appendChild(el("span", "entry-title", t(pub.title)));
      titleRow.appendChild(el("span", "entry-tag", t(pub.type)));
      body.appendChild(titleRow);
      body.appendChild(el("p", "entry-sub", t(pub.venue)));
      entry.appendChild(body);
      list.appendChild(entry);
    });
    card.appendChild(list);
    container.appendChild(card);
    return card;
  }

  function renderAwards(container, data) {
    if (isEmpty(data.awards)) return null;
    var card = makeSectionCard("awards", navLabel(data, "awards"));
    var list = el("div", "entry-list");
    data.awards.forEach(function (award) {
      var entry = el("div", "entry");
      entry.appendChild(el("div", "entry-period", award.date));
      var body = el("div", "entry-body");
      body.appendChild(el("div", "entry-title", t(award.title)));
      body.appendChild(el("p", "entry-sub", t(award.org)));
      entry.appendChild(body);
      list.appendChild(entry);
    });
    card.appendChild(list);
    container.appendChild(card);
    return card;
  }

  function renderSkills(container, data) {
    var skills = data.skills || {};
    if (isEmpty(skills.technical) && isEmpty(skills.languages)) return null;
    var card = makeSectionCard("skills", navLabel(data, "skills"));

    if (!isEmpty(skills.technical)) {
      var techGroup = el("div", "skills-group");
      techGroup.appendChild(el("div", "skills-group-title", state.lang === "en" ? "Technical" : "기술"));
      var techChips = el("div", "skill-chips");
      skills.technical.forEach(function (s) {
        var chip = el("span", "skill-chip");
        chip.appendChild(document.createTextNode(t(s.name)));
        if (!isEmpty(s.level)) chip.appendChild(el("span", "skill-chip-level", t(s.level)));
        techChips.appendChild(chip);
      });
      techGroup.appendChild(techChips);
      card.appendChild(techGroup);
    }

    if (!isEmpty(skills.languages)) {
      var langGroup = el("div", "skills-group");
      langGroup.appendChild(el("div", "skills-group-title", state.lang === "en" ? "Languages" : "언어"));
      var langChips = el("div", "skill-chips");
      skills.languages.forEach(function (s) {
        var chip = el("span", "skill-chip");
        chip.appendChild(document.createTextNode(t(s.name)));
        if (!isEmpty(s.level)) chip.appendChild(el("span", "skill-chip-level", t(s.level)));
        langChips.appendChild(chip);
      });
      langGroup.appendChild(langChips);
      card.appendChild(langGroup);
    }

    container.appendChild(card);
    return card;
  }

  var SECTION_RENDERERS = [
    { id: "about", fn: renderIntro },
    { id: "education", fn: renderEducation },
    { id: "career", fn: renderCareer },
    { id: "projects", fn: renderProjects },
    { id: "publications", fn: renderPublications },
    { id: "awards", fn: renderAwards },
    { id: "skills", fn: renderSkills }
  ];

  function navLabel(data, id) {
    var item = (data.nav || []).find(function (n) { return n.id === id; });
    return item ? t(item.label) : id;
  }

  /* ---------- nav ---------- */

  function buildNavLinks(data, presentIds) {
    var navList = document.getElementById("navList");
    var mobileNavList = document.getElementById("mobileNavList");
    navList.innerHTML = "";
    mobileNavList.innerHTML = "";

    (data.nav || []).forEach(function (item) {
      if (presentIds.indexOf(item.id) === -1) return;

      var li1 = document.createElement("li");
      var a1 = el("a", null, t(item.label));
      a1.href = "#" + item.id;
      a1.dataset.navId = item.id;
      li1.appendChild(a1);
      navList.appendChild(li1);

      var li2 = document.createElement("li");
      var a2 = el("a", null, t(item.label));
      a2.href = "#" + item.id;
      a2.dataset.navId = item.id;
      li2.appendChild(a2);
      mobileNavList.appendChild(li2);
    });

    mobileNavList.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMobileNav);
    });
  }

  function setActiveNav(id) {
    document.querySelectorAll(".site-nav a, .mobile-nav a").forEach(function (a) {
      a.classList.toggle("active", a.dataset.navId === id);
    });
  }

  var sectionObserver = null;

  function observeSections(presentIds) {
    if (sectionObserver) sectionObserver.disconnect();
    if (!presentIds.length) return;

    sectionObserver = new IntersectionObserver(
      function (entries) {
        var visible = entries
          .filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
        if (visible.length) setActiveNav(visible[0].target.id);
      },
      { rootMargin: "-88px 0px -70% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    presentIds.forEach(function (id) {
      var node = document.getElementById(id);
      if (node) sectionObserver.observe(node);
    });

    setActiveNav(presentIds[0]);
  }

  /* ---------- full render ---------- */

  function render() {
    var data = state.data;
    if (!data) return;

    document.documentElement.lang = state.lang;

    var titleName = data.profile && data.profile.name ? data.profile.name.ko : "";
    var titleSuffix = data.site && data.site.titleSuffix ? data.site.titleSuffix : "CV";
    document.title = (titleName ? titleName + " " : "") + titleSuffix;

    var brandName = document.getElementById("brandName");
    brandName.textContent = data.profile && data.profile.name ? data.profile.name.ko : titleSuffix;

    renderProfile(data.profile);

    var container = document.getElementById("contentPanel");
    container.innerHTML = "";
    var presentIds = [];
    SECTION_RENDERERS.forEach(function (r) {
      var card = r.fn(container, data);
      if (card) presentIds.push(r.id);
    });

    buildNavLinks(data, presentIds);
    observeSections(presentIds);

    var langLabel = document.getElementById("langLabel");
    langLabel.textContent = state.lang === "ko" ? "EN" : "KO";
  }

  /* ---------- controls ---------- */

  function applyTheme(theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.getElementById("iconSun").hidden = theme === "dark";
    document.getElementById("iconMoon").hidden = theme !== "dark";
  }

  function toggleTheme() {
    var current = document.documentElement.classList.contains("dark") ? "dark" : "light";
    var next = current === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
  }

  function toggleLang() {
    state.lang = state.lang === "ko" ? "en" : "ko";
    localStorage.setItem(LANG_KEY, state.lang);
    render();
  }

  function openMobileNav() {
    document.getElementById("mobileNav").classList.add("open");
    document.getElementById("hamburgerBtn").setAttribute("aria-expanded", "true");
  }

  function closeMobileNav() {
    document.getElementById("mobileNav").classList.remove("open");
    document.getElementById("hamburgerBtn").setAttribute("aria-expanded", "false");
  }

  function toggleMobileNav() {
    var open = document.getElementById("mobileNav").classList.contains("open");
    if (open) closeMobileNav(); else openMobileNav();
  }

  function bindEvents() {
    document.getElementById("themeBtn").addEventListener("click", toggleTheme);
    document.getElementById("langBtn").addEventListener("click", toggleLang);
    document.getElementById("printBtn").addEventListener("click", function () { window.print(); });
    document.getElementById("hamburgerBtn").addEventListener("click", toggleMobileNav);

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768) closeMobileNav();
    });

    document.addEventListener("click", function (e) {
      var nav = document.getElementById("mobileNav");
      var btn = document.getElementById("hamburgerBtn");
      if (!nav.classList.contains("open")) return;
      if (nav.contains(e.target) || btn.contains(e.target)) return;
      closeMobileNav();
    });
  }

  /* ---------- init ---------- */

  function init() {
    var savedTheme = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(savedTheme);
    bindEvents();

    fetch("data.json", { cache: "no-cache" })
      .then(function (res) {
        if (!res.ok) throw new Error("Failed to load data.json (" + res.status + ")");
        return res.json();
      })
      .then(function (json) {
        state.data = json;
        render();
      })
      .catch(function (err) {
        console.error(err);
        showToast(state.lang === "ko" ? "데이터를 불러오지 못했습니다." : "Failed to load CV data.");
      });
  }

  document.addEventListener("DOMContentLoaded", init);
})();
