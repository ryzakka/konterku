const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function load(file, globals = {}) {
  const context = vm.createContext(globals);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "..", file), "utf8"), context, { filename: file });
  return context;
}

test("Tahan, geser, batalkan dan tinggalkan halaman tanpa arah tersangkut", () => {
  const window = new EventTarget();
  const document = new EventTarget();
  const game = load("kontrol-jalan.js", { window, document });
  const buttons = ["left", "right"].map(move => Object.assign(new EventTarget(), {
    dataset: { move }, setPointerCapture(id) { this.captured = id; }, closest() { return this; },
  }));
  const [left, right] = buttons;
  const inputs = new Map([["KeyD", "right"]]);
  const clear = () => inputs.clear();
  game.bindWalkControls(buttons, inputs, (id, direction) => inputs.set(id, direction), clear, () => false);
  const fire = (target, type) => target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
    pointerId: 7, pointerType: "touch", button: 0,
  }));
  for (const type of ["contextmenu", "dragstart", "selectstart", "touchstart"]) {
    assert.equal(fire(left, type), false);
    assert.equal(fire(document, type), true);
  }
  fire(left, "pointerdown");
  assert.equal(left.captured, 7);
  assert.equal(left.dataset.active, "true");
  assert.equal(right.dataset.active, undefined);
  document.elementFromPoint = () => null;
  fire(left, "pointermove");
  assert.equal(inputs.get(7), "left");
  document.elementFromPoint = () => right;
  fire(left, "pointermove");
  assert.equal(inputs.get(7), "right");
  assert.equal(left.dataset.active, undefined);
  assert.equal(right.dataset.active, "true");
  fire(window, "pointerup");
  assert.equal(right.dataset.active, undefined);
  assert.deepEqual([...inputs], [["KeyD", "right"]]);
  for (const [target, type] of [[window, "pointercancel"], [left, "lostpointercapture"], [window, "blur"], [window, "pagehide"]]) {
    fire(left, "pointerdown");
    fire(target, type);
    assert.equal(inputs.has(7), false, type);
  }
});

test("Cahaya jalan berubah bertahap, lampu menyala menjelang malam dan interior tetap netral", () => {
  const { outdoorLight, lightStreet } = load("side-environment.js");
  assert.ok(outdoorLight(420).warm > outdoorLight(720).warm);
  assert.equal(outdoorLight(720).night, 0);
  assert.ok(outdoorLight(1050).warm > outdoorLight(960).warm);
  assert.equal(outdoorLight(1050).lamps, 0);
  assert.equal(outdoorLight(1080).lamps, .5);
  assert.equal(outdoorLight(1200).lamps, 1);
  assert.equal(outdoorLight(1200).night, 1);
  assert.doesNotThrow(() => lightStreet(null, { sky: { aset: "kios/interior.webp" } }));
});
