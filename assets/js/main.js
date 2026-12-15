const SUPABASE_CONFIG = {
  url: "https://sawvmmaovnfrqpddkxux.supabase.co",
  anonKey: "sb_publishable_7sXQnRfZWkpiL9hcFWkUzw_L5MklzUp",
};

const THEME_KEY = "eksis_theme";
const CHAR_LIMIT = 1000;
const MSG_LIMIT = 5;

const PROJECT_DETAILS = {
  "portfolio-eksis": {
    badge: "EKSIS 2026",
    title: "Portofolio Web & Guestbook Supabase",
    summary:
      "Aplikasi web portofolio statis dengan integrasi backend ringan ke Supabase untuk menyimpan dan menampilkan pesan pengunjung secara langsung.",
    points: [
      "Tema terang dan gelap persisten menggunakan data-theme dan localStorage.",
      "Filter kategori proyek dan modal detail interaktif tanpa reload halaman.",
      "Validasi input formulir, penyamaran email, dan sanitasi teks sebelum dirender.",
    ],
    tags: ["HTML5", "CSS3", "JavaScript", "Supabase", "Vercel"],
  },
  "apparel-workflow": {
    badge: "SISTEM INFORMASI",
    title: "Alur Order & Produksi Custom Apparel",
    summary:
      "Perancangan alur sistem informasi untuk mengelola pesanan pakaian custom dan pekerjaan jahit agar alur kerja lebih tertata.",
    points: [
      "Memetakan alur dari input pesanan, spesifikasi ukuran/bahan, hingga serah terima.",
      "Merancang struktur data entitas pesanan, pelanggan, dan status pengerjaan.",
      "Mengurangi risiko catatan tercecer saat banyak pesanan berjalan bersamaan.",
    ],
    tags: ["Workflow", "ERD & DFD", "Database"],
  },
  "trip-planner": {
    badge: "UTILITAS WEB",
    title: "Kalkulator Anggaran & Logistik Perjalanan",
    summary:
      "Alat bantu perhitungan berbasis JavaScript untuk menyusun estimasi biaya dan kebutuhan perlengkapan sebelum perjalanan atau kegiatan.",
    points: [
      "Menghitung total biaya komponen perjalanan dan estimasi porsi per peserta.",
      "Menyusun daftar kebutuhan logistik yang mudah disesuaikan sesuai durasi.",
      "Didesain agar nyaman dibuka di layar ponsel maupun laptop.",
    ],
    tags: ["JavaScript", "DOM Logic", "Perhitungan"],
  },
};

function createSupabase() {
  const ready =
    Boolean(window.supabase) &&
    SUPABASE_CONFIG.url.startsWith("https://") &&
    SUPABASE_CONFIG.anonKey.length > 20;

  if (!ready) return null;

  try {
    return window.supabase.createClient(
      SUPABASE_CONFIG.url,
      SUPABASE_CONFIG.anonKey,
    );
  } catch (err) {
    console.warn("Supabase tidak terinisialisasi:", err);
    return null;
  }
}

const supabaseClient = createSupabase();

