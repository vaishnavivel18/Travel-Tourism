/* ==========================================================
   Telangana Tourism - Shared Interactive JavaScript
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initAOS();
  initThemeToggle();
  initActiveNav();
  initMobileMenu();
  initWishlistBadge();
  initScrollUI();
  initCounters();
  initHeroSlider();
  initTripPlanner();
  initDestinationsFilterAndFavorites();
  initSurpriseDestination();
  initDetailModal();
  initCultureTabs();
  initFaqAccordion();
  initContactForm();
  initCopyButtons();
  initNewsletter();
});

/* ---------- 1. AOS Animations ---------- */
function initAOS() {
  if (typeof AOS !== "undefined") {
    AOS.init({ duration: 900, once: true, offset: 60 });
  }
}

/* ---------- 2. Dark Mode Toggle & Persistence ---------- */
function initThemeToggle() {
  const toggleBtn = document.getElementById("darkToggle");
  const root = document.documentElement;

  const applyTheme = (isDark) => {
    root.classList.toggle("dark", isDark);
    if (toggleBtn) {
      toggleBtn.textContent = isDark ? "☀️" : "🌙";
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  };

  applyTheme(localStorage.getItem("theme") === "dark");

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nextDark = !root.classList.contains("dark");
      localStorage.setItem("theme", nextDark ? "dark" : "light");
      applyTheme(nextDark);
      showToast(nextDark ? "Dark mode enabled" : "Light mode enabled");
    });
  }
}

/* ---------- 3. Highlight Active Nav Link ---------- */
function initActiveNav() {
  const currentFile =
    window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.getAttribute("href") === currentFile) {
      link.classList.add("active");
    }
  });
}

/* ---------- 4. Mobile Hamburger Drawer ---------- */
function initMobileMenu() {
  const btn = document.getElementById("mobileMenuBtn");
  const menu = document.getElementById("mobileNav");
  if (!btn || !menu) return;

  btn.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
    btn.textContent = isOpen ? "✕" : "☰";
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
      btn.textContent = "☰";
    });
  });
}

/* ---------- 5. Saved Wishlist Helpers & Header Badge ---------- */
function getSavedPlaces() {
  try {
    return JSON.parse(localStorage.getItem("savedDestinations") || "[]");
  } catch {
    return [];
  }
}

function setSavedPlaces(list) {
  localStorage.setItem("savedDestinations", JSON.stringify(list));
  updateWishlistBadges();
}

function updateWishlistBadges() {
  const count = getSavedPlaces().length;
  document.querySelectorAll("[data-wishlist-count]").forEach((el) => {
    el.textContent = String(count);
  });
}

function initWishlistBadge() {
  updateWishlistBadges();
}

/* ---------- 6. Scroll Progress, Sticky Header & Back-to-Top ---------- */
function initScrollUI() {
  let progressBar = document.getElementById("scrollProgress");
  if (!progressBar) {
    progressBar = document.createElement("div");
    progressBar.id = "scrollProgress";
    document.body.prepend(progressBar);
  }

  let backToTop = document.getElementById("backToTop");
  if (!backToTop) {
    backToTop = document.createElement("button");
    backToTop.id = "backToTop";
    backToTop.type = "button";
    backToTop.title = "Back to top";
    backToTop.setAttribute("aria-label", "Back to top");
    backToTop.textContent = "↑";
    document.body.appendChild(backToTop);
  }

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  const header = document.querySelector("header.site-header");

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    const pct =
      docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    progressBar.style.width = `${pct}%`;

    if (header) header.classList.toggle("scrolled", scrollTop > 24);
    backToTop.classList.toggle("visible", scrollTop > 300);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- 7. Animated Counters (Home Page) ---------- */
function initCounters() {
  const counters = document.querySelectorAll("[data-count-to]");
  if (!counters.length) return;

  const animateCount = (el) => {
    const target = Number(el.dataset.countTo);
    const suffix = el.dataset.suffix || "";
    const duration = 1200;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => observer.observe(c));
  } else {
    counters.forEach(animateCount);
  }
}

