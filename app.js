/* ===================== DATA ===================== */
const MENU = [
  {id:1, nama:"Nasi Gudeg Jogja", kategori:"Makanan", asal:"Yogyakarta", harga:28000, emoji:"🍛", populer:true, pedas:1, rating:4.8, desk:"Nangka muda dimasak berjam-jam dengan santan dan gula kelapa, disajikan bersama ayam, telur pindang, dan krecek."},
  {id:2, nama:"Soto Betawi", kategori:"Makanan", asal:"Jakarta", harga:30000, emoji:"🍲", populer:true, pedas:1, rating:4.7, desk:"Kuah santan susu yang gurih dengan potongan daging sapi, tomat, dan emping."},
  {id:3, nama:"Rawon Surabaya", kategori:"Makanan", asal:"Jawa Timur", harga:29000, emoji:"🥣", populer:false, pedas:1, rating:4.6, desk:"Sup daging berkuah hitam dari kluwek, disajikan dengan tauge pendek dan sambal."},
  {id:4, nama:"Nasi Liwet Solo", kategori:"Makanan", asal:"Solo", harga:26000, emoji:"🍚", populer:false, pedas:0, rating:4.5, desk:"Nasi gurih santan dengan suwiran ayam, telur, dan sayur labu siam."},
  {id:5, nama:"Rendang Daging", kategori:"Lauk", asal:"Minangkabau", harga:22000, emoji:"🥩", populer:true, pedas:2, rating:4.9, desk:"Daging sapi dimasak pelan dengan santan dan rempah sampai bumbunya meresap."},
  {id:6, nama:"Ayam Bakar Taliwang", kategori:"Lauk", asal:"Lombok", harga:24000, emoji:"🍗", populer:false, pedas:3, rating:4.6, desk:"Ayam bakar berbumbu cabai, terasi, dan tomat khas Lombok."},
  {id:7, nama:"Pepes Ikan Mas", kategori:"Lauk", asal:"Jawa Barat", harga:20000, emoji:"🐟", populer:false, pedas:2, rating:4.4, desk:"Ikan mas dibungkus daun pisang bersama kemangi dan cabai, lalu dikukus."},
  {id:8, nama:"Es Cendol Dawet", kategori:"Minuman", asal:"Jawa Tengah", harga:12000, emoji:"🥤", populer:true, pedas:0, rating:4.8, desk:"Cendol pandan, santan segar, dan gula aren cair di atas es serut."},
  {id:9, nama:"Wedang Jahe Sereh", kategori:"Minuman", asal:"Jawa", harga:10000, emoji:"🍵", populer:false, pedas:0, rating:4.5, desk:"Minuman hangat jahe dan sereh dengan gula batu."},
  {id:10, nama:"Es Teh Tarik", kategori:"Minuman", asal:"Sumatra", harga:9000, emoji:"🧋", populer:false, pedas:0, rating:4.3, desk:"Teh pekat ditarik dengan susu kental manis sampai berbusa."},
  {id:11, nama:"Klepon Gula Aren", kategori:"Jajanan", asal:"Jawa", harga:8000, emoji:"🟢", populer:false, pedas:0, rating:4.7, desk:"Bola ketan pandan berisi gula aren cair, digulingkan dalam kelapa parut."},
  {id:12, nama:"Pisang Goreng Kipas", kategori:"Jajanan", asal:"Nusantara", harga:10000, emoji:"🍌", populer:false, pedas:0, rating:4.4, desk:"Pisang kepok digoreng renyah dan disajikan dengan siraman madu."}
];
const TESTI = [
  {nama:"Bu Ratna", isi:"Gudegnya manis pas dan tidak eneg. Pesan lewat web ternyata cepat sekali."},
  {nama:"Pak Dedi", isi:"Rendangnya empuk. Bayar pakai QRIS, nominalnya langsung muncul."},
  {nama:"Sinta", isi:"Es cendolnya segar dan pesanan antar datang tepat waktu."}
];
const QRIS_STATIS = "00020101021126610014COM.GO-JEK.WWW01189360091438363201020210G8363201020303UMI51440014ID.CO.QRIS.WWW0215ID10266451480100303UMI5204581253033605802ID5908Sarinara6006SERANG61054218462070703A016304C1F9";
const KEY_CART = "kedai_cart", KEY_ORD = "kedai_orders", KEY_PROMO = "kedai_promo", KEY_FAV = "kedai_fav", KEY_TEMA = "kedai_tema";
const PROMO = {NUSANTARA10: 10, HEMAT5: 5};
const PAJAK = 0.1, ONGKIR = 5000;
const TAHAP = ["Diterima", "Dimasak", "Siap disajikan", "Selesai"];
const DURASI = [0, 20, 50, 80];   // detik (simulasi status pesanan)

