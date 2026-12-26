import { valueOfStack, describe } from "./keahlian.js";
import { badge, pic, face } from "./antarmuka.js";
import { catalog } from "./barang.js";
import { ingredients, quantity, price } from "./ekonomi.js";
import { residents } from "./kampung.js";
import {
  requests,
  deliver,
  sellUnits,
  serve,
  checkRecipe,
  stoveFee,
} from "./hasil.js";
import { playFx } from "./suara.js";

export function stall(s, dialog, panel, save, game, market) {
  function cook(item, swap) {
    const error = checkRecipe(s, item, swap);
    if (error) return panel(item.name, error, [["Pilih resep lain", kitchen]]);
    const parts = ingredients(item, swap).flatMap(([x, n]) => Array(n).fill(x));
    game.begin(
      "cook",
      item,
      "30 menit · " +
        (stoveFee(s) ? "Sewa 5 koin" : "Dapur sendiri") +
        " · Tepat dapat 2 porsi",
      (hit) => {
        const result = serve(s, item, hit, swap);
        save();
        return result;
      },
      parts,
    );
  }
  function kitchen(requested) {
    const recipes = catalog
      .filter((x) => x.station === "Dapur")
      .sort(
        (a, b) =>
          Number(b === requested) - Number(a === requested) ||
          Number(!!checkRecipe(s, a)) - Number(!!checkRecipe(s, b)),
      );
    const actions = recipes.map((x) => {
      const needs = ingredients(x)
        .map(([i, n]) => i.name + " " + quantity(s, i) + "/" + n)
        .join(" · ");
      return [
        "Masak " + x.name,
        () => cook(x),
        pic(x.id) +
          "<span>" +
          x.name +
          "<small>" +
          needs +
          "</small></span><b>" +
          pic("coin") +
          price(s, x) +
          "</b>",
      ];
    });
    panel(
      "Masak sendiri",
      '<div class="ribbon">' +
        (stoveFee(s)
          ? "Dapur desa · Sewa 5 koin per masak"
          : "Dapur rumah · Tanpa biaya") +
        "</div><p>Masukkan bahan, lalu angkat di zona hijau untuk mendapat porsi ekstra.</p>",
      actions,
      { kind: "recipe-list" },
    );
    dialog.querySelectorAll(".choices button").forEach((b, i) => {
      b.disabled = !!checkRecipe(s, recipes[i]);
    });
  }
  function receipt(result) {
    if (!result)
      return panel("Stok berubah", "Cek kembali jumlah di tas.", [
        ["Kembali ke pasar", market],
      ]);
    save();
    const { item, n, base, bonus, person } = result;
    if (bonus) playFx("reward", 0.3, 0.6);
    panel(
      bonus ? "Pesanan terkirim" : "Nota penjualan",
      '<div class="slip">' +
        (bonus ? face(person) : pic("shop")) +
        "<strong>" +
        (bonus
          ? residents[person].name + " · Terima kasih!"
          : "Pasar Kenanga") +
        "</strong><div>" +
        pic(item.id) +
        item.name +
        " × " +
        n +
        "<b>" +
        base +
        "</b></div>" +
        (bonus ? "<div>Bonus pesanan<b>+" + bonus + "</b></div>" : "") +
        '<div class="slip-total">Diterima<b>+' +
        (base + bonus) +
        " koin</b></div><small>Saldo " +
        s.gold +
        " koin</small></div>",
      [
        ["Kembali ke pasar", market],
        ["Pesanan warga", board],
      ],
      { kind: "checkout" },
    );
  }
  function sell(item) {
    const limit = quantity(s, item);
    if (!limit) return market();
    let n = 1;
    const entry = s.bag[item.name];
    panel(
      "Jual hasil",
      '<div class="counter">' +
        pic(item.id) +
        "<strong>" +
        item.name +
        badge(entry) +
        "</strong><small>" +
        (entry.stars
          ? describe(entry) + " · Mutu terbaik dijual dulu"
          : price(s, item) + " koin per item") +
        " · " +
        limit +
        ' di tas</small><div><button aria-label="Kurangi" id="less">−</button><b id="units"></b><button aria-label="Tambah" id="more">+</button></div><input aria-label="Jumlah dijual" type="range" min="1" max="' +
        limit +
        '" value="1"><small id="remain"></small></div>',
      [
        ["Jual", () => receipt(sellUnits(s, item.id, n))],
        ["Kembali ke pasar", market],
      ],
      { kind: "checkout" },
    );
    const get = (id) => dialog.querySelector(id);
    function set(next) {
      n = Math.min(limit, Math.max(1, next));
      get("#less").disabled = n === 1;
      get("#more").disabled = n === limit;
      get("input").hidden = limit === 1;
      get("input").value = n;
      get("#units").textContent = n;
      get("#remain").textContent = "Tersisa " + (limit - n) + " di tas";
      get(".choices button").textContent =
        "Jual " + n + " · +" + valueOfStack(entry, price(s, item), n) + " koin";
    }
    get("#less").onclick = () => set(n - 1);
    get("#more").onclick = () => set(n + 1);
    get("input").oninput = (e) => set(e.target.valueAsNumber);
    set(1);
  }
  function board() {
    const orders = requests(s);
    const actions = orders.map(({ id, item, n, bonus, person, done, base }) => {
      const ready = quantity(s, item) >= n;
      const label = done
        ? "Terkirim"
        : ready
          ? "Kirim"
          : item.station === "Dapur"
            ? "Resep"
            : "Belum cukup";
      return [
        label + " " + item.name,
        () => {
          if (!ready) return kitchen(item);
          panel(
            "Konfirmasi pesanan",
            '<div class="slip">' +
              face(person) +
              "<strong>" +
              residents[person].name +
              "</strong><div>" +
              pic(id) +
              item.name +
              badge(s.bag[item.name]) +
              " × " +
              n +
              "<b>" +
              base +
              "</b></div><div>Bonus pesanan<b>+" +
              bonus +
              "</b></div></div>",
            [
              [
                "Kirim · +" + (base + bonus) + " koin",
                () => receipt(deliver(s, id)),
              ],
              ["Kembali", board],
            ],
            { kind: "checkout" },
          );
        },
        face(person) +
          "<span>" +
          residents[person].name +
          "<small>" +
          pic(id) +
          item.name +
          " · " +
          quantity(s, item) +
          "/" +
          n +
          "</small></span><b>" +
          label +
          "<small>" +
          pic("coin") +
          (base + bonus) +
          "</small></b>",
      ];
    });
    panel(
      "Pesanan warga",
      '<div class="ribbon">Hari ' +
        s.day +
        " · Bonus 50% dari harga pasar</div><p>Setiap warga menerima satu kiriman. Pesanan berganti setelah tidur.</p>",
      [...actions, ["Kembali ke pasar", market]],
      { kind: "orders" },
    );
    dialog.querySelectorAll(".choices button").forEach((b, i) => {
      const r = orders[i];
      if (r)
        b.disabled =
          r.done || (quantity(s, r.item) < r.n && r.item.station !== "Dapur");
    });
  }
  return { cook, kitchen, sell, board };
}