/* ---------- 8. Home Hero Slideshow with Controls ---------- */
function initHeroSlider() {
  const hero = document.getElementById("heroShowcase");
  const captionEl = document.getElementById("heroSpotName");
  const dotsContainer = document.getElementById("heroDots");
  const prevBtn = document.getElementById("heroPrev");
  const nextBtn = document.getElementById("heroNext");
  if (!hero) return;

  const slides = [
    { image: "bg.jpg", label: "Thousand Pillar & Kakatiya Heritage" },
    { image: "charminar.jpg", label: "Charminar, Hyderabad" },
    { image: "golkonda.jpg", label: "Golconda Fort" },
    { image: "sagar.jpg", label: "Nagarjuna Sagar" },
  ];

  let index = 0;

  const renderSlide = (i) => {
    index = (i + slides.length) % slides.length;
    hero.style.backgroundImage = `url('${slides[index].image}')`;
    if (captionEl) captionEl.textContent = slides[index].label;
    if (dotsContainer) {
      dotsContainer.querySelectorAll("button").forEach((dot, idx) => {
        dot.className =
          idx === index
            ? "w-6 h-2 rounded-full bg-white transition-all"
            : "w-2 h-2 rounded-full bg-white/50 hover:bg-white/80 transition-all";
      });
    }
  };

  if (dotsContainer) {
    dotsContainer.innerHTML = "";
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.setAttribute("aria-label", `Show slide ${idx + 1}`);
      dot.addEventListener("click", () => renderSlide(idx));
      dotsContainer.appendChild(dot);
    });
  }

  if (prevBtn) prevBtn.addEventListener("click", () => renderSlide(index - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => renderSlide(index + 1));

  renderSlide(0);
  setInterval(() => renderSlide(index + 1), 5000);
}

