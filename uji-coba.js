// Titik masuk memakai koordinat ilustrasi, sama seperti jadwal warga.
(() => {
  const menu = document.querySelector("#trial-menu");
  const form = document.querySelector("#trial-form");
  const scenario = document.querySelector("#trial-scene");
  const person = document.querySelector("#trial-person");
  const place = document.querySelector("#trial-place");
  const day = document.querySelector("#trial-day");
  const time = document.querySelector("#trial-time");
  const preview = document.querySelector("#trial-preview");
  const start = document.querySelector("#trial-start");
  const version = document.querySelector("#game-version");
  const presets = {
    explore: { title:"Jelajah bebas" },
    counter: { title:"Jaga konter · Pulsa Nara", where:gang, minutes:480 },
    tea: { title:"Tebak suara bersama Pak Harun", where:warung, x:1080, minutes:665,
      hint:"Tarik kursi di sebelah Pak Harun." },
    rafi: { title:"Rafi menemani Pak Harun", where:warung, x:710, minutes:687,
      hint:"Dengarkan obrolan Rafi dan Pak Harun di warung." },
    bread: { title:"Hana membeli roti", where:bakery, x:847, minutes:740,
      hint:"Sapa Hana sebelum ia kembali ke kios." },
    rain: { title:"Selamatkan jemuran Bu Rina", where:gang, x:3100, day:2, minutes:965,
      hint:"Hujan mulai turun. Sapa Bu Ratmi di depan rumah Bu Rina." },
    closed: { title:"Rafi menanyakan konter tutup", where:warung, day:2, minutes:670, dialog:"rafi" },
    flowers: { title:"Nara cemburu soal bunga", where:field, minutes:980, dialog:"nara" },
    lanterns: { title:"Lampion Nara", where:field, x:nrStandingX+21, minutes:930,
      hint:"Sapa Nara di dekat tali lampion." },
    meteor: { title:"Hujan meteor", where:field, x:355, day:17, minutes:1150,
      hint:"Amati hujan meteor dari bangku kiri lapangan." },
    date: { title:"Janji kencan", people:candidates },
    guest: { title:"Kunjungan pasangan ke kost", people:Object.keys(eveningStories),
      where:"rumah-pemain", x:200, minutes:eveningStart+5 },
  };
  for (const [id, preset] of Object.entries(presets)) scenario.add(new Option(preset.title, id));

  function destination() {
    const preset = presets[scenario.value];
    if (scenario.value === "explore") {
      return { where:place.value, day:day.valueAsNumber, minutes:time.valueAsNumber / 60000 };
    }
    const id = person.value;
    if (scenario.value === "date") {
      const slot = meetingSlot({ id, day:1 });
      return { day:slot.day, where:slot.where, x:slot.x+1, minutes:slot.from+2,
        hint:"Sapa " + personName(id) + " untuk memulai kencan." };
    }
    if (scenario.value === "guest") {
      return { day:1, ...preset, hint:"Buka pintu untuk " + personName(id) + "." };
    }
    return { day:1, ...preset };
  }

  function describe() {
    if (!worldReady) return;
    if (!day.disabled && (!day.validity.valid || !time.validity.valid)) {
      preview.textContent = "Pilih hari 1–360 dan jam 06:30–23:00.";
      return;
    }
    const target = destination();
    const { weekday } = villageDate(target.day);
    const name = scenario.value === "counter" ? "Dalam konter" : environment.scenes.get(target.where).nama;
    preview.textContent = name + " · " + weekday + ", hari " + target.day + " · " + formatGameTime(target.minutes);
  }

  function chooseScenario() {
    const { people } = presets[scenario.value];
    const custom = scenario.value === "explore";
    place.parentElement.hidden = form.querySelector(".trial-clock").hidden = !custom;
    place.disabled = day.disabled = time.disabled = !custom;
    person.parentElement.hidden = !people;
    if (people) {
      const previous = person.value;
      person.replaceChildren(...people.map(id => new Option(personName(id), id)));
      if (people.includes(previous)) person.value = previous;
    }
    describe();
  }

  function ready() {
    place.replaceChildren(...Array.from(environment.scenes.values(), location => new Option(location.nama, location.id)));
    place.value = gang;
    start.disabled = false;
    chooseScenario();
  }
  if (worldReady) ready();
  else {
    preview.textContent = "Memuat lingkungan…";
    document.addEventListener("sidewalkready", ready, { once:true });
    document.addEventListener("sidewalkerror", () => {
      preview.textContent = "Aset gagal dimuat. Muat ulang untuk mencoba lagi.";
    });
  }
  scenario.addEventListener("change", chooseScenario);
  for (const input of [person, place, day, time]) input.addEventListener("input", describe);

  let taps = 0;
  let timer;
  function clearTaps() {
    clearTimeout(timer);
    taps = 0;
    version.classList.remove("waking");
  }
  version.addEventListener("blur", clearTaps);
  openSaves.addEventListener("click", clearTaps);
  version.addEventListener("click", () => {
    if (playing || homeMenu.hidden || titleScreen.hidden || menu.open) return;
    if (!taps) timer = setTimeout(clearTaps, 4000);
    if (++taps === 3) version.classList.add("waking");
    if (taps === 5) {
      clearTaps();
      menu.showModal();
    }
  });
  document.querySelector("#change-trial").addEventListener("click", () => {
    if (pauseMenu.open && activeSaveSlot === null) menu.showModal();
  });
  document.querySelector("#trial-cancel").addEventListener("click", () => menu.close());

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!worldReady || !menu.open || (playing && activeSaveSlot !== null)) return;
    const target = destination();
    const id = person.value;
    menu.close();
    startTrial(form.elements.hero.value, target.day);

    if (scenario.value === "date") {
      Object.assign(giftProgress.residents[id], { affinityUnits:6, romanceUnits:4 });
      bookDate(id, target.day);
    } else if (scenario.value === "guest") {
      Object.assign(giftProgress.residents[id], { affinityUnits:10, romanceUnits:10, number:true });
      giftProgress.social.partner = id;
      giftProgress.social.guest = { id, day:target.day };
    } else if (scenario.value === "closed") {
      counterRun.rafiMissedOn = target.day - 1;
    } else if (scenario.value === "flowers") {
      restoreGiftProgress({
        residents:{ nara:{ affinityUnits:6, romanceUnits:4 } },
        flowerRumors:[{ flower:"mawar", seenOn:1, seenAt:665, seenWhere:warung }],
      });
      passFlowerRumor(665, target.minutes);
    } else if (scenario.value === "lanterns") {
      restoreLanternProgress({ state:"invited" });
    }
    // Jalankan agenda warga sejak pagi tanpa menguras tenaga pemain.
    setGameTime(target.day, target.minutes);
    advanceVillage(morning, target.minutes);
    if (["tea","rafi","bread","rain"].includes(scenario.value)) player.facing = "right";
    const speaker = target.dialog && residentsAt(target.where).find(actor => actor.resident.id === target.dialog);
    const x = speaker?.x ?? target.x;
    showScene(target.where, 0, 0, x == null ? undefined : worldX(x));
    updateMissionTracker();
    villageNote.hidden = true;
    if (scenario.value === "counter") openCounter();
    else if (speaker && nearbySpeaker?.resident.id === target.dialog) openResidentDialog();
    else villageNotice(target.hint ?? "Uji coba tanpa simpan. Buka Jeda untuk memilih adegan lain.");
  });
})();
