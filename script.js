/* =====================================================
   SETC Website — script.js
   1. Missing pictures -> gray placeholder boxes
   2. Mobile menu
   3. Navbar: highlight the section you are on
   4. Scroll animations
   5. Services carousel (3 cards)
   6. Products: list, filter chips, details popup
   7. Popups: open / close
   8. Repair form: checking the inputs + "Inquiry Sent!"
===================================================== */

/* =====================
   1. Missing pictures
====================== */
// Any <img data-placeholder="..."> that can't load is swapped for a gray box.
function makePlaceholder(label) {
  const box = document.createElement("div");
  box.className = "img-placeholder";
  box.innerHTML = `<i class="fa-regular fa-image"></i><span>${label}</span>`;
  return box;
}

function usePlaceholderIfMissing(img) {
  const swap = () => {
    console.info(`Missing picture: ${img.getAttribute("src")}`);
    img.replaceWith(makePlaceholder(img.dataset.placeholder || "Image"));
  };
  if (img.complete && img.naturalWidth === 0) swap(); // already failed before this script ran
  else img.addEventListener("error", swap);
}

document.querySelectorAll("img[data-placeholder]").forEach(usePlaceholderIfMissing);

/* =====================
   2. Mobile menu
====================== */
const menuToggle = document.getElementById("menuToggle");
const navMenu = document.getElementById("navMenu");

// The 3 lines turn into an X with CSS when aria-expanded is "true"
menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", isOpen);
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

function closeMobileMenu() {
  navMenu.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open menu");
}

/* =====================
   3. Navbar highlight
====================== */
const navItems = document.querySelectorAll(".nav_item");

function setActiveLink(id) {
  navItems.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
  });
}

navItems.forEach((link) => {
  link.addEventListener("click", () => {
    setActiveLink(link.getAttribute("href").slice(1));
    closeMobileMenu();
  });
});

// Watch each section; whichever one crosses the middle of the screen becomes "active".
const sectionWatcher = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) setActiveLink(entry.target.id);
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);

document.querySelectorAll("main section[id]").forEach((section) => sectionWatcher.observe(section));

/* =====================
   4. Scroll animations
====================== */
const animationWatcher = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      // show when it comes into view, hide again when it leaves
      entry.target.classList.toggle("show", entry.isIntersecting);
    });
  },
  { threshold: 0.01, rootMargin: "0px 0px -50px 0px" }
);

document
  .querySelectorAll(".fade-in, .scale-in, .slide-in-left, .slide-in-right")
  .forEach((el) => animationWatcher.observe(el));

/* =====================
   5. Services carousel
====================== */
const scene = document.getElementById("carouselScene");
const cards = document.querySelectorAll(".card");
const totalCards = cards.length;

let activeIndex = 1; // start with the middle card (Printer Repair) in front, like in Figma
let startX = 0;
let dragDistance = 0;
let isDragging = false;

function updateCarousel() {
  cards.forEach((card, index) => {
    // position of this card compared to the active one: -1 = left, 0 = center, 1 = right
    let offset = index - activeIndex;
    if (offset > totalCards / 2) offset -= totalCards;
    if (offset < -totalCards / 2) offset += totalCards;

    card.style.setProperty("--offset", offset);
    card.classList.toggle("active", offset === 0);
  });
}

function goTo(index) {
  activeIndex = (index + totalCards) % totalCards; // wraps around: after the last card comes the first
  updateCarousel();
}

// Drag or swipe left/right
scene.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".card-arrow")) return; // let the arrow button work normally
  isDragging = true;
  startX = e.clientX;
  dragDistance = 0;
  scene.classList.add("dragging");
});

scene.addEventListener("pointermove", (e) => {
  if (isDragging) dragDistance = e.clientX - startX;
});

function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  scene.classList.remove("dragging");
  if (dragDistance < -50) goTo(activeIndex + 1); // swiped left -> next card
  if (dragDistance > 50) goTo(activeIndex - 1); // swiped right -> previous card
}

scene.addEventListener("pointerup", endDrag);
scene.addEventListener("pointercancel", endDrag);
scene.addEventListener("pointerleave", endDrag);

cards.forEach((card, index) => {
  // click a side card to bring it to the front
  card.addEventListener("click", () => {
    if (Math.abs(dragDistance) > 6) return; // that was a drag, not a click
    goTo(index);
  });

  // arrow button on the front card -> next card
  card.querySelector(".card-arrow").addEventListener("click", (e) => {
    e.stopPropagation();
    goTo(activeIndex + 1);
  });
});