/* ---------- 9. Interactive Trip Planner & Budget Estimator ---------- */
function initTripPlanner() {
  const planner = document.getElementById("tripPlanner");
  if (!planner) return;

  const daysRange = document.getElementById("plannerDays");
  const travelersRange = document.getElementById("plannerTravelers");
  const daysVal = document.getElementById("plannerDaysVal");
  const travelersVal = document.getElementById("plannerTravelersVal");
  const styleBtns = planner.querySelectorAll("[data-trip-style]");
  const chipsContainer = document.getElementById("plannerChips");
  const loadSavedBtn = document.getElementById("loadSavedToPlanner");
  const costEl = document.getElementById("plannerCost");
  const itineraryEl = document.getElementById("plannerItinerary");
  const bookLink = document.getElementById("plannerBookLink");

  const spots = [
    { id: "charminar", name: "Charminar" },
    { id: "golconda", name: "Golconda Fort" },
    { id: "ramoji", name: "Ramoji Film City" },
    { id: "warangal", name: "Warangal Fort" },
    { id: "yadagirigutta", name: "Yadagirigutta" },
    { id: "sagar", name: "Nagarjuna Sagar" },
    { id: "falaknuma", name: "Falaknuma Palace" },
  ];

  const dailyRates = { budget: 2200, standard: 4500, luxury: 9500 };
  let selectedStyle = "standard";
  let selectedSpots = ["charminar", "golconda"];

  const renderChips = () => {
    if (!chipsContainer) return;
    chipsContainer.innerHTML = "";
    spots.forEach((spot) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isSelected = selectedSpots.includes(spot.id);
      btn.className = `itinerary-chip ${isSelected ? "selected" : ""}`;
      btn.textContent = `${isSelected ? "✓ " : "+ "}${spot.name}`;
      btn.addEventListener("click", () => {
        if (selectedSpots.includes(spot.id)) {
          selectedSpots = selectedSpots.filter((s) => s !== spot.id);
        } else {
          selectedSpots.push(spot.id);
        }
        renderChips();
        updateSummary();
      });
      chipsContainer.appendChild(btn);
    });
  };

  const updateSummary = () => {
    const days = Number(daysRange.value);
    const travelers = Number(travelersRange.value);
    daysVal.textContent = `${days} ${days === 1 ? "Day" : "Days"}`;
    travelersVal.textContent = `${travelers} ${travelers === 1 ? "Guest" : "Guests"}`;

    const spotFee = selectedSpots.length * 400 * travelers;
    const total = days * travelers * dailyRates[selectedStyle] + spotFee;
    costEl.textContent = `₹${total.toLocaleString("en-IN")}`;

    const chosenNames = spots
      .filter((s) => selectedSpots.includes(s.id))
      .map((s) => s.name);

    if (itineraryEl) {
      if (!chosenNames.length) {
        itineraryEl.innerHTML =
          '<li class="text-gray-500 dark:text-gray-400">Select one or more spots above to preview a day-by-day plan.</li>';
      } else {
        const items = [];
        for (let d = 1; d <= days; d++) {
          const stop = chosenNames[(d - 1) % chosenNames.length];
          const extra =
            d === 1
              ? "Arrival, local Irani chai & evening heritage walk"
              : d === days
              ? "Local handicraft shopping & departure"
              : "Guided sightseeing & regional cuisine";
          items.push(
            `<li><span class="font-semibold text-purple-700 dark:text-purple-400">Day ${d}:</span> ${stop} — ${extra}</li>`
          );
        }
        itineraryEl.innerHTML = items.join("");
      }
    }

    if (bookLink) {
      const summary = `${days}D/${travelers}P (${selectedStyle}) - ${
        chosenNames.join(", ") || "Telangana Tour"
      }`;
      bookLink.href = `contact.html?place=${encodeURIComponent(summary)}`;
    }
  };

  styleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      styleBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      selectedStyle = btn.dataset.tripStyle;
      updateSummary();
    });
  });

  if (loadSavedBtn) {
    loadSavedBtn.addEventListener("click", () => {
      const saved = getSavedPlaces().filter((id) =>
        spots.some((s) => s.id === id)
      );
      if (!saved.length) {
        showToast("No saved destinations yet — save some on the Destinations page!");
        return;
      }
      selectedSpots = saved;
      renderChips();
      updateSummary();
      showToast(`Loaded ${saved.length} saved destination(s)`);
    });
  }

  daysRange.addEventListener("input", updateSummary);
  travelersRange.addEventListener("input", updateSummary);

  renderChips();
  updateSummary();
}