/* ===================== HELPER ===================== */
const $id = id => document.getElementById(id);
const rupiah = n => "Rp " + Math.round(n).toLocaleString("id-ID");
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function load(k, def) { try { return JSON.parse(localStorage.getItem(k)) || def; } catch (e) { return def; } }
function save(k, v) { localStorage.setItem(k, JSON.stringify(v)); }
const getCart = () => load(KEY_CART, {});
const getFav = () => load(KEY_FAV, []);
const bintang = r => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));
const cabai = n => n ? "🌶".repeat(n) : "Tidak pedas";
const cari = id => MENU.find(m => m.id == id);

/* ===================== QRIS DINAMIS ===================== */
function crc16(str) {
  let c = 0xFFFF;
  for (let i = 0; i < str.length; i++) {
    c ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF;
  }
  return c.toString(16).toUpperCase().padStart(4, "0");
}
function qrisDinamis(nominal) {
  const n = String(Math.round(nominal));
  let p = QRIS_STATIS.slice(0, -8).replace("010211", "010212");
  p = p.replace("5303360", "5303360" + "54" + String(n.length).padStart(2, "0") + n);
  p += "6304";
  return p + crc16(p);
}
function gambarQris(el, total) {
  el.innerHTML = "";
  if (total > 0 && typeof QRCode !== "undefined") {
    new QRCode(el, {text: qrisDinamis(total), width: 220, height: 220, correctLevel: QRCode.CorrectLevel.M});
  } else {
    el.innerHTML = '<img src="qris.jpeg" alt="QRIS Kedai Nusantara" width="240">';
  }
}
function isiQris(root) {
  root.querySelectorAll(".qr-dinamis").forEach(el => gambarQris(el, Number(el.dataset.total)));
}

/* ===================== KERANJANG ===================== */
function ubahQty(id, delta) {
  const cart = getCart();
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  save(KEY_CART, cart);
  updateBadge();
  document.dispatchEvent(new Event("kedai:cart"));
}
function ringkas(items, persen, ongkir) {       // items: [{harga, qty}]
  let sub = 0;
  for (const it of items) sub += it.harga * it.qty;
  const diskon = Math.round(sub * persen / 100);
  const pajak = Math.round((sub - diskon) * PAJAK);
  const ong = sub > 0 ? ongkir : 0;
  return {sub, diskon, pajak, ongkir: ong, total: sub - diskon + pajak + ong};
}
function hitung(persen, ongkir) {
  const cart = getCart(), items = [];
  for (const id in cart) { const m = cari(id); if (m) items.push({harga: m.harga, qty: cart[id]}); }
  return ringkas(items, persen, ongkir);
}
function updateBadge() {
  const n = Object.values(getCart()).reduce((a, b) => a + b, 0);
  document.querySelectorAll(".badge").forEach(b => b.textContent = n);
  renderDrawer();
}
function renderDrawer() {
  const el = $id("drawer-list");
  if (!el) return;
  const cart = getCart(), ids = Object.keys(cart);
  el.innerHTML = ids.length ? ids.map(id => {
    const m = cari(id);
    return `<div class="baris"><span class="mini-piring" aria-hidden="true">${m.emoji}</span>
    <div class="info"><strong>${m.nama}</strong><br><small>${rupiah(m.harga)}</small></div>
    <div class="qty"><button data-act="kurang" data-id="${id}" aria-label="Kurangi ${m.nama}">−</button><span>${cart[id]}</span><button data-act="tambah" data-id="${id}" aria-label="Tambah ${m.nama}">+</button></div></div>`;
  }).join("") : "<p class='kosong'>Belum ada pesanan. Pilih menu favorit Anda.</p>";
  $id("drawer-total").textContent = rupiah(hitung(0, 0).sub);
}
/* jQuery: drawer keranjang */
function bukaDrawer(buka) {
  $("#drawer").toggleClass("buka", buka).attr("aria-hidden", String(!buka));
  $("#overlay").toggleClass("buka", buka);
}
/* jQuery: notifikasi */
function toast(msg) {
  $("<div class='toast' role='status'>").text(msg).appendTo("body").hide().fadeIn(200).delay(1600).fadeOut(300, function () { $(this).remove(); });
}

