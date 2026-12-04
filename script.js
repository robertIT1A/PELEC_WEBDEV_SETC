/* =====================================================
   SETC Website — script.js
   1. Missing pictures -> gray placeholder boxes
   2. Mobile menu
   3. Navbar: highlight the section you are on
   4. Scroll animations
   5. "What We Repair" cards + service popup
   6. Products: list, filter chips, "Show more", details popup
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
  box.innerHTML = `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg><span>${label}</span>`;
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

// If the window gets wider than a phone, close the phone menu
window.matchMedia("(min-width: 641px)").addEventListener("change", (e) => {
  if (e.matches) closeMobileMenu();
});

/* =====================
   3. Navbar highlight
====================== */
const navItems = document.querySelectorAll(".nav_item");

// Like Figma: on the Home section no link is highlighted; on the other sections
// the current one is bold, cyan and underlined.
function setActiveLink(id) {
  navItems.forEach((link) => {
    link.classList.toggle("active", id !== "home" && link.getAttribute("href") === `#${id}`);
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
   5. "What We Repair" cards
====================== */
// Text for the service details popup (from the Figma service popups)
const services = {
  laptop: {
    title: "Laptop/Desktop Repair",
    image: "PICS/service-laptop.png",
    description:
      "We provide reliable repair and maintenance services to keep your laptops and desktop computers in good working condition.",
    offered: ["No Power- Motherboard Repair", "LCD Replacement Laptop", "Laptop Cleaning", "Laptop Upgrade (HDD to SSD)", "Laptop Upgrade (Ram)", "Macbook Repair"],
  },
  printer: {
    title: "Printer Repair",
    image: "PICS/service-printer.png",
    description:
      "Get reliable solutions for printer issues and maintenance to ensure smooth and efficient printing.",
    offered: ["Cleaning", "Reset", "Waste Pad Replacement", "No Power- Board Repair"],
  },
  cellphone: {
    title: "Cellphone Repair",
    image: "PICS/service-cellphone.png",
    description:
      "From common phone issues to hardware problems, we provide solutions to keep your device working properly.",
    offered: ["LCD Replacement", "Battery Replacement", "Charging Port Replacement", "Water Damage Repair", "Board Level Repair", "Virus Removal", "Icloud and Google bypass"],
  },
};

function openService(key) {
  const service = services[key];
  document.getElementById("smTitle").textContent = service.title;
  document.getElementById("smDescription").textContent = service.description;

  const list = document.getElementById("smList");
  list.innerHTML = "";
  service.offered.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    list.appendChild(li);
  });

  const imageBox = document.getElementById("smImage");
  imageBox.innerHTML = "";
  const img = document.createElement("img");
  img.src = service.image;
  img.alt = service.title;
  img.dataset.placeholder = "Service Photo";
  imageBox.appendChild(img);
  usePlaceholderIfMissing(img);

  openModal("serviceModal");
}

// Clicking anywhere on a card opens its description popup (same as the Figma prototype)
document.querySelectorAll(".repair-card").forEach((card) => {
  card.addEventListener("click", () => openService(card.dataset.service));
});

/* =====================
   6. Products
====================== */
// HOW TO EDIT THE PRODUCT LIST
// - Each line is: [product name, category, description] (same text as the Figma product popups).
// - Pictures live in PICS/products/ and are named after the product in lowercase with dashes,
//   e.g. "Hiksemi 128gb SSD" -> PICS/products/hiksemi-128gb-ssd.png
//   (anything in brackets is left out, so "Epson Ink 003 (Cyan, ...)" -> epson-ink-003.png).
// - Prices are still "PHP 0.00" like in Figma. To add one, put it in the prices list below.
const categoryNames = {
  storage: "Storage Devices",
  components: "Computer Components",
  peripherals: "Peripherals and Accessories",
  networking: "Networking",
  printers: "Printers & Inks",
  cables: "Cables & Adapters",
  vendo: "Vendo Machines",
  others: "Software & Others",
};

const productList = [
  // Storage Devices (12)
  ["Hiksemi 128gb SSD", "storage", "A 128GB SATA solid state drive for use as a boot drive in an older laptop or desktop. Moving Windows from a hard drive to this SSD cuts startup and program loading times. We can install it and transfer your system as part of our HDD to SSD upgrade service."],
  ["Hiksemi 256gb SSD", "storage", "A 256GB SATA solid state drive with room for Windows, office software and a working set of files. It fits most laptops and desktops that use a standard SATA drive bay. Ask us about installation and data transfer when you buy."],
  ["Hiksemi 512gb SSD", "storage", "A 512GB SATA solid state drive for users who keep large files, games or photo libraries on one drive. It replaces a slower hard drive without changing the rest of your setup. We offer installation and system transfer in store."],
  ["Fanxiang 128gb SSD", "storage", "The Fanxiang S101 in 128GB, a SATA solid state drive suited to a fast, low-cost system drive. A practical upgrade for office PCs and student laptops that still run on a hard drive."],
  ["Fanxiang 256gb SSD", "storage", "The Fanxiang S101 in 256GB, a SATA solid state drive with space for the operating system plus everyday programs and documents. A good middle option for home and office upgrades."],
  ["Fanxiang 512gb SSD", "storage", "The Fanxiang S101 in 512GB, a SATA solid state drive for heavier storage needs such as design files, video projects or a game library. Fits standard SATA bays in laptops and desktops."],
  ["Sandisk 16gb Flashdrive", "storage", "A compact 16GB USB flash drive for documents, school requirements and files you need to bring to a print shop. Small enough to keep on a keychain."],
  ["Transcend 32gb Flashdrive", "storage", "A 32GB USB flash drive from Transcend for moving files between home, school and work computers. A dependable choice for everyday backups of important documents."],
  ["Transcend 64gb Flashdrive", "storage", "A 64GB USB flash drive with room for presentations, photos and larger project folders. Plug it into any USB port and it works without extra software."],
  ["Transcend 128gb Flashdrive", "storage", "A 128GB USB flash drive for users who carry media files, installers or full project backups. The highest capacity flash drive in our current lineup."],
  ["Sandisk SD Card 16gb", "storage", "A 16GB Sandisk memory card for cameras, phones, dashcams and other devices with a card slot. Suitable for photos, recordings and extra phone storage."],
  ["Orico Harddrive Enclosure", "storage", "An Orico USB enclosure that turns a laptop-size hard drive or SSD into a portable external drive. Useful for reusing your old drive as backup storage after an SSD upgrade."],
  // Computer Components (11)
  ["A8 7680/Ramsta A88MP", "components", "A processor and motherboard bundle: the AMD A8-7680 with built-in Radeon graphics, paired with a Ramsta A88MP board. A budget base for office, school and internet cafe PCs that do not need a separate graphics card."],
  ["Ramsta A88 MP Motherboard", "components", "A Ramsta A88MP motherboard for AMD A-series processors. A cost-effective replacement board for existing A-series PCs or the starting point of a basic new build."],
  ["Ryzen 5 5600GT/Asus A520M-K", "components", "A processor and motherboard bundle: the six-core AMD Ryzen 5 5600GT with built-in Radeon graphics on an Asus A520M-K board. Strong enough for office work, multitasking and light gaming, with room to add a graphics card later."],
  ["Asus Prime A520M-K Motherboard", "components", "A micro-ATX Asus Prime A520M-K motherboard for AMD Ryzen processors that use the AM4 socket and DDR4 memory. A reliable board for home and office builds."],
  ["Team Group DDR4 8gb RAM", "components", "An 8GB DDR4 memory module from Team Group. Adding it helps a PC run more browser tabs and programs at once without slowing down. Bring your unit or model number and we will confirm compatibility."],
  ["Kingston Hyper X DDR3 8gb RAM", "components", "An 8GB Kingston HyperX DDR3 memory module for older desktops that use DDR3. An affordable way to extend the life of an existing PC instead of replacing it."],
  ["Inplay GS650", "components", "An Inplay GS650 power supply for desktop builds that need more headroom than a basic unit, such as PCs with a dedicated graphics card. Check your system's total power draw with our staff before buying."],
  ["Inplay 750W", "components", "A 750W Inplay power supply for higher-draw systems, including gaming PCs and workstations with a dedicated graphics card. Gives room for future upgrades."],
  ["Centralized Powersupply 12V-5A", "components", "A 12V 5A centralized power supply that runs several CCTV cameras or other 12V devices from one outlet. Keeps a camera installation tidy and easier to maintain."],
  ["Inplay White Fan", "components", "A white Inplay case fan that improves airflow inside a desktop and helps keep components cool. Matches white and light-themed PC builds."],
  ["Thermal Paste", "components", "Thermal paste applied between the processor and its cooler so heat transfers properly. Replace it during cleaning when a PC or laptop runs hot; we also do this as part of our cleaning service."],
  // Peripherals and Accessories (26)
  ["N Vision 20\" Monitor", "peripherals", "A 20-inch N Vision monitor for basic desktop setups, cashier stations and compact desks. An economical screen for office and school work."],
  ["N Vision 22\" Monitor", "peripherals", "A 22-inch N Vision monitor that gives more screen space for spreadsheets and side-by-side windows. A practical size for most home and office desks."],
  ["N Vision 24\" Monitor", "peripherals", "A 24-inch N Vision monitor for users who want a larger workspace for multitasking, design work or entertainment. Our largest monitor option."],
  ["A4 Tech Combo Keyboard and Mouse", "peripherals", "A matching A4Tech keyboard and mouse set for everyday typing and navigation. A simple way to equip a new PC or replace a worn-out set."],
  ["Logitech Keyboard", "peripherals", "A Logitech keyboard with a comfortable, quiet typing feel for long work and study sessions. From a brand known for long-lasting peripherals."],
  ["Inplay STX200 Keyboard and Mouse", "peripherals", "The Inplay STX200 keyboard and mouse combo, an affordable set for home, school and office computers."],
  ["Inplay STX360 Keyboard and Mouse", "peripherals", "The Inplay STX360 keyboard and mouse combo for everyday computing. A dependable replacement set at an entry-level price."],
  ["Inplay STX240 4in1 White", "peripherals", "The Inplay STX240 4-in-1 set in white. One box covers the basic accessories for a new computer setup."],
  ["Inplay STX540 4in1 Pink", "peripherals", "The Inplay STX540 4-in-1 set in pink. A complete accessory bundle for users who want a coordinated, colorful desk."],
  ["X120Pro Rapoo", "peripherals", "The Rapoo X120Pro wired keyboard and mouse combo, built for daily office and classroom use."],
  ["Micropack", "peripherals", "A Micropack keyboard for everyday typing at home or in the office. A budget-friendly replacement for a damaged or worn keyboard."],
  ["Fantech Booster K513 Mechanical Keyboard", "peripherals", "The Fantech Booster K513, a gaming keyboard listed as mechanical, for players who want quick, responsive key presses. A solid entry point into gaming peripherals."],
  ["Fantech Maxpower MK853 V2", "peripherals", "The Fantech Maxpower MK853 V2 mechanical keyboard for gaming and heavy typing. Built for users who type and play for long hours."],
  ["A4tech Mouse", "peripherals", "An A4Tech optical mouse with an ambidextrous shape for everyday office and home use. Accurate tracking on most desk surfaces."],
  ["Genius Mouse", "peripherals", "A Genius mouse for daily computing. A simple, dependable replacement for a laptop's touchpad or an older mouse."],
  ["Vention Wireless Mouse", "peripherals", "A Vention wireless mouse that keeps the desk free of cables. Well suited to laptop users who work in different places."],
  ["Mousepad", "peripherals", "A standard mousepad that gives your mouse a smooth, consistent surface and protects the desk."],
  ["Extended Mousepad", "peripherals", "An extended mousepad large enough to sit under both keyboard and mouse. Popular with gamers and users who want a tidy desk."],
  ["Inplay MS-246 MSS Speaker", "peripherals", "The Inplay MS-246 compact multimedia speakers. They take little desk space and give clearer sound than built-in laptop or monitor speakers."],
  ["CS006ARGB Computer Speaker", "peripherals", "The CS006ARGB computer speaker with RGB lighting. Adds clearer audio and a lit accent to a gaming or home desk setup."],
  ["EDIFIER Speaker", "peripherals", "An Edifier desktop speaker with fuller sound for music, movies and games. A step up from basic multimedia speakers."],
  ["Headset", "peripherals", "A computer headset with built-in microphone for online classes, video calls and gaming. Lets you talk and listen without disturbing others nearby."],
  ["Essager Sound Card USB Combination", "peripherals", "An Essager USB sound card with a combined headset jack. Plugs into a USB port to add or replace audio output, useful when a PC's audio port is damaged."],
  ["Essager Sound Card USB Separation", "peripherals", "An Essager USB sound card with separate microphone and headphone jacks. Fits headsets and microphones that use two separate plugs."],
  ["Inplay Web Camera 1080P", "peripherals", "The Inplay 1080p webcam for online classes, meetings and video calls. Clips onto a monitor or laptop screen and connects through USB."],
  ["Rapoo Web Camera 2K HD", "peripherals", "The Rapoo 2K webcam for sharper video in professional meetings, online teaching and content recording. A clear upgrade over most built-in laptop cameras."],
  // Networking (28)
  ["Tp Link WR840N Router", "networking", "The TP-Link TL-WR840N, a 300Mbps wireless N router for small homes and stores. Covers browsing, email and streaming for a few connected devices."],
  ["Tp Link Archer A5 AC1200 Dual Band", "networking", "The TP-Link Archer A5, an AC1200 dual band router that splits devices between 2.4GHz and 5GHz for less congestion. Suited to homes with several phones, laptops and smart TVs online at once."],
  ["Tp Link Archer AX12 Wifi 6 Router", "networking", "The TP-Link Archer AX12 Wi-Fi 6 router for busy households and small offices. Handles many connected devices more efficiently than older Wi-Fi standards."],
  ["Tp Link OMADA EAP110", "networking", "The TP-Link Omada EAP110 ceiling-mount access point for offices, schools and shops. Extends Wi-Fi coverage and can be managed together with other Omada units."],
  ["Comfast Outdoor 314N", "networking", "The Comfast 314N outdoor wireless unit for bringing a connection across a yard or between buildings. Built for mounting outside."],
  ["Comfast Outdoor 1200Mbps CF EW-82", "networking", "The Comfast CF-EW82 outdoor wireless unit, rated at 1200Mbps, for wider coverage in open areas such as resorts, farms and Piso Wi-Fi sites."],
  ["Comfast Outdoor 300Mbps CF EW-71", "networking", "The Comfast CF-EW71 outdoor wireless unit, rated at 300Mbps. An affordable option for extending Wi-Fi to an outdoor area."],
  ["Tp link 5 Port Gigabit Plastic", "networking", "A TP-Link 5-port gigabit switch in a plastic casing. Adds wired ports for PCs, consoles and smart TVs with no setup required."],
  ["Tp link 5 Port Gigabit", "networking", "A TP-Link 5-port gigabit switch for expanding a home or office network. Plug-and-play, with gigabit speed on every port."],
  ["Tp link 8 Port Gigabit Metal", "networking", "A TP-Link 8-port gigabit switch in a metal casing for offices and computer shops that need more wired connections and a sturdier build."],
  ["Tp link 8 Port Gigabit TL SG1008", "networking", "The TP-Link TL-SG1008, an 8-port gigabit switch for small offices, classrooms and internet cafes."],
  ["Mecrusys 5 Port Hub", "networking", "A Mecrusys 5-port network hub for connecting a few wired devices to one internet line at low cost."],
  ["Mecrusys 8 Port Hub", "networking", "A Mecrusys 8-port network hub for small setups with more wired devices, such as a home office or small shop."],
  ["Vention Wifi Receiver", "networking", "A Vention USB Wi-Fi receiver that adds wireless internet to a desktop without built-in Wi-Fi, or replaces a laptop's faulty Wi-Fi card."],
  ["Vention USB Wifi Adapter", "networking", "A compact Vention USB Wi-Fi adapter for desktops and laptops. Plug it in and connect to wireless networks without running cables."],
  ["Vention USB Bluetooth Adapter", "networking", "A Vention USB Bluetooth adapter that lets a PC pair with wireless headsets, speakers, mice and keyboards."],
  ["Ugreen USB to Lan", "networking", "A Ugreen USB to Ethernet adapter for laptops without a LAN port. Gives a wired connection when Wi-Fi is weak or unstable."],
  ["UMAL UTP Cable Cat 6 Indoor", "networking", "UMAL Cat 6 UTP cable for indoor network runs inside homes, offices and shops. Sold for custom lengths."],
  ["Comlink UTP Cable Cat 6 Outdoor/Box", "networking", "Comlink Cat 6 UTP cable rated for outdoor runs, available by the box for full installations. Suited to connections between buildings and to outdoor access points."],
  ["Ugreen Cat 6 Cable", "networking", "A ready-made Ugreen Cat 6 patch cable with connectors already attached. Connect a PC, console or TV straight to a router or switch."],
  ["Lan to Lan Cable", "networking", "A ready-to-use Ethernet cable for connecting a computer to a router or switch. A wired link gives a steadier connection for gaming and large downloads."],
  ["Fiber Cable", "networking", "Fiber optic cable for fiber internet connections and long network runs."],
  ["Fiber Optic Mediaconverter", "networking", "A fiber optic media converter that connects a fiber line to standard Ethernet equipment such as routers and switches."],
  ["Sc Butterfly Connector", "networking", "An SC fast connector, also called a butterfly connector, used to terminate fiber drop cables during installation and repair."],
  ["RJ45", "networking", "RJ45 connectors for terminating UTP network cables. Sold for technicians and DIY installations."],
  ["Network Cable Tester", "networking", "A network cable tester that checks each wire in a LAN cable and shows faults before or after installation."],
  ["Crimping Tools", "networking", "A crimping tool for attaching RJ45 connectors to network cables. A basic tool for anyone installing or repairing LAN cabling."],
  ["Ugreen Crimping Tools", "networking", "A Ugreen crimping tool for cleaner, more consistent RJ45 terminations. Suited to technicians who crimp cables regularly."],
  // Printers & Inks (9)
  ["Epson L121", "printers", "The Epson L121, a print-only ink tank printer for homes and small offices. Refillable tanks keep the cost per page low for school and office documents. It uses Epson 664 ink."],
  ["Epson L3210", "printers", "The Epson L3210, an ink tank printer that prints, scans and copies. A practical all-in-one for home businesses, students and small offices. It uses Epson 003 ink."],
  ["Epson L5290", "printers", "The Epson L5290, an ink tank printer that prints, scans, copies and faxes, with an automatic document feeder and Wi-Fi. Built for small offices that handle multi-page documents. It uses Epson 003 ink."],
  ["Epson Ink 003 (Cyan, Magenta, Yellow, Black)", "printers", "Genuine Epson 003 ink bottles in cyan, magenta, yellow and black for Epson ink tank printers that use the 003 series, including the L3210 and L5290."],
  ["Epson Ink 664 (Cyan, Magenta, Yellow, Black)", "printers", "Genuine Epson 664 ink bottles in cyan, magenta, yellow and black for Epson ink tank printers that use the 664 series, including the L121."],
  ["Brother Ink BT6000BK", "printers", "Brother BT6000BK black ink for Brother ink tank printers that use this bottle. Bring your printer's model number and we will confirm the match."],
  ["Brother Ink BTD60BK", "printers", "Brother BTD60BK black ink for newer Brother ink tank models that use the D60 bottle. Check your printer's model before buying."],
  ["Brother Ink BT5000 (Cyan, Magenta, Yellow)", "printers", "Brother BT5000 color ink in cyan, magenta and yellow. Usually paired with BT6000BK black in Brother ink tank printers."],
  ["Universal Ink (Black, Cyan, Magenta, Yellow)", "printers", "Universal refill ink in black, cyan, magenta and yellow for many ink tank and continuous ink system printers. A lower-cost option for high-volume printing; ask us whether it suits your printer."],
  // Cables & Adapters (15)
  ["HDMI Cable", "cables", "HDMI cables in 1.5, 3, 5, 10 and 15 meter lengths for connecting laptops, PCs and media boxes to TVs, monitors and projectors. Longer lengths suit classrooms, function rooms and wall-mounted TVs."],
  ["Vention HDMI Splitter 1 in 2 Out", "cables", "A Vention HDMI splitter that sends one HDMI source to two displays at the same time. Useful for store displays, presentations and duplicate monitors."],
  ["Vention HDMI Coupler Adapter", "cables", "A Vention HDMI coupler that joins two HDMI cables into one longer run when a single cable is too short."],
  ["Vention HDMI to VGA Adapter", "cables", "A Vention adapter that connects an HDMI laptop or PC to a VGA monitor or projector. Common for older classroom and office projectors."],
  ["Vention Display Port to HDMI Cable", "cables", "A Vention cable that connects a DisplayPort output on a PC or graphics card to an HDMI monitor or TV."],
  ["Vention VGA to VGA Cable", "cables", "A Vention VGA cable for connecting older PCs to VGA monitors and projectors."],
  ["HDTV to VGA Adapter", "cables", "An adapter that converts an HDMI output to VGA so newer devices can use older monitors and projectors."],
  ["Display Port to HDMI Adapter", "cables", "A compact adapter that lets a DisplayPort output connect to an HDMI cable and display."],
  ["USB to Type C Cable", "cables", "A USB-A to USB-C cable for charging and syncing phones, tablets and other Type C devices."],
  ["Ugreen Type C to Type C Cable", "cables", "A Ugreen USB-C to USB-C cable for charging and data transfer between newer phones, laptops and chargers."],
  ["Vention USB to Type C Cable", "cables", "A Vention USB-A to USB-C cable for charging and file transfer with Type C phones and accessories."],
  ["Vention USB to Micro Cable 0.5m", "cables", "A 0.5 meter Vention USB to Micro USB cable for older phones, power banks and accessories. The short length keeps desks and bags tidy."],
  ["Sata Cable", "cables", "A SATA data cable for connecting hard drives, SSDs and optical drives to a desktop motherboard."],
  ["USB Hub 4 Ports High Speed", "cables", "A 4-port USB hub that adds extra USB ports to a laptop or desktop for flash drives, a mouse and other accessories."],
  ["Orico USB Hub with Card Reader", "cables", "An Orico USB hub with a built-in memory card reader. Adds USB ports and lets you copy photos straight from SD and microSD cards."],
  // Vendo Machines (6)
  ["Pisowifi Vendo Machine", "vendo", "A coin-operated Piso Wi-Fi machine that sells internet time to customers who insert coins. A small business add-on for sari-sari stores, eateries and boarding houses. We can help with setup and connection."],
  ["Allan Timer", "vendo", "An Allan coin timer board that turns coins into run time for a connected device. Used in Piso Wi-Fi machines, PC rentals and other coin-operated setups."],
  ["Allan Water Timer", "vendo", "An Allan coin timer configured for water vending, so each coin dispenses a set amount from a refilling station."],
  ["Comlock", "vendo", "A lock for a vendo machine's coin box and internal compartment. Helps protect collections and hardware from tampering."],
  ["Cage", "vendo", "A steel cage enclosure for vendo machines placed outdoors or in open areas. Protects the unit from theft and damage."],
  ["F Clamp", "vendo", "A steel F clamp used during installation to hold enclosures, brackets or antenna mounts in place."],
  // Software & Others (7)
  ["Microsoft 365 License", "others", "A Microsoft 365 license for Word, Excel, PowerPoint, Outlook and OneDrive cloud storage. Suited to students, home users and small offices that need the full Office apps. Ask us about activation when you buy."],
  ["Tapo C210 Wifi Camera", "others", "The Tapo C210, an indoor Wi-Fi security camera with pan and tilt that you view from the Tapo app on your phone. Suited to homes, stores and small offices."],
  ["Ugreen 18W USB Quick Charger", "others", "An 18W Ugreen USB wall charger for faster charging of compatible phones and accessories."],
  ["Essager Travel Charger 5V 2A", "others", "A compact Essager 5V 2A USB charger for phones, earphones and other small devices. Easy to carry when traveling."],
  ["Orico Electronic Accessories Organizer", "others", "An Orico organizer bag with compartments for chargers, cables, flash drives and other small accessories."],
  ["Orico Cable Organizer", "others", "An Orico cable organizer that keeps cords and chargers neat on a desk or in a bag."],
  ["Laptop Pouch", "others", "A padded laptop pouch that protects your laptop from scratches and bumps when you carry it in a bag."],
];

// PLACEHOLDER prices, e.g. "Hiksemi 128gb SSD": "PHP 1,200.00"
const prices = {};

// The products shown first under "All" (same order as the Figma "All" page)
const featured = ["Pisowifi Vendo Machine", "Tp Link WR840N Router", "Hiksemi 512gb SSD", 'N Vision 24" Monitor', "A4tech Mouse"];

// "Hiksemi 128gb SSD" -> "hiksemi-128gb-ssd"
function toFileName(name) {
  return name
    .replace(/\s*\(.*\)$/, "") // drop "(Cyan, Magenta, ...)"
    .toLowerCase()
    .replace(/"/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const products = productList.map(([name, category, description]) => ({
  name,
  category,
  description,
  image: `${toFileName(name)}.png`,
  price: prices[name] || "PHP 0.00",
}));