updateCarousel();

/* =====================
   6. Products
====================== */
// HOW TO EDIT THE PRODUCT LIST
// - Each category has groups, and each group is a list of product names.
// - Colors/sizes in brackets, like "Epson Ink 003 (Cyan, Magenta, Yellow, Black)",
//   are shown as options in the product details popup.
// - Pictures: save them in PICS/products/ named after the product in lowercase with
//   dashes, e.g. "Hiksemi 128gb SSD" -> PICS/products/hiksemi-128gb-ssd.png
//   (the browser console prints the expected file name of any missing picture).
// - Prices and descriptions go in productDetails below (PLACEHOLDER until filled in).
const catalog = {
  storage: {
    name: "Storage Devices",
    groups: {
      "Solid State Drives (SSD)": ["Hiksemi 128gb SSD", "Hiksemi 256gb SSD", "Hiksemi 512gb SSD", "Fanxiang 128gb SSD", "Fanxiang 256gb SSD", "Fanxiang 512gb SSD"],
      "Flash Drives (USB)": ["Sandisk 16gb Flashdrive", "Transcend 32gb Flashdrive", "Transcend 64gb Flashdrive", "Transcend 128gb Flashdrive"],
      "Memory Cards": ["Sandisk SD Card 16gb"],
      "Enclosures": ["Orico Harddrive Enclosure"],
    },
  },
  components: {
    name: "Computer Components",
    groups: {
      "Motherboards & Combos": ["A8 7680/Ramsta A88MP", "Ramsta A88 MP Motherboard", "Ryzen 5 5600GT/Asus A520M-K", "Asus Prime A520M-K Motherboard"],
      "Memory (RAM)": ["Team Group DDR4 8gb RAM", "Kingston Hyper X DDR3 8gb RAM"],
      "Power Supplies (PSU)": ["Inplay GS650", "Inplay 750W", "Centralized Powersupply 12V-5A"],
      "Cooling & Maintenance": ["Inplay White Fan", "Thermal Paste"],
    },
  },
  peripherals: {
    name: "Peripherals & Accessories",
    groups: {
      "Monitors": ['N Vision 20" Monitor', 'N Vision 22" Monitor', 'N Vision 24" Monitor'],
      "Keyboards & Combos": ["A4 Tech Combo Keyboard and Mouse", "Logitech Keyboard", "Inplay STX200 Keyboard and Mouse", "Inplay STX360 Keyboard and Mouse", "Inplay STX240 4in1 White", "Inplay STX540 4in1 Pink", "X120Pro Rapoo", "Micropack", "Fantech Booster K513 Mechanical Keyboard", "Fantech Maxpower MK853 V2"],
      "Mice & Pads": ["A4tech Mouse", "Genius Mouse", "Vention Wireless Mouse", "Mousepad", "Extended Mousepad"],
      "Audio (Speakers & Headsets)": ["Inplay MS-246 MSS Speaker", "CS006ARGB Computer Speaker", "EDIFIER Speaker", "Headset", "Essager Sound Card USB Combination", "Essager Sound Card USB Separation"],
      "Webcams": ["Inplay Web Camera 1080P", "Rapoo Web Camera 2K HD"],
    },
  },
  networking: {
    name: "Networking Equipment",
    groups: {
      "Routers & Access Points": ["Tp Link WR840N Router", "Tp Link Archer A5 AC1200 Dual Band", "Tp Link Archer AX12 Wifi 6 Router", "Tp Link OMADA EAP110", "Comfast Outdoor 314N", "Comfast Outdoor 1200Mbps CF EW-82", "Comfast Outdoor 300Mbps CF EW-71"],
      "Switches & Hubs": ["Tp link 5 Port Gigabit Plastic", "Tp link 5 Port Gigabit", "Tp link 8 Port Gigabit Metal", "Tp link 8 Port Gigabit TL SG1008", "Mecrusys 5 Port Hub", "Mecrusys 8 Port Hub"],
      "Adapters & Receivers": ["Vention Wifi Receiver", "Vention USB Wifi Adapter", "Vention USB Bluetooth Adapter", "Ugreen USB to Lan"],
      "Cables & Tools": ["UMAL UTP Cable Cat 6 Indoor", "Comlink UTP Cable Cat 6 Outdoor/Box", "Ugreen Cat 6 Cable", "Lan to Lan Cable", "Fiber Cable", "Fiber Optic Mediaconverter", "Sc Butterfly Connector", "RJ45", "Network Cable Tester", "Crimping Tools", "Ugreen Crimping Tools"],
    },
  },
  printers: {
    name: "Printers & Inks",
    groups: {
      "Printers": ["Epson L121", "Epson L3210", "Epson L5290"],
      "Epson Inks": ["Epson Ink 003 (Cyan, Magenta, Yellow, Black)", "Epson Ink 664 (Cyan, Magenta, Yellow, Black)"],
      "Brother Inks": ["Brother Ink BT6000BK", "Brother Ink BTD60BK", "Brother Ink BT5000 (Cyan, Magenta, Yellow)"],
      "Universal Inks": ["Universal Ink (Black, Cyan, Magenta, Yellow)"],
    },
  },
  cables: {
    name: "Cables, Hubs & Adapters",
    groups: {
      "Video Adapters & Cables": ["HDMI Cable (1.5M, 3M, 5M, 10M, 15M)", "Vention HDMI Splitter 1 in 2 Out", "Vention HDMI Coupler Adapter", "Vention HDMI to VGA Adapter", "Vention Display Port to HDMI Cable", "Vention VGA to VGA Cable", "HDTV to VGA Adapter", "Display Port to HDMI Adapter"],
      "Data & Power Cables": ["USB to Type C Cable", "Ugreen Type C to Type C Cable", "Vention USB to Type C Cable", "Vention USB to Micro Cable 0.5m", "Sata Cable"],
      "USB Hubs": ["USB Hub 4 Ports High Speed", "Orico USB Hub with Card Reader"],
    },
  },
  vendo: {
    name: "Vendo Machines & Tools",
    groups: {
      "Piso Wifi": ["Pisowifi Vendo Machine", "Allan Timer", "Allan Water Timer", "Comlock", "Cage", "F Clamp"],
    },
  },
  others: {
    name: "Software, Security & Organizers",
    groups: {
      "Software": ["Microsoft 365 License"],
      "Security": ["Tapo C210 Wifi Camera"],
      "Chargers & Bags": ["Ugreen 18W USB Quick Charger", "Essager Travel Charger 5V 2A", "Orico Electronic Accessories Organizer", "Orico Cable Organizer", "Laptop Pouch"],
    },
  },
};