/* ===================== KOMPONEN MENU ===================== */
function tombolFav(id) {
  const on = getFav().includes(id);
  return `<button class="fav${on ? " aktif" : ""}" data-fav="${id}" aria-pressed="${on}" aria-label="Favorit">${on ? "♥" : "♡"}</button>`;
}
function kartuMenu(m) {
  return `<article class="kartu">${tombolFav(m.id)}
  <div class="foto" aria-hidden="true"><div class="piring">${m.emoji}</div></div>
  <div class="isi"><span class="asal">Khas ${m.asal}</span><h3>${m.nama}</h3>
  <div class="meta"><span class="bintang" aria-label="Rating ${m.rating}">${bintang(m.rating)}</span><span>${m.rating}</span><span>${cabai(m.pedas)}</span></div>
  <p class="desk">${m.desk}</p><div class="harga">${rupiah(m.harga)}</div>
  <div class="aksi-kartu"><button class="btn garis" data-detail="${m.id}">Detail</button><button class="btn sekunder" data-add="${m.id}">Tambah</button></div></div></article>`;
}
function bukaDetail(id) {
  const m = cari(id), d = $id("dlg");
  d.innerHTML = `<div class="dlg-isi"><button class="ikon" data-tutup aria-label="Tutup">✕</button>
  <div class="piring besar" aria-hidden="true">${m.emoji}</div><h2>${m.nama}</h2><p class="asal">Khas ${m.asal}</p>
  <p class="meta" style="justify-content:center"><span class="bintang">${bintang(m.rating)}</span><span>${m.rating}</span><span>${cabai(m.pedas)}</span></p>
  <p>${m.desk}</p><p class="harga">${rupiah(m.harga)}</p>
  <div class="dlg-aksi"><div class="qty"><button data-q="-1" aria-label="Kurangi">−</button><span id="dq">1</span><button data-q="1" aria-label="Tambah">+</button></div>
  <button class="btn" data-addqty="${m.id}">Tambah ke pesanan</button></div></div>`;
  d.showModal();
}

/* ===================== STATUS PESANAN ===================== */
function indeksTahap(ts) {
  const dt = (Date.now() - ts) / 1000;
  let idx = 0;
  for (let i = 0; i < DURASI.length; i++) { if (dt >= DURASI[i]) idx = i; }
  return idx;
}
function updateTracker() {
  document.querySelectorAll(".tracker").forEach(el => {
    const idx = indeksTahap(Number(el.dataset.ts));
    el.innerHTML = '<ol class="tahap">' + TAHAP.map((t, i) => `<li class="${i < idx ? "selesai" : i === idx ? "aktif" : ""}"${i === idx ? ' aria-current="step"' : ""}>${t}</li>`).join("") + "</ol>"
      + (idx < 3 ? '<p class="est">Estimasi siap sekitar 15–20 menit (simulasi dipercepat)</p>' : '<p class="est">Pesanan selesai. Selamat menikmati.</p>');
  });
  document.querySelectorAll(".status-live").forEach(el => el.textContent = TAHAP[indeksTahap(Number(el.dataset.ts))]);
}

/* ===================== STRUK ===================== */
function strukHTML(o) {
  const baris = o.items.map(i => `<div class="baris"><div class="info">${esc(i.nama)}<br><small>${i.qty} × ${rupiah(i.harga)}</small></div><strong>${rupiah(i.qty * i.harga)}</strong></div>`).join("");
  const r = o.ringkasan;
  const lokasi = o.tipe === "Antar" ? " — " + esc(o.alamat) : o.tipe === "Makan di tempat" ? ", meja " + esc(o.meja) : "";
  return `<div class="tracker" data-ts="${o.ts}"></div>
  <p><strong>No. pesanan:</strong> ${o.id}<br><strong>Waktu:</strong> ${o.waktu}<br><strong>Pemesan:</strong> ${esc(o.nama)} (${esc(o.hp)})<br>
  <strong>Tipe:</strong> ${o.tipe}${lokasi}<br><strong>Pembayaran:</strong> ${esc(o.bayar)}${o.catatan ? "<br><strong>Catatan:</strong> " + esc(o.catatan) : ""}</p>${baris}
  <dl class="ringkas" style="display:grid;grid-template-columns:1fr auto;gap:4px 10px;margin-top:10px">
  <dt>Subtotal</dt><dd>${rupiah(r.sub)}</dd><dt>Diskon</dt><dd>− ${rupiah(r.diskon)}</dd><dt>Pajak 10%</dt><dd>${rupiah(r.pajak)}</dd><dt>Ongkir</dt><dd>${rupiah(r.ongkir)}</dd>
  <dt><strong>Total bayar</strong></dt><dd><strong>${rupiah(r.total)}</strong></dd></dl>
  ${o.bayar === "QRIS" ? `<div class="qris"><div class="qr-dinamis qr-box" data-total="${r.total}"></div><p>Scan QRIS, nominal <strong>${rupiah(r.total)}</strong> terisi otomatis. Tunjukkan bukti bayar ke kasir.</p></div>` : ""}`;
}
function linkWA(o) {
  const teks = `Pesanan ${o.id} - Kedai Nusantara\n` + o.items.map(i => `${i.qty}x ${i.nama}`).join("\n") + `\nTotal: ${rupiah(o.ringkasan.total)} (${o.bayar})\nAtas nama ${o.nama}`;
  return "https://wa.me/?text=" + encodeURIComponent(teks);
}

