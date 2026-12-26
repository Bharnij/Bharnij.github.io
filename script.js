/* =========================================
   COPYRIGHT YEAR
   ========================================= */

const year = document.querySelector("#year");

if (year) {
  year.textContent = new Date().getFullYear();
}


/* =========================================
   TYPEWRITER ANIMATION
   ========================================= */


const typewriterText = document.querySelector(".typewriter-text");

if (typewriterText) {
  const name = "Bharnij";

  let index = 0;

  typewriterText.textContent = "";

  function typeCharacter() {
    if (index >= name.length) return;

    typewriterText.textContent += name[index];
    index++;

    if (index < name.length) {
      setTimeout(typeCharacter, 260);
    }
  }

  setTimeout(typeCharacter, 600);
}


/* =========================================
   CONTACT REDIRECT ARROW
   ========================================= */

(() => {
  const contactArrow = document.querySelector(".contact-focus-arrow");

  if (!contactArrow) {
    return;
  }

  function triggerContactArrow() {
    contactArrow.classList.remove("is-blinking");
    void contactArrow.offsetWidth;
    contactArrow.classList.add("is-blinking");
  }

  contactArrow.addEventListener("animationend", () => {
    contactArrow.classList.remove("is-blinking");
  });

  if (window.location.hash === "#contact") {
    setTimeout(triggerContactArrow, 150);
  }

  window.addEventListener("hashchange", () => {
    if (window.location.hash === "#contact") {
      triggerContactArrow();
    }
  });

  document.querySelectorAll('a[href$="#contact"]').forEach(link => {
    link.addEventListener("click", () => {
      if (window.location.hash === "#contact") {
        triggerContactArrow();
      }
    });
  });
})();


/* =========================================
   GLOBAL PIXEL CURSOR TRAIL
   ========================================= */