// PLACEHOLDER: add real prices and descriptions here (use the exact product name).
const productDetails = {
  "Sandisk SD Card 16gb": {
    description:
      "Reliable, high-capacity storage for digital cameras, drones, and mobile devices. Built to withstand harsh conditions while delivering fast read speeds for HD video and burst photography.",
  },
  // "Hiksemi 128gb SSD": { price: "PHP 1,200.00", description: "..." },
};

// "Hiksemi 128gb SSD" -> "hiksemi-128gb-ssd"
function toFileName(name) {
  return name
    .toLowerCase()
    .replace(/"/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Turn the catalog into one flat list of products
const products = [];
Object.entries(catalog).forEach(([categoryKey, category]) => {
  Object.entries(category.groups).forEach(([groupName, names]) => {
    names.forEach((fullName) => {
      // "HDMI Cable (1.5M, 3M, 5M)" -> name "HDMI Cable", options ["1.5M", "3M", "5M"]
      const match = fullName.match(/^(.*?)\s*\(([^)]*,[^)]*)\)$/);
      const name = match ? match[1] : fullName;
      const options = match ? match[2].split(",").map((o) => o.trim()) : [];
      const details = productDetails[name] || {};

      products.push({
        name,
        options,
        category: categoryKey,
        group: groupName,
        image: `${toFileName(name)}.png`,
        price: details.price || "PHP 0.00",
        description: details.description || "",
      });
    });
  });
});

const PAGE_SIZE = 16; // how many cards show before "Show more"
const productGrid = document.getElementById("productGrid");
const chips = document.querySelectorAll(".chip");
const showMoreBtn = document.getElementById("showMore");
const productCount = document.getElementById("productCount");

let currentList = [];
let shownCount = 0;

function productImage(product) {
  const img = document.createElement("img");
  img.src = `PICS/products/${product.image}`;
  img.alt = product.name;
  img.loading = "lazy";
  img.dataset.placeholder = "Product Image";
  usePlaceholderIfMissing(img);
  return img;
}

function makeProductCard(product) {
  const card = document.createElement("button");
  card.className = "product-card";
  card.type = "button";

  const imageBox = document.createElement("div");
  imageBox.className = "product-img";
  imageBox.appendChild(productImage(product));

  const name = document.createElement("p");
  name.className = "product-name";
  name.textContent = product.name;

  card.append(imageBox, name);
  card.addEventListener("click", () => openProduct(product));
  return card;
}