/* ===================== BERANDA ===================== */
function initBeranda() {
  const pop = MENU.filter(m => m.populer);
  let i = 0, jeda = false;
  const $f = $("#unggulan"), $t = $("#titik");
  $t.html(pop.map((m, n) => `<button data-n="${n}" aria-label="Tampilkan ${m.nama}"></button>`).join(""));
  function tampil(n, cepat) {
    i = n;
    const m = pop[n];
    const isi = `<div class="piring raksasa" aria-hidden="true">${m.emoji}</div><h2>${m.nama}</h2><small>Khas ${m.asal}</small>
    <div class="harga">${rupiah(m.harga)}</div><button class="btn" data-add="${m.id}">Pesan sekarang</button>`;
    $t.find("button").removeClass("aktif").eq(n).addClass("aktif");
    if (cepat) $f.html(isi); else $f.stop(true).fadeOut(180, function () { $(this).html(isi).fadeIn(220); });
  }
  tampil(0, true);
  $t.on("click", "button", function () { tampil(Number($(this).data("n"))); });
  $("#unggulan-wrap").on("mouseenter focusin", () => jeda = true).on("mouseleave focusout", () => jeda = false);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(() => { if (!jeda) tampil((i + 1) % pop.length); }, 5000);

  $id("populer").innerHTML = pop.map(kartuMenu).join("");

  let t = 0;
  function testi() { $("#testi-isi").html(`<blockquote>“${TESTI[t].isi}”</blockquote><footer>${TESTI[t].nama}</footer>`); }
  $("#testi-prev").on("click", () => { t = (t + TESTI.length - 1) % TESTI.length; testi(); });
  $("#testi-next").on("click", () => { t = (t + 1) % TESTI.length; testi(); });
  testi();
}

/* ===================== MENU ===================== */
function initMenu() {
  const state = {kat: "Semua"};
  const grid = $id("grid"), chips = $id("chips");
  const kategori = ["Semua"];
  MENU.forEach(m => { if (!kategori.includes(m.kategori)) kategori.push(m.kategori); });
  kategori.push("Favorit");
  chips.innerHTML = kategori.map(k => `<button class="chip${k === "Semua" ? " aktif" : ""}" data-kat="${k}">${k === "Favorit" ? "♥ Favorit" : k}</button>`).join("");

  function render() {
    const q = $id("cari").value.trim().toLowerCase(), fav = getFav(), pd = $id("pedas").value;
    let list = MENU.filter(m => {
      const katOk = state.kat === "Semua" || (state.kat === "Favorit" ? fav.includes(m.id) : m.kategori === state.kat);
      const pedasOk = pd === "" || (pd === "tidak" ? m.pedas === 0 : m.pedas > 0);
      return katOk && pedasOk && (m.nama + " " + m.asal).toLowerCase().includes(q);
    });
    const urut = $id("urut").value;
    if (urut === "murah") list.sort((a, b) => a.harga - b.harga);
    else if (urut === "mahal") list.sort((a, b) => b.harga - a.harga);
    else if (urut === "rating") list.sort((a, b) => b.rating - a.rating);
    else if (urut === "nama") list.sort((a, b) => a.nama.localeCompare(b.nama));
    grid.innerHTML = list.length ? list.map(kartuMenu).join("")
      : `<p class="kosong">${state.kat === "Favorit" ? "Belum ada favorit. Tekan ikon hati pada menu yang Anda suka." : "Menu tidak ditemukan. Coba kata kunci lain."}</p>`;
    $id("jumlah").textContent = list.length + " menu ditampilkan";
  }
  chips.addEventListener("click", e => {
    const b = e.target.closest("[data-kat]");
    if (!b) return;
    state.kat = b.dataset.kat;
    chips.querySelectorAll(".chip").forEach(c => c.classList.toggle("aktif", c === b));
    render();
  });
  ["cari"].forEach(i => $id(i).addEventListener("input", render));
  ["urut", "pedas"].forEach(i => $id(i).addEventListener("change", render));
  window.onFavChange = () => { if (state.kat === "Favorit") render(); };
  render();
}

