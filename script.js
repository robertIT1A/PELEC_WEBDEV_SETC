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