/* ---------- 10. Destinations Search, Filter, Sort & Favorites ---------- */
function initDestinationsFilterAndFavorites() {
  const grid = document.getElementById("destinationsGrid");
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll(".card"));
  cards.forEach((card, idx) => {
    card.dataset.order = String(idx);
  });

  const searchInput = document.getElementById("destSearch");
  const sortSelect = document.getElementById("destSort");
  const filterBtns = document.querySelectorAll("[data-filter]");
  const countEl = document.getElementById("destCount");
  const emptyEl = document.getElementById("noResults");
  const resetBtn = document.getElementById("resetDestFilters");

  const params = new URLSearchParams(window.location.search);
  let activeFilter = params.get("filter") === "saved" ? "saved" : "all";
  let saved = getSavedPlaces();

  const syncFilterButtons = () => {
    filterBtns.forEach((b) => {
      b.classList.toggle("active", b.dataset.filter === activeFilter);
    });
  };

  const syncFavButtons = () => {
    cards.forEach((card) => {
      const id = card.dataset.id;
      const btn = card.querySelector(".card-fav-btn");
      if (!btn || !id) return;
      const isSaved = saved.includes(id);
      btn.classList.toggle("saved", isSaved);
      btn.textContent = isSaved ? "♥" : "♡";
      btn.setAttribute(
        "aria-label",
        isSaved ? "Remove from saved places" : "Save place"
      );
    });
  };

  const applySort = () => {
    const mode = sortSelect ? sortSelect.value : "featured";
    const sorted = [...cards].sort((a, b) => {
      if (mode === "az") {
        const ta = a.querySelector("h3")?.textContent || "";
        const tb = b.querySelector("h3")?.textContent || "";
        return ta.localeCompare(tb);
      }
      if (mode === "rating") {
        return Number(b.dataset.rating || 0) - Number(a.dataset.rating || 0);
      }
      return Number(a.dataset.order) - Number(b.dataset.order);
    });
    sorted.forEach((c) => grid.appendChild(c));
  };

  const applyFilters = () => {
    applySort();
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    cards.forEach((card) => {
      const category = (card.dataset.category || "").toLowerCase();
      const title = (card.querySelector("h3")?.textContent || "").toLowerCase();
      const desc = (card.querySelector("p")?.textContent || "").toLowerCase();
      const id = card.dataset.id;

      const matchesCategory =
        activeFilter === "all" ||
        (activeFilter === "saved"
          ? saved.includes(id)
          : category === activeFilter);
      const matchesQuery =
        !query ||
        title.includes(query) ||
        desc.includes(query) ||
        category.includes(query);

      const show = matchesCategory && matchesQuery;
      card.style.display = show ? "flex" : "none";
      if (show) visibleCount += 1;
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleCount} of ${cards.length} destinations`;
    }
    if (emptyEl) {
      emptyEl.classList.toggle("hidden", visibleCount > 0);
    }
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter;
      syncFilterButtons();
      applyFilters();
    });
  });

  if (searchInput) searchInput.addEventListener("input", applyFilters);
  if (sortSelect) sortSelect.addEventListener("change", applyFilters);

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      activeFilter = "all";
      if (searchInput) searchInput.value = "";
      if (sortSelect) sortSelect.value = "featured";
      syncFilterButtons();
      applyFilters();
    });
  }

  cards.forEach((card) => {
    const favBtn = card.querySelector(".card-fav-btn");
    if (!favBtn) return;

    favBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = card.dataset.id;
      const name = card.querySelector("h3")?.textContent || "Destination";
      if (saved.includes(id)) {
        saved = saved.filter((item) => item !== id);
        showToast(`Removed ${name} from saved`);
      } else {
        saved.push(id);
        showToast(`Saved ${name} to your wishlist`);
      }
      setSavedPlaces(saved);
      syncFavButtons();
      if (activeFilter === "saved") applyFilters();
    });
  });

  syncFilterButtons();
  syncFavButtons();
  applyFilters();
}

/* ---------- 11. "Surprise Me" Random Destination Picker ---------- */
function initSurpriseDestination() {
  const btn = document.getElementById("surpriseBtn");
  const grid = document.getElementById("destinationsGrid");
  if (!btn || !grid) return;

  btn.addEventListener("click", () => {
    const visible = Array.from(grid.querySelectorAll(".card")).filter(
      (c) => c.style.display !== "none"
    );
    const pool = visible.length
      ? visible
      : Array.from(grid.querySelectorAll(".card"));
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    pick.click();
    showToast(`Picked ${pick.querySelector("h3")?.textContent || "a spot"} for you!`);
  });
}

/* ---------- 12. Destination / Culture Detail Modal ---------- */
function initDetailModal() {
  const modal = document.getElementById("detailModal");
  if (!modal) return;

  const modalImg = document.getElementById("modalImg");
  const modalBadge = document.getElementById("modalBadge");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalMeta = document.getElementById("modalMeta");
  const modalCta = document.getElementById("modalCta");
  const closeBtn = document.getElementById("modalClose");

  const openModal = (card) => {
    const img = card.querySelector("img");
    const title = card.querySelector("h3")?.textContent || "";
    const desc =
      card.dataset.details || card.querySelector("p")?.textContent || "";
    const tag = card.querySelector(".card-tag")?.textContent || "Telangana";
    const meta = card.dataset.meta || "Best time: October – March";

    if (modalImg && img) {
      modalImg.src = img.getAttribute("src");
      modalImg.alt = title;
    }
    if (modalBadge) modalBadge.textContent = tag;
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = desc;
    if (modalMeta) modalMeta.textContent = meta;
    if (modalCta) {
      modalCta.href = `contact.html?place=${encodeURIComponent(title)}`;
    }

    modal.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    modal.classList.remove("open");
    document.body.style.overflow = "";
  };

  document.querySelectorAll("[data-modal-card]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest(".card-fav-btn")) return;
      openModal(card);
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });
}

/* ---------- 13. Culture Page Interactive Tabs ---------- */
function initCultureTabs() {
  const tabButtons = document.querySelectorAll("[data-culture-tab]");
  const panels = document.querySelectorAll("[data-culture-panel]");
  if (!tabButtons.length || !panels.length) return;

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.cultureTab;
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      panels.forEach((panel) => {
        panel.classList.toggle("hidden", panel.dataset.culturePanel !== target);
      });
    });
  });
}

/* ---------- 14. FAQ Accordion ---------- */
function initFaqAccordion() {
  const items = document.querySelectorAll(".faq-item");
  if (!items.length) return;

  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", () => {
      const wasOpen = item.classList.contains("open");
      items.forEach((other) => {
        other.classList.remove("open");
        other
          .querySelector(".faq-trigger")
          ?.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}

/* ---------- 15. Contact Form Validation & Submission ---------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const interestInput = document.getElementById("contactInterest");
  const msgInput = document.getElementById("contactMessage");
  const charCount = document.getElementById("messageCharCount");
  const successBox = document.getElementById("contactSuccess");

  const params = new URLSearchParams(window.location.search);
  const place = params.get("place");
  if (place && interestInput) {
    interestInput.value = `Trip inquiry: ${place}`;
  }

  if (msgInput && charCount) {
    const updateCount = () => {
      charCount.textContent = `${msgInput.value.length} / 500`;
    };
    msgInput.addEventListener("input", updateCount);
    updateCount();
  }

  const setFieldError = (input, errorId, message) => {
    const errEl = document.getElementById(errorId);
    if (message) {
      input.classList.add("invalid");
      if (errEl) {
        errEl.textContent = message;
        errEl.classList.remove("hidden");
      }
      return false;
    }
    input.classList.remove("invalid");
    if (errEl) errEl.classList.add("hidden");
    return true;
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const msgVal = msgInput.value.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

    const v1 = setFieldError(
      nameInput,
      "errName",
      nameVal.length < 2 ? "Please enter at least 2 characters." : ""
    );
    const v2 = setFieldError(
      emailInput,
      "errEmail",
      !emailValid ? "Please enter a valid email address." : ""
    );
    const v3 = setFieldError(
      msgInput,
      "errMessage",
      msgVal.length < 10 ? "Please enter a message of at least 10 characters." : ""
    );

    if (!v1 || !v2 || !v3) {
      showToast("Please fix the highlighted fields.");
      return;
    }

    if (successBox) {
      successBox.classList.remove("hidden");
      successBox.querySelector("#successName").textContent = nameVal;
    }
    showToast("Thank you! Your inquiry has been recorded.");
    form.reset();
    if (charCount) charCount.textContent = "0 / 500";
  });
}

/* ---------- 16. Quick Copy Buttons (Contact Info) ---------- */
function initCopyButtons() {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied: ${value}`);
      } catch {
        showToast(value);
      }
    });
  });
}

/* ---------- 17. Newsletter Mini-Form ---------- */
function initNewsletter() {
  const form = document.getElementById("newsletterForm");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = form.querySelector("input[type='email']");
    const email = (input?.value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast("Please enter a valid email address.");
      return;
    }
    localStorage.setItem("newsletterEmail", email);
    showToast("Subscribed to Telangana travel updates!");
    form.reset();
  });
}

/* ---------- 18. Toast Notification Helper ---------- */
function showToast(message) {
  let container = document.getElementById("toastContainer");
  if (!container) {
    container = document.createElement("div");
    container.id = "toastContainer";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = "toast-msg";
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    toast.style.transition = "all 0.25s ease";
    setTimeout(() => toast.remove(), 260);
  }, 2600);
}
