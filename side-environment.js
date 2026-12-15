const assetFolder = "assets/lingkungan/modular/";
const ambientOptions = {
  kelopak: { count: 19, color: "#ffb9cd", size: 2.4, speed: 32, bottom: 562 },
  kunang: { count: 16, color: "#ffeaa2", size: 2.1, speed: 10, bottom: 551 },
};

function drawEnvironmentLayer(ctx, layer, image, time = 0) {
  ctx.save();
  ctx.filter = layer.filter ?? "none";
  if (layer.lebar) {
    ctx.drawImage(image, layer.x, layer.y, layer.lebar, layer.tinggi);
  } else {
    const width = image.naturalWidth * layer.tinggi / image.naturalHeight;
    ctx.translate(layer.x + (layer.balik ? width : 0), layer.y);
    if (layer.balik) ctx.scale(-1, 1);
    if (layer.gerak && time) {
      ctx.transform(1, Math.sin(time / 1200 + layer.x) * .008, 0, 1, 0, 0);
    }
    ctx.drawImage(image, 0, -layer.tinggi, width, layer.tinggi);
  }
  ctx.restore();
}

function stageCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function loadSideEnvironment() {
  const embedded = document.querySelector("#side-bundle");
  const { manifest, sources } = embedded
    ? JSON.parse(embedded.textContent)
    : { manifest: await fetch(assetFolder + "adegan.json").then(response => {
        if (!response.ok) throw new Error("Denah adegan gagal dimuat");
        return response.json();
      }), sources: {} };
  const imageNames = new Set(manifest.adegan.flatMap(scene => scene.lapisan.map(layer => layer.aset)));
  const assets = Object.fromEntries(await Promise.all([...imageNames].map(async name => {
    const image = new Image();
    image.src = sources[name] ?? assetFolder + name;
    await image.decode();
    return [name, image];
  })));

  const scenes = new Map(manifest.adegan.map(scene => {
    const sky = scene.lapisan.find(layer => layer.kategori === "latar");
    const lebar = scene.lebar ?? manifest.lebar;
    const staticLayers = [];
    const moving = [];
    const foreground = [];
    const animals = [];
    for (const layer of scene.lapisan) {
      if (layer === sky) continue;
      if (layer.kategori === "hewan") animals.push(layer);
      else if (layer.depannya) foreground.push(layer);
      else if (layer.gerak) moving.push(layer);
      else staticLayers.push(layer);
    }
    const chunks = [];
    for (let x = 0; x < lebar; x += manifest.lebar) {
      const canvas = stageCanvas(Math.min(manifest.lebar, lebar - x), manifest.tinggi);
      const surface = canvas.getContext("2d");
      surface.translate(-x, 0);
      for (const layer of staticLayers) drawEnvironmentLayer(surface, layer, assets[layer.aset]);
      chunks.push({ x, canvas });
    }
    const lamps = scene.lapisan.filter(layer => layer.aset === "lampu-jalan.png").map(layer => ({
      // Titik bohlam pada gambar tiang, relatif terhadap kaki tiang.
      x: layer.x + (layer.balik ? -1 : 1) * layer.tinggi * .41,
      y: layer.y - layer.tinggi * .72,
      height: layer.tinggi,
    }));
    return [scene.id, { ...scene, lebar, sky, chunks, moving, foreground, animals, lamps }];
  }));
  return { ...manifest, scenes, assets };
}