/* ===================== KERANJANG & CHECKOUT ===================== */
function initKeranjang() {
  const daftar = $id("daftar");
  let persen = load(KEY_PROMO, {persen: 0}).persen;
  const tipe = () => $id("tipe").value;

  function renderCart() {
    const cart = getCart(), ids = Object.keys(cart);
    daftar.innerHTML = !ids.length ? "<p class='kosong'>Pesanan masih kosong. <a href='menu.html'>Pilih menu dulu</a>.</p>" : ids.map(id => {
      const m = cari(id);
      return `<div class="baris"><span class="mini-piring" aria-hidden="true">${m.emoji}</span>
      <div class="info"><strong>${m.nama}</strong><br><small>${rupiah(m.harga)} × ${cart[id]} = ${rupiah(m.harga * cart[id])}</small></div>
      <div class="qty"><button data-act="kurang" data-id="${id}" aria-label="Kurangi">−</button><span>${cart[id]}</span><button data-act="tambah" data-id="${id}" aria-label="Tambah">+</button></div>
      <button class="btn bahaya kecil" data-act="hapus" data-id="${id}">Hapus</button></div>`;
    }).join("");
    const h = hitung(persen, tipe() === "Antar" ? ONGKIR : 0);
    $id("r-sub").textContent = rupiah(h.sub);
    $id("r-diskon").textContent = "− " + rupiah(h.diskon);
    $id("r-pajak").textContent = rupiah(h.pajak);
    $id("r-ongkir").textContent = rupiah(h.ongkir);
    $id("r-total").textContent = rupiah(h.total);
    $id("qris-total").textContent = rupiah(h.total);
    if (!$id("qris-box").hidden) gambarQris($id("qris-gambar"), h.total);
    updateBadge();
  }
  document.addEventListener("kedai:cart", renderCart);
  daftar.addEventListener("click", e => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const id = Number(b.dataset.id);
    ubahQty(id, b.dataset.act === "tambah" ? 1 : b.dataset.act === "kurang" ? -1 : -(getCart()[id] || 0));
  });
  $id("kosongkan").addEventListener("click", () => {
    if (confirm("Kosongkan semua pesanan?")) { save(KEY_CART, {}); renderCart(); }
  });

  $("#btn-promo").on("click", function () {
    const kode = $("#kode").val().trim().toUpperCase();
    const $p = $("#pesan-promo").removeClass("ok err");
    if (PROMO[kode]) {
      persen = PROMO[kode]; save(KEY_PROMO, {persen, kode});
      $p.addClass("ok").text("Kode " + kode + " dipakai: diskon " + persen + "%").slideDown();
    } else {
      persen = 0; save(KEY_PROMO, {persen: 0});
      $p.addClass("err").text("Kode tidak valid. Coba NUSANTARA10 atau HEMAT5.").slideDown();
    }
    renderCart();
  });

  $id("tipe").addEventListener("change", () => {
    $id("f-alamat").hidden = tipe() !== "Antar";
    $id("f-meja").hidden = tipe() !== "Makan di tempat";
    renderCart();
  });
  document.querySelectorAll('input[name="bayar"]').forEach(r => r.addEventListener("change", () => {
    $id("qris-box").hidden = $id("form-order").elements.bayar.value !== "QRIS";
    renderCart();
  }));

  function setErr(field, msg) {
    const box = $id(field);
    box.classList.toggle("salah", !!msg);
    box.querySelector(".error").textContent = msg || "";
    return !msg;
  }
  function validasi() {
    const f = $id("form-order");
    const nama = f.elements.nama.value.trim(), hp = f.elements.hp.value.trim(), meja = Number(f.elements.meja.value);
    let ok = true;
    ok = setErr("f-nama", nama.length < 3 ? "Nama minimal 3 huruf." : /\d/.test(nama) ? "Nama tidak boleh berisi angka." : "") && ok;
    ok = setErr("f-hp", /^(08|628)\d{8,11}$/.test(hp) ? "" : "Nomor HP harus diawali 08 atau 628 (10–13 digit).") && ok;
    ok = setErr("f-meja", tipe() === "Makan di tempat" && !(meja >= 1 && meja <= 20) ? "Isi nomor meja 1–20." : "") && ok;
    ok = setErr("f-alamat", tipe() === "Antar" && f.elements.alamat.value.trim().length < 10 ? "Alamat antar minimal 10 karakter." : "") && ok;
    ok = setErr("f-bayar", f.elements.bayar.value ? "" : "Pilih metode pembayaran.") && ok;
    return ok;
  }
  $id("form-order").addEventListener("submit", e => {
    e.preventDefault();
    const cart = getCart();
    if (!Object.keys(cart).length) { toast("Pesanan masih kosong"); return; }
    if (!validasi()) { toast("Periksa kembali isian formulir"); return; }
    const f = e.target;
    const items = Object.keys(cart).map(id => { const m = cari(id); return {nama: m.nama, qty: cart[id], harga: m.harga}; });
    const ts = Date.now();
    const order = {
      id: "KN-" + String(ts).slice(-6), ts, waktu: new Date(ts).toLocaleString("id-ID"),
      nama: f.elements.nama.value.trim(), hp: f.elements.hp.value.trim(), tipe: tipe(), meja: f.elements.meja.value,
      alamat: f.elements.alamat.value.trim(), bayar: f.elements.bayar.value, catatan: f.elements.catatan.value.trim(),
      items, ringkasan: ringkas(items, persen, tipe() === "Antar" ? ONGKIR : 0)
    };
    const all = load(KEY_ORD, []);
    all.unshift(order);
    save(KEY_ORD, all);
    save(KEY_CART, {}); save(KEY_PROMO, {persen: 0});
    updateBadge();
    $id("area-order").hidden = true;
    $id("struk").hidden = false;
    $id("struk-isi").innerHTML = strukHTML(order);
    $id("wa").href = linkWA(order);
    isiQris($id("struk-isi"));
    updateTracker();
    window.scrollTo({top: 0, behavior: "smooth"});
  });
  $id("tipe").dispatchEvent(new Event("change"));
}

