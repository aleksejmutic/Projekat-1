// =========================
// Smooth Navbar Active Link
// =========================
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-links a");

function throttle(func, limit) {
  let lastFunc;
  let lastRan;
  return function (...args) {
    if (!lastRan) {
      func.apply(this, args);
      lastRan = Date.now();
    } else {
      clearTimeout(lastFunc);
      lastFunc = setTimeout(() => {
        if ((Date.now() - lastRan) >= limit) {
          func.apply(this, args);
          lastRan = Date.now();
        }
      }, limit - (Date.now() - lastRan));
    }
  };
}

if (sections.length && navLinks.length) {
  window.addEventListener("scroll", throttle(() => {
    let current = "";
    sections.forEach(sec => {
      const secTop = sec.offsetTop - 80;
      if (pageYOffset >= secTop) current = sec.getAttribute("id");
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === `#${current}`) {
        link.classList.add("active");
      }
    });
  }, 100));
}

// =========================
// Gallery Modal (Scoped per grid)
// =========================
const modal = document.getElementById("modal");
if (modal) {
  const modalBody = modal.querySelector(".modal-body");
  const modalImg = modal.querySelector("#modal-img");
  const thumbnailsContainer = modal.querySelector("#modal-thumbnails");
  const prevBtn = modal.querySelector(".prev");
  const nextBtn = modal.querySelector(".next");
  const closeBtn = modal.querySelector(".close");
  let currentIndex = 0;
  let currentImages = [];

  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  Object.assign(overlay.style, {
    position: "absolute",
    inset: "0",
    zIndex: "0",
    pointerEvents: "auto",
    background: "transparent",
  });
  modal.prepend(overlay);

  modalBody.style.position = "relative";
  modalBody.style.zIndex = "1";

  const modalImgTemp = document.createElement("img");
  modalImgTemp.style.display = "none";
  modalBody.appendChild(modalImgTemp);

  let modalImgOnLoad = null;

  function openModal(index) {
    currentIndex = index;
    const src = currentImages[index].dataset.full || currentImages[index].src;

    modalImg.style.opacity = 0;
    modalImg.src = "";

    if (modalImgOnLoad) {
      modalImgTemp.onload = null;
      modalImgOnLoad = null;
    }

    modalImgTemp.src = src;
    modalImgTemp.onload = () => {
      modalImgOnLoad = null;
      modalImg.src = src;
      modalImg.style.transition = "opacity 0.2s ease";
      modalImg.style.opacity = 1;
    };
    modalImgOnLoad = modalImgTemp.onload;

    modal.classList.add("show");

    const thumbs = thumbnailsContainer.querySelectorAll("img");
    thumbs.forEach((thumb, i) => thumb.classList.toggle("active", i === index));
  }

  function closeModal() {
    modal.classList.remove("show");
    modalImg.style.opacity = 0;
    modalImg.src = "";
  }

  function updateThumbnails(images) {
    thumbnailsContainer.innerHTML = "";
    images.forEach((img, i) => {
      const thumb = document.createElement("img");
      thumb.src = img.src;
      thumb.dataset.index = i;
      thumb.addEventListener("click", e => {
        e.stopPropagation();
        openModal(i);
      });
      thumbnailsContainer.appendChild(thumb);
    });
  }

  document.querySelectorAll(".gallery-grid").forEach(grid => {
    const imgs = grid.querySelectorAll("img");
    imgs.forEach((img, i) => {
      img.addEventListener("click", () => {
        currentImages = Array.from(imgs);
        updateThumbnails(currentImages);
        openModal(i);
      });
    });
  });

  if (prevBtn) prevBtn.addEventListener("click", e => {
    e.stopPropagation();
    openModal((currentIndex - 1 + currentImages.length) % currentImages.length);
  });

  if (nextBtn) nextBtn.addEventListener("click", e => {
    e.stopPropagation();
    openModal((currentIndex + 1) % currentImages.length);
  });

  if (closeBtn) closeBtn.addEventListener("click", e => {
    e.stopPropagation();
    closeModal();
  });

  overlay.addEventListener("click", closeModal);
  modalBody.addEventListener("click", e => e.stopPropagation());

  document.addEventListener("keydown", e => {
    if (!modal.classList.contains("show")) return;
    if (e.key === "ArrowLeft" && prevBtn) prevBtn.click();
    else if (e.key === "ArrowRight" && nextBtn) nextBtn.click();
    else if (e.key === "Escape") closeModal();
  });
}

// =========================
// Localization
// =========================
const langSwitch = document.querySelectorAll(".lang-switch button");
let translations = {};
let currentLang = "en";

async function loadLang(lang) {
  try {
    const res = await fetch(`${lang}.json`);
    translations = await res.json();
    currentLang = lang;
    updateText();
  } catch (err) {
    console.error(`Error loading language file: ${lang}.json`, err);
  }
}

function updateText() {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[key]) {
      let text = translations[key];
      if (text.includes("{username}")) {
        const usernameEl = document.querySelector("#username") || el;
        text = text.replace("{username}", usernameEl.dataset.username || "");
      }
      el.textContent = text;
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (translations[key]) el.placeholder = translations[key];
  });

  document.querySelectorAll("button[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[key]) el.textContent = translations[key];
  });
}

if (langSwitch.length) {
  langSwitch.forEach(btn => {
    btn.addEventListener("click", () => {
      const lang = btn.dataset.lang;
      localStorage.setItem("selectedLang", lang);
      loadLang(lang);
    });
  });

  const savedLang = localStorage.getItem("selectedLang") || "bs";
  loadLang(savedLang);
}

// =========================
// Smooth Scroll for Nav Links
// =========================
if (navLinks.length) {
  navLinks.forEach(link => {
    link.addEventListener("click", e => {
      e.preventDefault();
      const targetId = link.getAttribute("href").substring(1);
      const targetSection = document.getElementById(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });
}

// =========================
// EmailJS Contact Form
// =========================
const workForm = document.getElementById("work-form");
if (workForm) {
  const formStatus = document.getElementById("form-status");
  let formMessageTimeout;

  workForm.addEventListener("submit", function (e) {
    e.preventDefault();

    let timeInput = workForm.querySelector('input[name="time"]');
    if (!timeInput) {
      timeInput = document.createElement("input");
      timeInput.type = "hidden";
      timeInput.name = "time";
      workForm.appendChild(timeInput);
    }
    timeInput.value = new Date().toLocaleString();

    emailjs.init("n-xnvCw3Y1iz-jCbd"); // public key
    emailjs.sendForm("service_ghxfm3g", "template_5i1dqpt", workForm)
      .then(() => {
        const msg = translations["formSuccess"] || "Email sent successfully!";
        formStatus.textContent = msg;
        formStatus.style.color = "white";
        formStatus.style.fontSize = "1.5rem";
        formStatus.style.fontWeight = "600";
        workForm.reset();

        clearTimeout(formMessageTimeout);
        formMessageTimeout = setTimeout(() => { formStatus.textContent = ""; }, 5000);
      })
      .catch((err) => {
        console.error("EmailJS error:", err);
        const msg = translations["formError"] || "Failed to send email. Please try again.";
        formStatus.textContent = msg;
        formStatus.style.color = "white";
        formStatus.style.fontSize = "1.5rem";
        formStatus.style.fontWeight = "600";

        clearTimeout(formMessageTimeout);
        formMessageTimeout = setTimeout(() => { formStatus.textContent = ""; }, 5000);
      });
  });
}