function environmentLight(ctx, x, y, radius, pulse) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, `rgba(255,210,129,${.38 * pulse})`);
  glow.addColorStop(.42, `rgba(255,182,110,${.13 * pulse})`);
  glow.addColorStop(1, "#ffd27d00");
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawDriftingDetails(ctx, scene, time) {
  const config = ambientOptions[scene.suasanaGerak];
  if (!time || !config) return;
  const elapsed = time / 1000;
  ctx.save();
  ctx.fillStyle = config.color;
  for (let i = 0; i < config.count; i++) {
    const x = (i * 83.19 + elapsed * config.speed) % 1440;
    const y = config.bottom - (i * 13.21 % 205) + Math.sin(i + elapsed * .9) * 12;
    ctx.globalAlpha = .16 + .51 * Math.max(0, Math.sin(i * 2 + elapsed * 1.7));
    if (scene.suasanaGerak === "kunang") {
      ctx.shadowColor = config.color;
      ctx.shadowBlur = 9;
    }
    ctx.beginPath();
    ctx.ellipse(x, y, config.size, config.size * .65, elapsed + i, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSideBackground(ctx, environment, scene, cameraX, viewWidth, time) {
  const image = environment.assets[scene.sky.aset];
  const panel = scene.sky;
  const scrolling = scene.lebar > environment.lebar;
  const skyWidth = scrolling ? viewWidth : panel.lebar;
  const cropWidth = Math.min(image.naturalWidth, image.naturalHeight * skyWidth / panel.tinggi);
  const drift = scene.suasanaGerak === "awan" && time ? Math.sin(time / 7200) * 70 : 0;
  const sourceX = Math.max(0, Math.min(image.naturalWidth - cropWidth,
    (image.naturalWidth - cropWidth) / 2 + cameraX * (scrolling ? .13 : .38) + drift));
  const skyX = panel.x + (scrolling ? cameraX : 0);
  ctx.drawImage(image, sourceX, 0, cropWidth, image.naturalHeight, skyX, panel.y, skyWidth, panel.tinggi);
  for (const { x, canvas } of scene.chunks) {
    if (x + canvas.width > cameraX && x < cameraX + viewWidth) ctx.drawImage(canvas, x, 0);
  }
  for (const layer of scene.moving) drawEnvironmentLayer(ctx, layer, environment.assets[layer.aset], time);
}

function outdoorLight(minutes) {
  const ramp = (from, to) => Math.min(1, Math.max(0, (minutes - from) / (to - from)));
  return {
    warm: .32 * (1 - ramp(420, 570)) + ramp(930, 1050) * (1 - ramp(1050, 1140)),
    night: ramp(1040, 1155),
    lamps: ramp(1060, 1100),
  };
}

function lightStreet(ctx, location, height, cameraX, viewWidth) {
  if (!location.sky.aset.startsWith("langit-")) return;
  const { warm, night, lamps } = outdoorLight(gameClock.minutes);
  if (!warm && !night) return;
  ctx.save();
  for (const [amount, sky, horizon, road] of [
    [warm, "#bd578f82", "#ffac444f", "#64242d54"],
    [night, "#0b1538ed", "#202359a6", "#0a1b3c99"],
  ]) {
    if (!amount) continue;
    const tint = ctx.createLinearGradient(0, 0, 0, height);
    tint.addColorStop(0, sky);
    tint.addColorStop(.55, horizon);
    tint.addColorStop(1, road);
    ctx.globalAlpha = amount;
    ctx.fillStyle = tint;
    ctx.fillRect(cameraX, 0, viewWidth, height);
  }
  ctx.globalAlpha = lamps;
  if (lamps) for (const lamp of location.lamps) {
    if (lamp.x < cameraX - 240 || lamp.x > cameraX + viewWidth + 240) continue;
    environmentLight(ctx, lamp.x, lamp.y, lamp.height * .47, 1.8);
    environmentLight(ctx, lamp.x, lamp.y, lamp.height * .125, 2.5);
    ctx.save();
    ctx.translate(lamp.x, lamp.y + lamp.height * .84);
    ctx.scale(1, .24);
    environmentLight(ctx, 0, 0, lamp.height * .55, .94);
    ctx.restore();
  }
  ctx.restore();
}

function drawSideForeground(ctx, environment, scene, time, cameraX, viewWidth) {
  for (const layer of scene.foreground) drawEnvironmentLayer(ctx, layer, environment.assets[layer.aset], time);
  if (scene.rona) {
    ctx.fillStyle = scene.rona;
    ctx.fillRect(0, 0, scene.lebar, environment.tinggi);
  }
  lightStreet(ctx, scene, environment.tinggi, cameraX, viewWidth);
  if (scene.lampu) environmentLight(ctx, ...scene.lampu, time ? .94 + .07 * Math.sin(time / 740) : 1);
  drawDriftingDetails(ctx, scene, time);
}

function drawSideAnimals(ctx, environment, scene, cameraX, viewWidth, elapsed) {
  for (const animal of scene.animals) {
    const leg = (animal.sampai - animal.x) / animal.laju;
    const pause = animal.jeda;
    const phase = elapsed / 1000 % (2 * (pause + leg));
    const reverse = phase >= pause + leg;
    const segment = reverse ? phase - pause - leg : phase;
    const walking = Math.max(0, segment - pause);
    const x = reverse ? animal.sampai - walking * animal.laju : animal.x + walking * animal.laju;
    const image = environment.assets[animal.aset];
    // The last frame is the seated pose; the first eight make one stride.
    const frame = walking ? Math.floor(walking * 12) % 8 : 8;
    const frameWidth = image.naturalWidth / 9;
    const width = animal.tinggi * frameWidth / image.naturalHeight;
    if (x + width < cameraX || x - width > cameraX + viewWidth) continue;
    ctx.save();
    ctx.translate(x, animal.y);
    if (reverse) ctx.scale(-1, 1);
    ctx.fillStyle = "#29241e47";
    ctx.beginPath();
    ctx.ellipse(4, -3, width * .28, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.drawImage(image, frame * frameWidth, 0, frameWidth, image.naturalHeight,
      -width / 2, -animal.tinggi, width, animal.tinggi);
    ctx.restore();
  }
}