/* ===================== RIWAYAT ===================== */
function initRiwayat() {
  const box = $id("riwayat");
  function render() {
    const all = load(KEY_ORD, []);
    $id("hapus-semua").hidden = !all.length;
    if (!all.length) { box.innerHTML = "<p class='kosong'>Belum ada pesanan. <a href='menu.html'>Mulai memesan</a>.</p>"; return; }
    box.innerHTML = all.map((o, i) => `<article class="pesanan"><header>
      <div><strong>${o.id}</strong> <span class="status status-live" data-ts="${o.ts}"></span><br><small>${o.waktu}, ${esc(o.nama)}, ${o.tipe}</small></div>
      <div><strong>${rupiah(o.ringkasan.total)}</strong> <button class="btn garis kecil toggle" aria-expanded="false">Detail</button></div></header>
      <div class="detail">${strukHTML(o)}<button class="btn sekunder kecil" data-ulang="${i}">Pesan lagi</button></div></article>`).join("");
    isiQris(box);
    updateTracker();
  }
  $(box).on("click", ".toggle", function () {
    const $d = $(this).closest(".pesanan").find(".detail");
    $d.slideToggle(200);
    $(this).attr("aria-expanded", $d.is(":visible") ? "false" : "true");
  });
  box.addEventListener("click", e => {
    const b = e.target.closest("[data-ulang]");
    if (!b) return;
    const o = load(KEY_ORD, [])[b.dataset.ulang], cart = {};
    o.items.forEach(it => { const m = MENU.find(x => x.nama === it.nama); if (m) cart[m.id] = it.qty; });
    save(KEY_CART, cart); updateBadge();
    location.href = "keranjang.html";
  });
  $id("hapus-semua").addEventListener("click", () => {
    if (confirm("Hapus semua riwayat pesanan?")) { localStorage.removeItem(KEY_ORD); render(); }
  });
  render();
}