// Add the next batch of cards
function renderMore() {
  const nextBatch = currentList.slice(shownCount, shownCount + PAGE_SIZE);
  nextBatch.forEach((product) => productGrid.appendChild(makeProductCard(product)));
  shownCount += nextBatch.length;

  productCount.textContent = `Showing ${shownCount} of ${currentList.length} products`;
  showMoreBtn.hidden = shownCount >= currentList.length;
}

function showProducts(category) {
  currentList = category === "all" ? products : products.filter((p) => p.category === category);
  shownCount = 0;
  productGrid.innerHTML = "";
  renderMore();
}

showMoreBtn.addEventListener("click", renderMore);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    showProducts(chip.dataset.filter);
  });
});

showProducts("all");

// Product details popup
function openProduct(product) {
  document.getElementById("pmName").textContent = product.name;
  document.getElementById("pmPrice").textContent = product.price;
  document.getElementById("pmCategory").textContent = catalog[product.category].name;
  document.getElementById("pmType").textContent = product.group;
  document.getElementById("pmDescription").textContent =
    product.description || "Product description goes here.";

  const options = document.getElementById("pmOptions");
  options.innerHTML = "";
  if (product.options.length) {
    options.append("Available: ");
    product.options.forEach((option) => {
      const tag = document.createElement("span");
      tag.textContent = option;
      options.appendChild(tag);
    });
  }

  const imageBox = document.getElementById("pmImage");
  imageBox.innerHTML = "";
  imageBox.appendChild(productImage(product));

  openModal("productModal");
}

/* =====================
   7. Popups
====================== */
let lastFocused = null;

function openModal(id) {
  const modal = document.getElementById(id);
  lastFocused = document.activeElement;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");

  // put the keyboard cursor inside the popup
  const firstField = modal.querySelector("input, textarea, button");
  if (firstField) setTimeout(() => firstField.focus(), 50);
}

function closeModal(modal) {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  if (!document.querySelector(".modal-overlay.open")) {
    document.body.classList.remove("no-scroll");
  }
  if (lastFocused) lastFocused.focus();
}

// Close with the X / Done button
document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.closest(".modal-overlay")));
});

// Close by clicking the dark area outside the popup
document.querySelectorAll(".modal-overlay").forEach((overlay) => {
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal(overlay);
  });
});

// Close with the Esc key
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const openPopup = document.querySelector(".modal-overlay.open");
  if (openPopup) closeModal(openPopup);
});

// Every "Book a Repair" button opens the repair form
document.querySelectorAll("[data-open-repair]").forEach((btn) => {
  btn.addEventListener("click", () => {
    closeMobileMenu();
    openModal("repairModal");
  });
});

/* =====================
   8. Repair form
====================== */
const repairForm = document.getElementById("repairForm");

const rules = {
  name: (value) => (value.length < 2 ? "Please enter your name." : ""),
  device: (value) => (value.length < 2 ? "Please enter your device model." : ""),
  issue: (value) => (value.length < 5 ? "Please describe the issue (at least 5 characters)." : ""),
  // Philippine mobile number: 09XXXXXXXXX or +639XXXXXXXXX (spaces and dashes are okay)
  phone: (value) =>
    /^(09|\+639)\d{9}$/.test(value.replace(/[\s-]/g, ""))
      ? ""
      : "Please enter a valid mobile number (e.g. 0991 764 1395).",
};

function checkField(input) {
  const message = rules[input.name](input.value.trim());
  const field = input.closest(".field");
  field.classList.toggle("invalid", message !== "");
  field.querySelector(".error").textContent = message;
  return message === "";
}

// Re-check a field while the user fixes it
repairForm.querySelectorAll("input, textarea").forEach((input) => {
  input.addEventListener("input", () => {
    if (input.closest(".field").classList.contains("invalid")) checkField(input);
  });
});

repairForm.addEventListener("submit", (e) => {
  e.preventDefault(); // stop the page from reloading

  const inputs = [...repairForm.querySelectorAll("input, textarea")];
  const allValid = inputs.map(checkField).every(Boolean);

  if (!allValid) {
    repairForm.querySelector(".field.invalid input, .field.invalid textarea").focus();
    return;
  }

  // NOTE: there is no server yet, so the inquiry isn't actually sent anywhere.
  closeModal(document.getElementById("repairModal"));
  repairForm.reset();
  openModal("successModal");
});