(() => {

  const finePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  );

  if (!finePointer.matches) {
    return;
  }

  const canvas = document.createElement("canvas");

  canvas.className = "pixel-cursor-canvas";
  canvas.setAttribute("aria-hidden", "true");

  document.body.appendChild(canvas);

  const ctx = canvas.getContext("2d");

  if (!ctx) {
    canvas.remove();
    return;
  }


  /* ---------------------------------------
     PIXEL TRAIL SETTINGS
     --------------------------------------- */

  const PIXEL_COLOR = "#171717";

  const PIXEL_SPACING = 30;

  const PIXEL_LIFETIME = 190;

  const MIN_SIZE = 8;
  const MAX_SIZE = 10;

  const MAX_PIXELS = 50;


  /* ---------------------------------------
     CANVAS SETUP
     --------------------------------------- */

  let width = window.innerWidth;
  let height = window.innerHeight;

  let dpr = Math.min(
    window.devicePixelRatio || 1,
    2
  );

  let pixels = [];
  let previousPosition = null;
  let distanceSinceLastPixel = 0;
  let animationFrame = null;


  function resizeCanvas() {

    width = window.innerWidth;
    height = window.innerHeight;

    dpr = Math.min(
      window.devicePixelRatio || 1,
      2
    );

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.imageSmoothingEnabled = false;

  }

  resizeCanvas();


  /* ---------------------------------------
     CREATE PIXELS
     --------------------------------------- */

  function createPixel(x, y, now) {

    if (pixels.length >= MAX_PIXELS) {
      pixels.shift();
    }

    const size =
      MIN_SIZE +
      Math.floor(Math.random() * (
        MAX_SIZE - MIN_SIZE + 1
      ));

    pixels.push({

      x: x + (Math.random() - 0.5) * 5,
      y: y + (Math.random() - 0.5) * 5,

      size,

      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,

      created: now,

      lifetime: PIXEL_LIFETIME *
        (0.8 + Math.random() * 0.4)

    });

  }


  /* ---------------------------------------
     TRACK MOUSE MOVEMENT
     --------------------------------------- */

  function handleMouseMove(event) {

    const x = event.clientX;
    const y = event.clientY;

    const now = performance.now();

    if (!previousPosition) {

      previousPosition = { x, y };

      createPixel(x, y, now);

      if (!animationFrame) {
        animationFrame = requestAnimationFrame(drawPixels);
      }

      return;

    }

    const dx = x - previousPosition.x;
    const dy = y - previousPosition.y;

    const distance = Math.hypot(dx, dy);

    if (distance === 0) {
      return;
    }

    const totalDistance = distanceSinceLastPixel + distance;

    const pixelCount = Math.floor(
      totalDistance / PIXEL_SPACING
    );

    for (let i = 1; i <= pixelCount; i++) {

      const distanceAlongPath =
        PIXEL_SPACING -
        distanceSinceLastPixel +
        (i - 1) * PIXEL_SPACING;

      const progress = Math.min(
        1,
        distanceAlongPath / distance
      );

      const px = previousPosition.x + dx * progress;
      const py = previousPosition.y + dy * progress;

      createPixel(px, py, now);

    }

    distanceSinceLastPixel =
      totalDistance % PIXEL_SPACING;

    previousPosition = { x, y };

    if (pixels.length > 0 && !animationFrame) {
      animationFrame = requestAnimationFrame(drawPixels);
    }

  }


  /* ---------------------------------------
     DRAW AND FADE PIXELS
     --------------------------------------- */

  function drawPixels(timestamp) {

    ctx.clearRect(0, 0, width, height);

    pixels = pixels.filter(pixel => {
      return timestamp - pixel.created < pixel.lifetime;
    });

    for (const pixel of pixels) {

      const age = timestamp - pixel.created;

      const opacity = Math.max(
        0,
        1 - age / pixel.lifetime
      );

      pixel.x += pixel.vx;
      pixel.y += pixel.vy;

      pixel.vx *= 0.985;
      pixel.vy *= 0.985;

      ctx.globalAlpha = opacity;
      ctx.fillStyle = PIXEL_COLOR;

      ctx.fillRect(
        Math.round(pixel.x),
        Math.round(pixel.y),
        pixel.size,
        pixel.size
      );

    }

    ctx.globalAlpha = 1;

    if (pixels.length > 0) {

      animationFrame = requestAnimationFrame(drawPixels);

    } else {

      animationFrame = null;

      ctx.clearRect(0, 0, width, height);

    }

  }


  /* ---------------------------------------
     EVENT LISTENERS
     --------------------------------------- */

  window.addEventListener(
    "mousemove",
    handleMouseMove,
    { passive: true }
  );

  window.addEventListener("resize", resizeCanvas);

  window.addEventListener("blur", () => {

    previousPosition = null;
    distanceSinceLastPixel = 0;
    pixels = [];

    if (animationFrame) {
      cancelAnimationFrame(animationFrame);
      animationFrame = null;
    }

    ctx.clearRect(0, 0, width, height);

  });

})();


/* =========================================
   WORKS IMAGE LIGHTBOX
   ========================================= */

(() => {

  const frames = document.querySelectorAll(".works .work-frame");

  if (!frames.length) {
    return;
  }

  const overlay = document.createElement("div");
  overlay.className = "work-lightbox";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.hidden = true;

  const closeBtn = document.createElement("button");
  closeBtn.className = "work-lightbox-close";
  closeBtn.type = "button";
  closeBtn.setAttribute("aria-label", "Close image preview");
  closeBtn.textContent = "×";

  const fullImg = document.createElement("img");
  fullImg.alt = "";

  const caption = document.createElement("div");
  caption.className = "work-lightbox-caption";

  overlay.append(closeBtn, fullImg, caption);
  document.body.appendChild(overlay);

  function closeLightbox() {
    overlay.hidden = true;
    fullImg.src = "";
  }

  frames.forEach(frame => {
    frame.addEventListener("click", () => {
      const img = frame.querySelector("img");
      if (!img) return;
      const figure = frame.closest("figure");
      const figCaption = figure ? figure.querySelector("figcaption") : null;
      fullImg.src = img.src;
      fullImg.alt = img.alt || "";
      caption.textContent = figCaption ? figCaption.textContent : (img.alt || "");
      overlay.hidden = false;
    });
  });

  closeBtn.addEventListener("click", closeLightbox);

  overlay.addEventListener("click", event => {
    if (event.target === overlay) {
      closeLightbox();
    }
  });

  window.addEventListener("keydown", event => {
    if (event.key === "Escape" && !overlay.hidden) {
      closeLightbox();
    }
  });

})();