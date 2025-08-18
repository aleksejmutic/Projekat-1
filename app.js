// =========================
// Smooth Navbar Active Link
// =========================
const sections = document.querySelectorAll("section");
const navLinks = document.querySelectorAll(".nav-links a");

function throttle(func, limit) {
  let lastFunc;
  let lastRan;
  return function(...args) {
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
// Gallery Modal
// =========================
const modal = document.getElementById("modal");
const modalBody = document.querySelector(".modal-body");
const modalImg = document.getElementById("modal-img");
const images = document.querySelectorAll(".gallery-grid img");
const thumbnailsContainer = document.getElementById("modal-thumbnails");
const prevBtn = document.querySelector(".prev");
const nextBtn = document.querySelector(".next");
const closeBtn = document.querySelector(".close");
let currentIndex = 0;

// Preload full-size images once
const fullImages = [];
images.forEach(img => {
  const full = new Image();
  full.src = img.dataset.full;
  fullImages.push(full);
});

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

// Open modal
function openModal(index) {
  currentIndex = index;
  modal.classList.add("show");

  // Set modal image immediately from preloaded images
  modalImg.src = fullImages[index].src;

  // Highlight current thumbnail
  document.querySelectorAll(".modal-thumbnails img")
          .forEach((thumb, i) => thumb.classList.toggle("active", i === index));
}

// Close modal
function closeModal() {
  modal.classList.remove("show");
}

// Event listeners
images.forEach((img, i) => img.addEventListener("click", () => openModal(i)));

prevBtn.addEventListener("click", e => {
  e.stopPropagation();
  openModal((currentIndex - 1 + images.length) % images.length);
});

nextBtn.addEventListener("click", e => {
  e.stopPropagation();
  openModal((currentIndex + 1) % images.length);
});

closeBtn.addEventListener("click", e => {
  e.stopPropagation();
  closeModal();
});

// Thumbnails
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

// Overlay click closes modal
overlay.addEventListener("click", closeModal);

// Prevent clicks inside modal-body from closing
modalBody.addEventListener("click", e => e.stopPropagation());

// Keyboard navigation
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
  // Elements with inner text
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[key]) el.textContent = translations[key];
  });

  // Elements with placeholder attribute
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (translations[key]) el.placeholder = translations[key];
  });

  // Buttons (or any element where you want value instead of textContent)
  document.querySelectorAll("button[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[key]) el.textContent = translations[key];
  });
}


langSwitch.forEach(btn => btn.addEventListener("click", () => loadLang(btn.dataset.lang)));

// Load default language
loadLang("bs"); 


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

// Make sure to include EmailJS SDK in your HTML <head> or via npm
// <script src="https://cdn.emailjs.com/dist/email.min.js"></script>
// <script>emailjs.init("YOUR_PUBLIC_KEY");</script>

emailjs.init("n-xnvCw3Y1iz-jCbd"); // replace with your EmailJS public key

const workForm = document.getElementById("work-form");
const formStatus = document.getElementById("form-status");

let formMessageTimeout; // to keep track of the timeout

workForm.addEventListener("submit", function(e) {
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

  // Send the form
  emailjs.sendForm("service_ghxfm3g", "template_5i1dqpt", workForm)
    .then(() => {
      const msg = translations["formSuccess"] || "Email sent successfully!";
      formStatus.textContent = msg;
      formStatus.style.color = "white";
      formStatus.style.fontSize = "1.5rem";
      formStatus.style.fontWeight = "600";
      workForm.reset();

      // Clear any previous timeout and hide message after 5s
      clearTimeout(formMessageTimeout);
      formMessageTimeout = setTimeout(() => {
        formStatus.textContent = "";
      }, 5000);

    }, (err) => {
      console.error("EmailJS error:", err);
      const msg = translations["formError"] || "Failed to send email. Please try again.";
      formStatus.textContent = msg;
      formStatus.style.color = "white";
      formStatus.style.fontSize = "1.5rem";
      formStatus.style.fontWeight = "600";

      // Clear any previous timeout and hide message after 5s
      clearTimeout(formMessageTimeout);
      formMessageTimeout = setTimeout(() => {
        formStatus.textContent = "";
      }, 5000);
    });
});




