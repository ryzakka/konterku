// Batasi penanganan tekan-tahan pada tombol jalan. Dialog dan toko tetap bisa digulir.
function bindWalkControls(buttons, inputs, press, clear, disabled) {
  function preventNative(event) {
    if (event.cancelable) event.preventDefault();
  }

  function highlight() {
    const held = new Set();
    for (const [source, direction] of inputs) {
      if (typeof source === "number") held.add(direction);
    }
    for (const button of buttons) {
      if (held.has(button.dataset.move)) button.dataset.active = "true";
      else delete button.dataset.active;
    }
  }

  function release(event) {
    if (inputs.delete(event.pointerId)) highlight();
  }

  for (const button of buttons) {
    // Safari juga memerlukan pembatalan touchstart untuk menahan menu gambar.
    button.addEventListener("touchstart", preventNative, { passive: false });
    button.addEventListener("contextmenu", preventNative);
    button.addEventListener("dragstart", preventNative);
    button.addEventListener("selectstart", preventNative);
    button.addEventListener("pointerdown", event => {
      if (disabled() || event.button !== 0) return;
      if (event.pointerType !== "mouse") preventNative(event);
      button.setPointerCapture(event.pointerId);
      press(event.pointerId, button.dataset.move);
      highlight();
    });
    button.addEventListener("pointermove", event => {
      if (event.pointerType !== "touch" || !inputs.has(event.pointerId)) return;
      // Sedikit meleset dari panah tetap berjalan. Geser ke panah lain untuk berbalik.
      const target = document.elementFromPoint(event.clientX, event.clientY)?.closest("[data-move]");
      if (!buttons.includes(target) || inputs.get(event.pointerId) === target.dataset.move) return;
      inputs.delete(event.pointerId);
      press(event.pointerId, target.dataset.move);
      highlight();
    });
    button.addEventListener("lostpointercapture", release);
  }
  window.addEventListener("pointerup", release, true);
  window.addEventListener("pointercancel", release, true);
  window.addEventListener("blur", clear);
  window.addEventListener("pagehide", clear);
  document.addEventListener("visibilitychange", () => { if (document.hidden) clear(); });
}
