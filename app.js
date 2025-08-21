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

// =========================
// Gallery Modal (Scoped per grid)
// =========================
const modal = document.getElementById("modal");
const modalBody = document.querySelector(".modal-body");
const modalImg = document.getElementById("modal-img");
const thumbnailsContainer = document.getElementById("modal-thumbnails");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");
const closeBtn = document.querySelector(".close");
let currentIndex = 0;
let currentImages = []; // Images of the clicked gallery grid

// Click-catcher overlay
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

// Ensure modal-body sits above overlay
modalBody.style.position = "relative";
modalBody.style.zIndex = "1";

// Temporary image for preloading
const modalImgTemp = document.createElement("img");
modalImgTemp.style.display = "none";
modalBody.appendChild(modalImgTemp);

// Store current onload to cancel previous
let modalImgOnLoad = null;

function openModal(index) {
  currentIndex = index;
  const src = currentImages[index].dataset.full || currentImages[index].src;

  // Hide main image immediately and clear src
  modalImg.style.opacity = 0;
  modalImg.src = "";

  // Cancel any previous onload
  if (modalImgOnLoad) {
    modalImgTemp.onload = null;
    modalImgOnLoad = null;
  }

  // Preload new image
  modalImgTemp.src = src;
  modalImgTemp.onload = () => {
    modalImgOnLoad = null; // clear reference
    modalImg.src = src;
    modalImg.style.transition = "opacity 0.2s ease";
    modalImg.style.opacity = 1; // fade in only after fully loaded
  };
  modalImgOnLoad = modalImgTemp.onload;

  modal.classList.add("show");

  // Highlight current thumbnail
  const thumbs = thumbnailsContainer.querySelectorAll("img");
  thumbs.forEach((thumb, i) => thumb.classList.toggle("active", i === index));
}

function closeModal() {
  modal.classList.remove("show");
  modalImg.style.opacity = 0;
  modalImg.src = ""; // clear image to prevent old image from showing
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

// Event listeners for each gallery-grid
document.querySelectorAll(".gallery-grid").forEach(grid => {
  const imgs = grid.querySelectorAll("img");
  imgs.forEach((img, i) => {
    img.addEventListener("click", () => {
      currentImages = Array.from(imgs); // only this grid's images
      updateThumbnails(currentImages);
      openModal(i);
    });
  });
});

prevBtn.addEventListener("click", e => {
  e.stopPropagation();
  openModal((currentIndex - 1 + currentImages.length) % currentImages.length);
});

nextBtn.addEventListener("click", e => {
  e.stopPropagation();
  openModal((currentIndex + 1) % currentImages.length);
});

closeBtn.addEventListener("click", e => {
  e.stopPropagation();
  closeModal();
});

overlay.addEventListener("click", closeModal);
modalBody.addEventListener("click", e => e.stopPropagation());

document.addEventListener("keydown", e => {
  if (!modal.classList.contains("show")) return;
  if (e.key === "ArrowLeft") prevBtn.click();
  else if (e.key === "ArrowRight") nextBtn.click();
  else if (e.key === "Escape") closeModal();
});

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
      // replace placeholders like {username}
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


langSwitch.forEach(btn => {
  btn.addEventListener("click", () => {
    const lang = btn.dataset.lang;
    localStorage.setItem("selectedLang", lang); // ✅ save language
    loadLang(lang);
  });
});

const savedLang = localStorage.getItem("selectedLang") || "bs"; // fallback to bs
loadLang(savedLang);


// =========================
// Smooth Scroll for Nav Links
// =========================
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

// =========================
// EmailJS Contact Form
// =========================
emailjs.init("n-xnvCw3Y1iz-jCbd"); // replace with your EmailJS public key

const workForm = document.getElementById("work-form");
const formStatus = document.getElementById("form-status");
let formMessageTimeout;

workForm.addEventListener("submit", function (e) {
  e.preventDefault();

  // Add a hidden "time" input if it doesn't exist
  let timeInput = workForm.querySelector('input[name="time"]');
  if (!timeInput) {
    timeInput = document.createElement("input");
    timeInput.type = "hidden";
    timeInput.name = "time";
    workForm.appendChild(timeInput);
  }
  timeInput.value = new Date().toLocaleString();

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
    }, (err) => {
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