let fallbackMessages = [
  {
    id: 1,
    name: "Andi Sopiandi",
    email: "andi@kampus.ac.id",
    message: "Lebih ringkas dan semua tombolnya berfungsi, enak dicek.",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 2,
    name: "Nurul Ihsan",
    email: "nurul@example.com",
    message: "Filter proyek dan detail modalnya jalan, rapi buat presentasi EKSIS.",
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
];

function maskEmail(email) {
  if (!email || !email.includes("@")) return "anonim";
  const [user, domain] = email.split("@");
  return `${user.charAt(0) || "*"}***@${domain}`;
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Baru saja";

  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const pad = (n) => String(n).padStart(2, "0");

  return `${pad(date.getDate())} ${months[date.getMonth()]} ${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function initTheme() {
  const btn = document.getElementById("theme-toggle");
  const icon = document.getElementById("theme-icon");
  const root = document.documentElement;

  const apply = (mode) => {
    const dark = mode === "dark";
    if (dark) {
      root.setAttribute("data-theme", "dark");
    } else {
      root.removeAttribute("data-theme");
    }
    if (icon) {
      icon.className = dark ? "fa-solid fa-sun" : "fa-solid fa-moon";
    }
    if (btn) {
      const label = dark ? "Beralih ke mode terang" : "Beralih ke mode gelap";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
    }
  };

  const saved = localStorage.getItem(THEME_KEY);
  const sysDark =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  apply(saved || (sysDark ? "dark" : "light"));

  if (btn) {
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }
}

function initNav() {
  const toggle = document.getElementById("mobile-toggle");
  const list = document.getElementById("nav-links");
  if (!toggle || !list) return;

  const setOpen = (isOpen) => {
    list.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  };

  toggle.addEventListener("click", () => {
    setOpen(!list.classList.contains("open"));
  });

  list.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
}

function initProjectFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");
  if (!buttons.length || !cards.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-filter");

      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      cards.forEach((card) => {
        const category = card.getAttribute("data-category");
        const show = selected === "all" || category === selected;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
}

function initProjectModal() {
  const modal = document.getElementById("project-modal");
  const closeBtn = document.getElementById("close-modal");
  const badgeEl = document.getElementById("modal-badge");
  const titleEl = document.getElementById("modal-title");
  const summaryEl = document.getElementById("modal-summary");
  const pointsEl = document.getElementById("modal-points");
  const tagsEl = document.getElementById("modal-tags");

  if (!modal || !closeBtn) return;

  const openModal = (id) => {
    const data = PROJECT_DETAILS[id];
    if (!data) return;

    if (badgeEl) badgeEl.textContent = data.badge;
    if (titleEl) titleEl.textContent = data.title;
    if (summaryEl) summaryEl.textContent = data.summary;
    if (pointsEl) {
      pointsEl.innerHTML = data.points
        .map((pt) => `<li>${escapeHTML(pt)}</li>`)
        .join("");
    }
    if (tagsEl) {
      tagsEl.innerHTML = data.tags
        .map((t) => `<span>${escapeHTML(t)}</span>`)
        .join("");
    }

    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
  };

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll("[data-open-project]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      openModal(trigger.getAttribute("data-open-project"));
    });
  });

  closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closeModal();
  });
}

function initCounter() {
  const textarea = document.getElementById("message");
  const counter = document.getElementById("char-count");
  if (!textarea || !counter) return;

  const update = () => {
    counter.textContent = `${textarea.value.length} / ${CHAR_LIMIT}`;
  };

  textarea.addEventListener("input", update);
  update();
}

function renderMessages(rows) {
  const container = document.getElementById("message-list");
  if (!container) return;

  if (!Array.isArray(rows) || rows.length === 0) {
    container.innerHTML = '<p class="muted-note">Belum ada pesan tersimpan.</p>';
    return;
  }

  container.innerHTML = rows
    .map(
      (row) => `
      <div class="msg-item">
        <div class="msg-top">
          <strong>${escapeHTML(row.name)} <span>(${escapeHTML(maskEmail(row.email))})</span></strong>
          <span>${formatDate(row.created_at)}</span>
        </div>
        <div class="msg-body">${escapeHTML(row.message).replace(/\n/g, "<br>")}</div>
      </div>
    `,
    )
    .join("");
}

async function loadMessages() {
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from("messages")
        .select("id, name, email, message, created_at")
        .order("id", { ascending: false })
        .limit(MSG_LIMIT);

      if (error) throw error;
      renderMessages(data);
      return;
    } catch (err) {
      console.warn("Fallback ke pesan lokal:", err);
    }
  }

  renderMessages(fallbackMessages);
}

function initContact() {
  const form = document.getElementById("contact-form");
  const alertBox = document.getElementById("contact-alert");
  const alertText = document.getElementById("contact-alert-text");
  const closeBtn = document.getElementById("close-alert");
  const submitBtn = document.getElementById("submit-btn");
  const counter = document.getElementById("char-count");

  let timer = null;

  const hideAlert = () => {
    if (alertBox) alertBox.style.display = "none";
  };

  const notify = (msg, type = "success") => {
    if (!alertBox || !alertText) return;
    if (timer) clearTimeout(timer);

    alertText.textContent = msg;
    alertBox.style.display = "flex";

    if (type === "error") {
      alertBox.style.background = "#fef2f2";
      alertBox.style.color = "#991b1b";
      alertBox.style.borderColor = "#fecaca";
    } else {
      alertBox.style.background = "var(--surface)";
      alertBox.style.color = "var(--ink)";
      alertBox.style.borderColor = "var(--border-strong)";
    }

    timer = setTimeout(hideAlert, 6000);
  };

  if (closeBtn) closeBtn.addEventListener("click", hideAlert);
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const msgInput = document.getElementById("message");

    const name = nameInput ? nameInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const message = msgInput ? msgInput.value.trim() : "";

    if (name.length < 2) {
      notify("Nama lengkap minimal 2 karakter.", "error");
      if (nameInput) nameInput.focus();
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      notify("Format email tidak valid.", "error");
      if (emailInput) emailInput.focus();
      return;
    }

    if (message.length < 5) {
      notify("Pesan minimal 5 karakter.", "error");
      if (msgInput) msgInput.focus();
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Mengirim...";
    }

    try {
      if (supabaseClient) {
        const { error } = await supabaseClient
          .from("messages")
          .insert([{ name, email, message }]);
        if (error) throw error;
      } else {
        fallbackMessages = [
          {
            id: Date.now(),
            name,
            email,
            message,
            created_at: new Date().toISOString(),
          },
          ...fallbackMessages,
        ].slice(0, MSG_LIMIT);
      }

      notify(`Terima kasih, ${name}! Pesan berhasil dikirim.`);
      form.reset();
      if (counter) counter.textContent = `0 / ${CHAR_LIMIT}`;
      await loadMessages();
    } catch (err) {
      console.error("Gagal mengirim pesan:", err);
      notify("Gagal mengirim pesan. Silakan coba lagi.", "error");
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Kirim Pesan";
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNav();
  initProjectFilter();
  initProjectModal();
  initCounter();
  initContact();
  loadMessages();
});