// How many cards show before "Show more" (same as the Figma pages):
// desktop 16 (4 columns), tablet 15 (3 columns), phone 6 (1 column)
const phoneScreen = window.matchMedia("(max-width: 640px)");
const tabletScreen = window.matchMedia("(max-width: 1100px)");

function pageSize() {
  if (phoneScreen.matches) return 6;
  if (tabletScreen.matches) return 15;
  return 16;
}

const productGrid = document.getElementById("productGrid");
const chips = document.querySelectorAll(".chip");
const showMoreBtn = document.getElementById("showMore");
const productCount = document.getElementById("productCount");

let currentCategory = "all";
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
  const nextBatch = currentList.slice(shownCount, shownCount + pageSize());
  nextBatch.forEach((product) => productGrid.appendChild(makeProductCard(product)));
  shownCount += nextBatch.length;

  productCount.textContent = `Showing ${shownCount} of ${currentList.length} products`;
  showMoreBtn.hidden = shownCount >= currentList.length;
}

// "All" starts with the featured products, then everything else
const allProducts = [
  ...featured.map((name) => products.find((p) => p.name === name)),
  ...products.filter((p) => !featured.includes(p.name)),
];

function showProducts(category) {
  currentCategory = category;
  currentList = category === "all" ? allProducts : products.filter((p) => p.category === category);
  shownCount = 0;
  productGrid.innerHTML = "";
  renderMore();
}

showMoreBtn.addEventListener("click", renderMore);

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => {
      c.classList.toggle("active", c === chip);
      c.setAttribute("aria-pressed", c === chip);
    });
    showProducts(chip.dataset.filter);
  });
});

// Switching between phone / tablet / desktop size starts the list again with the right amount
phoneScreen.addEventListener("change", () => showProducts(currentCategory));
tabletScreen.addEventListener("change", () => showProducts(currentCategory));

showProducts("all");

// Product details popup (Figma "Product Details")
function openProduct(product) {
  document.getElementById("pmName").textContent = product.name;
  document.getElementById("pmPrice").textContent = product.price;
  document.getElementById("pmCategory").textContent = categoryNames[product.category];
  document.getElementById("pmDescription").textContent = product.description;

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
    const openPopup = document.querySelector(".modal-overlay.open"); // e.g. the service details
    if (openPopup) closeModal(openPopup);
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
      : "Please enter a valid mobile number (e.g. 0912 345 6789).",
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