/* ===================== DASHBOARD ===================== */
function initDashboard() {
  function render() {
    const all = load(KEY_ORD, []);
    let pendapatan = 0, itemTerjual = 0;
    const terlaris = {}, metode = {}, harian = {};
    for (const o of all) {
      pendapatan += o.ringkasan.total;
      metode[o.bayar] = (metode[o.bayar] || 0) + 1;
      const hari = new Date(o.ts).toDateString();
      harian[hari] = (harian[hari] || 0) + o.ringkasan.total;
      for (const it of o.items) { itemTerjual += it.qty; terlaris[it.nama] = (terlaris[it.nama] || 0) + it.qty; }
    }
    const kpi = [["Pendapatan", rupiah(pendapatan)], ["Jumlah pesanan", all.length], ["Porsi terjual", itemTerjual], ["Rata-rata per pesanan", rupiah(all.length ? pendapatan / all.length : 0)]];
    $id("kpi").innerHTML = kpi.map(k => `<div class="panel"><span>${k[0]}</span><strong>${k[1]}</strong></div>`).join("");

    // grafik 7 hari
    const hari7 = [];
    for (let d = 6; d >= 0; d--) { const t = new Date(); t.setDate(t.getDate() - d); hari7.push(t); }
    const maks = Math.max(1, ...hari7.map(t => harian[t.toDateString()] || 0));
    $id("chart7").innerHTML = hari7.map(t => {
      const v = harian[t.toDateString()] || 0;
      return `<div class="kolom" title="${rupiah(v)}"><i style="height:${Math.round(v / maks * 100)}%"></i>${t.toLocaleDateString("id-ID", {weekday: "short"})}</div>`;
    }).join("");

    const urut = Object.entries(terlaris).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const m1 = urut.length ? urut[0][1] : 1;
    $id("terlaris").innerHTML = urut.length ? urut.map(([n, q]) => `<div class="bar-h">${esc(n)} <strong>${q}</strong><div><i style="width:${q / m1 * 100}%"></i></div></div>`).join("") : "<p class='kosong'>Belum ada data.</p>";
    const mk = Math.max(1, ...Object.values(metode));
    $id("metode").innerHTML = Object.keys(metode).length ? Object.entries(metode).map(([n, q]) => `<div class="bar-h">${esc(n)} <strong>${q}</strong><div><i style="width:${q / mk * 100}%"></i></div></div>`).join("") : "<p class='kosong'>Belum ada data.</p>";
    $id("tabel").innerHTML = "<thead><tr><th>No.</th><th>Pemesan</th><th>Total</th><th>Bayar</th><th>Status</th></tr></thead><tbody>"
      + all.slice(0, 8).map(o => `<tr><td>${o.id}</td><td>${esc(o.nama)}</td><td>${rupiah(o.ringkasan.total)}</td><td>${esc(o.bayar)}</td><td><span class="status status-live" data-ts="${o.ts}"></span></td></tr>`).join("") + "</tbody>";
    updateTracker();
  }
  $id("seed").addEventListener("click", () => {
    const nama = ["Andi", "Budi", "Citra", "Dewi", "Eko", "Fitri", "Gilang", "Hana"], bayar = ["Tunai", "QRIS", "Transfer Bank"], tipe = ["Makan di tempat", "Bawa pulang", "Antar"];
    const all = load(KEY_ORD, []);
    for (let n = 0; n < 14; n++) {
      const ts = Date.now() - Math.floor(Math.random() * 6.5 * 86400000) - 120000;
      const items = [];
      for (let k = 0; k < 1 + Math.floor(Math.random() * 3); k++) {
        const m = MENU[Math.floor(Math.random() * MENU.length)];
        items.push({nama: m.nama, qty: 1 + Math.floor(Math.random() * 3), harga: m.harga});
      }
      const t = tipe[Math.floor(Math.random() * 3)];
      all.push({id: "KN-" + String(ts).slice(-6), ts, waktu: new Date(ts).toLocaleString("id-ID"), nama: nama[n % nama.length], hp: "081234567890",
        tipe: t, meja: "3", alamat: "Jl. Contoh No. 1, Serang", bayar: bayar[Math.floor(Math.random() * 3)], catatan: "", items, ringkasan: ringkas(items, 0, t === "Antar" ? ONGKIR : 0)});
    }
    all.sort((a, b) => b.ts - a.ts);
    save(KEY_ORD, all); render(); toast("14 data contoh ditambahkan");
  });
  $id("ekspor").addEventListener("click", () => {
    const all = load(KEY_ORD, []);
    if (!all.length) { toast("Belum ada data untuk diekspor"); return; }
    let csv = "No,Waktu,Nama,HP,Tipe,Bayar,Item,Total\n";
    for (const o of all) csv += [o.id, o.waktu, o.nama, o.hp, o.tipe, o.bayar, o.items.map(i => i.qty + "x " + i.nama).join("; "), o.ringkasan.total].map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",") + "\n";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], {type: "text/csv"}));
    a.download = "pesanan-kedai-nusantara.csv";
    a.click();
  });
  $id("reset").addEventListener("click", () => { if (confirm("Hapus semua data pesanan?")) { localStorage.removeItem(KEY_ORD); render(); } });
  render();
}

