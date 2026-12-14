const naraFlowerScene = document.querySelector("#nara-flower-scene");
const naraSceneLine = document.querySelector("#nara-scene-line");
const naraSceneAnswers = document.querySelector("#nara-scene-answers");
const naraSceneNext = document.querySelector("#nara-scene-next");
const naraSceneNextLabel = naraSceneNext.querySelector("span");
const naraSceneAffinity = document.querySelector("#nara-scene-affinity");
const naraSceneAffinityValue = document.querySelector("#nara-scene-affinity-value");
let naraScene;

function openNaraFlowerScene(encounter, conversation) {
  naraScene = { encounter, question: conversation.question };
  naraFlowerScene.dataset.beat = "opening";
  naraFlowerScene.dataset.expression = "calm";
  naraSceneLine.textContent = conversation.opening;
  naraSceneAnswers.hidden = true;
  naraSceneAffinity.hidden = true;
  naraSceneNextLabel.textContent = "Lanjut";
  naraSceneNext.hidden = false;
  pauseSideWalk(true);
  naraFlowerScene.showModal();
}

naraSceneNext.addEventListener("click", () => {
  if (naraFlowerScene.dataset.beat === "reaction") {
    naraFlowerScene.close();
    return;
  }
  naraFlowerScene.dataset.beat = "question";
  naraFlowerScene.dataset.expression = "worried";
  naraSceneLine.textContent = naraScene.question;
  naraSceneNext.hidden = true;
  renderNaraFlowerAnswers(naraSceneAnswers, naraScene.encounter, (answer, delta) => {
    naraFlowerScene.dataset.beat = "reaction";
    naraFlowerScene.dataset.expression = answer.expression ?? "worried";
    naraSceneLine.textContent = answer.line;
    naraSceneAffinity.dataset.direction = delta > 0 ? "up" : delta < 0 ? "down" : "steady";
    naraSceneAffinityValue.textContent = delta ? `${delta > 0 ? "+" : "−"}${Math.abs(delta).toLocaleString("id-ID")}` : "tetap";
    naraSceneAffinity.hidden = false;
    naraSceneNextLabel.textContent = "Selesai";
    naraSceneNext.hidden = false;
    naraSceneNext.focus({ preventScroll: true });
  });
  naraSceneAnswers.querySelector("button").focus({ preventScroll: true });
});

document.querySelector("#nara-scene-exit").addEventListener("click", () => naraFlowerScene.close());
naraFlowerScene.addEventListener("close", () => {
  naraScene = null;
  pauseSideWalk(false);
  world.focus({ preventScroll: true });
});
