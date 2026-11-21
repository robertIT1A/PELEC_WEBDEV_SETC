/* ===================== 
    nav
====================== */
const navItems = document.querySelectorAll('.nav_item');

navItems.forEach(nav => {
  nav.addEventListener('click', function() {
    navItems.forEach(item => item.classList.remove('active'));
    nav.classList.add('active');
  });
});


// para sa scroll
const view = {
  root: null, 
  threshold: 0.06,
};

const to_see = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      // to get thr id ng section kung saan ka nandun
      const id = entry.target.getAttribute("id");

      // Remove 'active' 
      navItems.forEach((link) => {
        link.classList.remove("active");
        
        // kapag same id kukulay
        if (link.getAttribute("href") === `#${id}`) {
          link.classList.add("active");
        }
      });
    }
  });
}, view);



/* ===================== 
    Smooth Transition
====================== */
const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                console.log(entry.target)//para magprint sa console
                entry.target.classList.add("show")//para lumabas
            }else{
              entry.target.classList.remove("show");//para umalis ulit pag baba
            }
        })
    }, {
      threshold: 0.01,
      rootMargin: '0px 0px -50px 0px'
    });
    const animatedElements = document.querySelectorAll('.fade-in, .scale-in, .slide-in-left, .slide-in-right');
    animatedElements.forEach(el => observer.observe(el));











// carousel

const scene = document.getElementById("carouselScene");
const spinner = document.getElementById("carouselSpinner");
const cards = document.querySelectorAll(".card");

const totalCards = cards.length;
const stepAngle = 360 / totalCards; // 60deg per card

let currentRotation = 0;
let isDragging = false;
let startX = 0;
let lastX = 0;
let dragDistance = 0;
let velocity = 0;

function updateCarousel() {
  spinner.style.transform = `rotateY(${currentRotation}deg)`;

  // Determine which card is currently facing the front
  const activeIndex =
    ((Math.round(-currentRotation / stepAngle) % totalCards) + totalCards) %
    totalCards;

  cards.forEach((card, index) => {
    card.classList.toggle("active", index === activeIndex);
  });
}

// Start mouse or touch drag
scene.addEventListener("pointerdown", (e) => {
  if (e.target.closest(".card-arrow")) return; // Don't hijack arrow button clicks
  isDragging = true;
  startX = e.clientX;
  lastX = e.clientX;
  dragDistance = 0;
  velocity = 0;
  scene.classList.add("dragging");
  scene.setPointerCapture(e.pointerId);
});

// Spin while dragging sideways
scene.addEventListener("pointermove", (e) => {
  if (!isDragging) return;
  const deltaX = e.clientX - lastX;
  lastX = e.clientX;
  dragDistance += Math.abs(deltaX);
  velocity = deltaX;

  currentRotation += deltaX * 0.35; // Adjust multiplier for spin sensitivity
  updateCarousel();
});

// Release drag and snap smoothly to the nearest card
function endDrag() {
  if (!isDragging) return;
  isDragging = false;
  scene.classList.remove("dragging");

  // Apply light flick momentum and snap to the closest 60deg increment
  const projectedRotation = currentRotation + velocity * 2.5;
  currentRotation = Math.round(projectedRotation / stepAngle) * stepAngle;
  updateCarousel();
}

scene.addEventListener("pointerup", endDrag);
scene.addEventListener("pointercancel", endDrag);

// Click any card to spin it to the front, or click the arrow to advance
cards.forEach((card, index) => {
  card.addEventListener("click", () => {
    if (dragDistance > 6) return; // Ignore click if the user was dragging

    const currentIndex =
      ((Math.round(-currentRotation / stepAngle) % totalCards) + totalCards) %
      totalCards;
    let diff = index - currentIndex;

    // Take the shortest rotational path
    if (diff > totalCards / 2) diff -= totalCards;
    if (diff < -totalCards / 2) diff += totalCards;

    currentRotation -= diff * stepAngle;
    updateCarousel();
  });

  const arrowBtn = card.querySelector(".card-arrow");
  arrowBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    currentRotation -= stepAngle;
    updateCarousel();
  });
});

updateCarousel();