/* ===================== KONTAK ===================== */
function initKontak() {
  const f = $id("form-kontak");
  f.addEventListener("submit", e => {
    e.preventDefault();
    const cek = {
      "k-nama": f.elements.nama.value.trim().length < 3 ? "Nama minimal 3 huruf." : "",
      "k-email": /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.elements.email.value.trim()) ? "" : "Format email belum benar.",
      "k-pesan": f.elements.pesan.value.trim().length < 10 ? "Pesan minimal 10 karakter." : ""
    };
    let ok = true;
    for (const id in cek) {
      $id(id).classList.toggle("salah", !!cek[id]);
      $id(id).querySelector(".error").textContent = cek[id];
      if (cek[id]) ok = false;
    }
    if (ok) {
      const pesan = load("kedai_pesan", []);
      pesan.push({nama: f.elements.nama.value.trim(), email: f.elements.email.value.trim(), pesan: f.elements.pesan.value.trim(), waktu: new Date().toISOString()});
      save("kedai_pesan", pesan);
      f.reset(); toast("Pesan terkirim. Terima kasih!");
    }
  });
  $(".faq button").on("click", function () { $(this).next("div").slideToggle(200).siblings("div").slideUp(150); });
}

/* ===================== GLOBAL ===================== */
function initGlobal() {
  // tema
  const tombol = $id("tema");
  const setLabel = () => tombol.textContent = document.documentElement.dataset.tema === "gelap" ? "☀" : "🌙";
  setLabel();
  tombol.addEventListener("click", () => {
    const baru = document.documentElement.dataset.tema === "gelap" ? "terang" : "gelap";
    document.documentElement.dataset.tema = baru;
    localStorage.setItem(KEY_TEMA, baru);
    setLabel();
  });
  // drawer
  $("#buka-drawer").on("click", () => bukaDrawer(true));
  $("#tutup-drawer, #overlay").on("click", () => bukaDrawer(false));
  document.addEventListener("keydown", e => { if (e.key === "Escape") bukaDrawer(false); });

  // klik global: tambah, detail, favorit, qty di drawer
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-add]");
    if (add) { const id = Number(add.dataset.add); ubahQty(id, 1); toast(cari(id).nama + " ditambahkan"); return; }
    const det = e.target.closest("[data-detail]");
    if (det) { bukaDetail(Number(det.dataset.detail)); return; }
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const id = Number(fav.dataset.fav);
      let list = getFav();
      list = list.includes(id) ? list.filter(x => x !== id) : list.concat(id);
      save(KEY_FAV, list);
      const on = list.includes(id);
      document.querySelectorAll(`[data-fav="${id}"]`).forEach(b => { b.classList.toggle("aktif", on); b.textContent = on ? "♥" : "♡"; b.setAttribute("aria-pressed", on); });
      toast(on ? "Ditambahkan ke favorit" : "Dihapus dari favorit");
      if (window.onFavChange) window.onFavChange();
      return;
    }
    const act = e.target.closest("#drawer [data-act]");
    if (act) ubahQty(Number(act.dataset.id), act.dataset.act === "tambah" ? 1 : -1);
  });
  // dialog detail
  const dlg = $id("dlg");
  dlg.addEventListener("click", e => {
    if (e.target === dlg || e.target.closest("[data-tutup]")) { dlg.close(); return; }
    const q = e.target.closest("[data-q]");
    if (q) { const s = $id("dq"); s.textContent = Math.max(1, Math.min(20, Number(s.textContent) + Number(q.dataset.q))); return; }
    const a = e.target.closest("[data-addqty]");
    if (a) { const n = Number($id("dq").textContent), id = Number(a.dataset.addqty); ubahQty(id, n); dlg.close(); toast(n + "× " + cari(id).nama + " ditambahkan"); }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initGlobal();
  updateBadge();
  switch (document.body.dataset.page) {
    case "beranda": initBeranda(); break;
    case "menu": initMenu(); break;
    case "keranjang": initKeranjang(); break;
    case "riwayat": initRiwayat(); break;
    case "dashboard": initDashboard(); break;
    case "kontak": initKontak(); break;
  }
  setInterval(updateTracker, 1000);
});
