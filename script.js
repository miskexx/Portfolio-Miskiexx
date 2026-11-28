// ===== Work: svislý scroll -> posun karet do strany =====

const work = document.querySelector(".work");
const track = document.querySelector(".work-track");

// Telefon nebo velmi nízké okno: místo scrollu se karty posouvají prstem (musí sedět s work.css)
function isMobile() {
  return window.innerWidth <= 760 || window.innerHeight < 520;
}

// Sekce Work je tak vysoká, aby se dalo scrollovat přes všechny karty
function setWorkHeight() {
  if (isMobile()) {
    work.style.height = "";
    track.style.transform = "";
    return;
  }

  const distance = track.scrollWidth - window.innerWidth;
  work.style.height = (distance + window.innerHeight) + "px";
  moveTrack();
}

// Podle toho, kolik už jsi odscrollovala, posune karty doleva
function moveTrack() {
  if (isMobile()) return;

  const distance = track.scrollWidth - window.innerWidth;
  const scrolled = -work.getBoundingClientRect().top;
  const progress = Math.min(Math.max(scrolled / (work.offsetHeight - window.innerHeight), 0), 1);

  track.style.transform = "translateX(" + (-progress * distance) + "px)";
}

window.addEventListener("scroll", moveTrack, { passive: true });
window.addEventListener("resize", setWorkHeight);
window.addEventListener("load", setWorkHeight);
setWorkHeight();