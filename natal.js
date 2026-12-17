
/*!
 * Christmas Falling Animation
 * Based on Falling Snow by Kirupa
 * Christmas Edition
 */

(function () {
  "use strict";

  const defaults = {
    count: 50,

    // Mode: circle, flake, image, christmas
    shape: "christmas",

    // Gambar Natal
    images: [
      "https://raw.githubusercontent.com/adutkiduls/cloaking/refs/heads/main/santa.png",
      "https://raw.githubusercontent.com/adutkiduls/cloaking/refs/heads/main/tree.png",
      "https://raw.githubusercontent.com/adutkiduls/cloaking/refs/heads/main/gift.png",
      "https://raw.githubusercontent.com/adutkiduls/cloaking/refs/heads/main/gift2.png"
    ],

    image: "",
    color: "#ffffff",

    size: 45,
    minSize: 25,
    maxSize: 65,

    speed: 1,
    sway: 2,

    opacity: 0.95,
    randomOpacity: true,

    container: null,
    button: false,
    zIndex: 1000
  };

  const frameDuration = 1000 / 60;

  const flakeShape =
    '<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">' +
    '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9.2 3.5L12 5.8l2.8-2.3M9.2 20.5l2.8-2.3 2.8 2.3M3.2 10.1l3.4-1.2-.6-3.5M3.2 13.9l3.4 1.2-.6 3.5M20.8 10.1l-3.4-1.2.6-3.5M20.8 13.9l-3.4 1.2.6 3.5"/>' +
    '</svg>';

  // =====================================
  // SNOWFLAKE CLASS
  // =====================================

  class Snowflake {

    constructor(element, speed, xPos, yPos, opacity, randomOpacity) {

      this.element = element;
      this.speed = speed;
      this.xPos = xPos;
      this.yPos = yPos;

      this.counter = Math.random() * 100;
      this.sign = Math.random() < 0.5 ? 1 : -1;

      this.scale = 1;

      this.element.style.opacity = randomOpacity
        ? opacity * (0.1 + Math.random()) / 1.1
        : opacity;
    }

    update(delta, sway, height) {

      this.counter += (this.speed / 5000) * delta;

      this.xPos +=
        (sway * this.sign * this.speed *
        Math.cos(this.counter) * delta) / 40;

      this.yPos +=
        (Math.sin(this.counter) / 40 + this.speed / 30) * delta;

      this.scale =
        0.5 + Math.abs((10 * Math.cos(this.counter)) / 20);

      this.element.style.transform =
        `translate3d(${Math.round(this.xPos)}px, ${Math.round(this.yPos)}px, 0) scale(${this.scale})`;

      if (this.yPos > height) {
        this.yPos = -80;
        this.xPos = Math.random() * window.innerWidth;
      }
    }
  }

  // =====================================
  // HELPER FUNCTIONS
  // =====================================

  function getPosition(offset, size) {
    return Math.round(
      -offset + Math.random() * (size + 2 * offset)
    );
  }

  function toNumber(value, fallback, min, max) {

    const number = Number(value);

    if (
      value === "" ||
      value === null ||
      value === undefined ||
      !Number.isFinite(number)
    ) {
      return fallback;
    }

    return Math.min(max, Math.max(min, number));
  }

  function readSettings(options) {

    const settings = Object.assign({}, defaults, options);

    settings.count = Math.round(
      toNumber(settings.count, defaults.count, 0, 2000)
    );

    settings.size = toNumber(
      settings.size, defaults.size, 1, 200
    );

    settings.minSize = toNumber(
      settings.minSize, defaults.minSize, 1, 200
    );

    settings.maxSize = toNumber(
      settings.maxSize, defaults.maxSize, 1, 200
    );

    settings.speed = toNumber(
      settings.speed, defaults.speed, 0, 20
    );

    settings.sway = toNumber(
      settings.sway, defaults.sway, 0, 20
    );

    settings.opacity = toNumber(
      settings.opacity, defaults.opacity, 0, 1
    );

    settings.zIndex = Math.round(
      toNumber(settings.zIndex, defaults.zIndex, -2147483647, 2147483647)
    );

    settings.randomOpacity = settings.randomOpacity !== false;

    settings.button =
      settings.button === true ||
      settings.button === "true" ||
      settings.button === "";

    if (!["circle", "flake", "image", "christmas"].includes(settings.shape)) {
      settings.shape = defaults.shape;
    }

    if (!Array.isArray(settings.images)) {
      settings.images = [];
    }

    if (settings.minSize > settings.maxSize) {
      const temp = settings.minSize;
      settings.minSize = settings.maxSize;
      settings.maxSize = temp;
    }

    return settings;
  }

  // =====================================
  // CREATE FALLING ELEMENT
  // =====================================

  function createSnowflakeElement(settings) {

    let element;

    if (
      settings.shape === "image" ||
      settings.shape === "christmas"
    ) {

      element = document.createElement("img");

      const images = settings.images;

      let selectedImage = settings.image;

      if (images.length > 0) {

        selectedImage =
          images[Math.floor(Math.random() * images.length)];
      }

      element.src = selectedImage;

      element.alt = "";
      element.draggable = false;

      element.style.height = "auto";
      element.style.objectFit = "contain";

    } else {

      element = document.createElement("span");

      if (settings.shape === "flake") {

        element.innerHTML = flakeShape;
        element.style.color = settings.color;

      } else {

        element.style.borderRadius = "50%";
        element.style.backgroundColor = settings.color;
      }
    }

    const imageSize =
      settings.shape === "christmas" ||
      settings.shape === "image"
        ? settings.minSize +
          Math.random() * (settings.maxSize - settings.minSize)
        : settings.size;

    element.style.cssText +=
      "position:absolute;" +
      "left:0;" +
      "top:0;" +
      "display:block;" +
      "margin:0;" +
      "width:" + imageSize + "px;" +
      "height:" + (
        settings.shape === "circle" ||
        settings.shape === "flake"
          ? imageSize + "px;"
          : "auto;"
      ) +
      "will-change:transform;" +
      "pointer-events:none;" +
      "user-select:none;";

    return element;
  }

  // =====================================
  // MAIN ANIMATION
  // =====================================

  function fallingSnow(options) {

    const settings = readSettings(options || {});

    const pageWide = !settings.container;

    const host = pageWide
      ? document.body
      : (
          typeof settings.container === "string"
            ? document.querySelector(settings.container)
            : settings.container
        );

    if (!host) {
      throw new Error(
        "fallingSnow: container tidak ditemukan"
      );
    }

    // Animation layer
    const layer = document.createElement("div");

    layer.setAttribute("aria-hidden", "true");
    layer.className = "falling-snow";

    layer.style.cssText =
      "position:" + (pageWide ? "fixed" : "absolute") + ";" +
      "inset:0;" +
      "overflow:hidden;" +
      "pointer-events:none;" +
      "user-select:none;" +
      "z-index:" + settings.zIndex + ";";

    if (!pageWide && getComputedStyle(host).position === "static") {
      host.style.position = "relative";
    }

    host.appendChild(layer);

    let width = layer.clientWidth;
    let height = layer.clientHeight;

    let resetPosition = false;
    let animationID = null;
    let previousTime;

    let enabled = true;
    let destroyed = false;

    const reduceMotionQuery =
      window.matchMedia("(prefers-reduced-motion: reduce)");

    // =====================================
    // CREATE CHRISTMAS OBJECTS
    // =====================================

    const snowflakes = [];

    for (let i = 0; i < settings.count; i++) {

      const element = createSnowflakeElement(settings);

      layer.appendChild(element);

      const snowflake = new Snowflake(
        element,
        5 + Math.random() * 40,
        getPosition(50, width),
        getPosition(50, height),
        settings.opacity,
        settings.randomOpacity
      );

      snowflakes.push(snowflake);
    }

    // =====================================
    // OPTIONAL CONTROL BUTTON
    // =====================================

    let button = null;

    if (settings.button) {

      button = document.createElement("button");

      button.type = "button";
      button.className = "falling-snow-button";

      button.style.cssText =
        "position:" + (pageWide ? "fixed" : "absolute") + ";" +
        "right:12px;" +
        "bottom:12px;" +
        "z-index:" + (settings.zIndex + 1) + ";" +
        "font:600 14px system-ui;" +
        "color:#1e2933;" +
        "background:#ffffff;" +
        "border:2px solid #1e2933;" +
        "border-radius:8px;" +
        "padding:8px 12px;" +
        "cursor:pointer;";

      button.addEventListener("click", toggle);

      host.appendChild(button);
    }

    // =====================================
    // ANIMATION LOOP
    // =====================================

    function moveSnowflakes(currentTime) {

      if (previousTime === undefined) {
        previousTime = currentTime;
      }

      const delta =
        Math.min(
          (currentTime - previousTime) / frameDuration,
          3
        ) * settings.speed;

      previousTime = currentTime;

      if (resetPosition) {

        width = layer.clientWidth;
        height = layer.clientHeight;

        for (const snowflake of snowflakes) {

          snowflake.xPos = getPosition(50, width);
          snowflake.yPos = getPosition(50, height);
        }

        resetPosition = false;
      }

      for (const snowflake of snowflakes) {

        snowflake.update(
          delta,
          settings.sway,
          height
        );
      }

      animationID = requestAnimationFrame(moveSnowflakes);
    }

    // =====================================
    // ANIMATION CONTROL
    // =====================================

    function updateAnimationState() {

      const visible =
        enabled && !reduceMotionQuery.matches;

      layer.style.display =
        visible ? "block" : "none";

      if (button) {

        button.hidden = reduceMotionQuery.matches;

        button.textContent =
          enabled ? "Stop Animation" : "Start Animation";

        button.setAttribute(
          "aria-pressed",
          String(!enabled)
        );
      }

      const shouldAnimate =
        visible &&
        document.visibilityState === "visible";

      if (shouldAnimate && animationID === null) {

        previousTime = undefined;

        animationID =
          requestAnimationFrame(moveSnowflakes);

      } else if (!shouldAnimate && animationID !== null) {

        cancelAnimationFrame(animationID);

        animationID = null;
      }
    }

    // =====================================
    // RESIZE HANDLER
    // =====================================

    function setResetFlag() {
      resetPosition = true;
    }

    const resizeObserver =
      typeof ResizeObserver === "function"
        ? new ResizeObserver(setResetFlag)
        : null;

    if (resizeObserver) {

      resizeObserver.observe(layer);

    } else {

      window.addEventListener("resize", setResetFlag);
    }

    reduceMotionQuery.addEventListener(
      "change",
      updateAnimationState
    );

    document.addEventListener(
      "visibilitychange",
      updateAnimationState
    );

    // =====================================
    // PUBLIC FUNCTIONS
    // =====================================

    function start() {

      if (!destroyed) {

        enabled = true;

        updateAnimationState();
      }
    }

    function stop() {

      if (!destroyed) {

        enabled = false;

        updateAnimationState();
      }
    }

    function toggle() {

      if (enabled) {
        stop();
      } else {
        start();
      }
    }

    function destroy() {

      if (destroyed) return;

      if (animationID !== null) {

        cancelAnimationFrame(animationID);

        animationID = null;
      }

      destroyed = true;

      if (resizeObserver) {

        resizeObserver.disconnect();

      } else {

        window.removeEventListener(
          "resize",
          setResetFlag
        );
      }

      reduceMotionQuery.removeEventListener(
        "change",
        updateAnimationState
      );

      document.removeEventListener(
        "visibilitychange",
        updateAnimationState
      );

      layer.remove();

      if (button) {
        button.remove();
      }
    }

    updateAnimationState();

    return {
      start,
      stop,
      toggle,
      destroy,

      get running() {
        return animationID !== null;
      },

      settings: Object.freeze(
        Object.assign({}, settings)
      )
    };
  }

  // =====================================
  // DEFAULT SETTINGS
  // =====================================

  fallingSnow.defaults =
    Object.freeze(Object.assign({}, defaults));

  window.fallingSnow = fallingSnow;

  // =====================================
  // AUTO START USING SCRIPT ATTRIBUTES
  // =====================================

  const script = document.currentScript;

  if (script && script.src && script.dataset.autostart !== "false") {

    const data = script.dataset;

    const options = {};

    for (const key of Object.keys(defaults)) {

      if (data[key] !== undefined) {

        options[key] = data[key];
      }
    }

    const begin = () => {

      fallingSnow.auto = fallingSnow(options);
    };

    if (document.readyState === "loading") {

      document.addEventListener(
        "DOMContentLoaded",
        begin
      );

    } else {

      begin();
    }
  }

})();
