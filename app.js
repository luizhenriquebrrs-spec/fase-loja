(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const brl = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  const byId = Object.fromEntries(PRODUTOS.map((p) => [p.id, p]));
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  const CATS = [
    { id: "todas", nome: "Todas", titulo: "Todos os produtos", fn: () => true },
    { id: "fe", nome: "Fé", img: "img/o-nome-jesus.jpg", fn: (p) => p.categorias.includes("fe") },
    { id: "coracoes", nome: "Corações", img: "img/coracoes-dourados.jpg", fn: (p) => p.categorias.includes("coracoes") },
    { id: "delicadas", nome: "Delicadas", img: "img/bordado-flores.jpg", fn: (p) => p.categorias.includes("delicadas") },
    { id: "ate40", nome: "Até R$ 40", img: "img/poa-coracao.jpg", fn: (p) => p.preco <= 40 },
  ];

  $("#minPrice").textContent = brl(Math.min(...PRODUTOS.map((p) => p.preco)));

  /* ---------- Sacola (salva no aparelho) ---------- */
  let bag = [];
  try { bag = JSON.parse(localStorage.getItem("fase-sacola")) || []; } catch {}
  bag = bag.filter((i) => byId[i.id]);
  const saveBag = () => localStorage.setItem("fase-sacola", JSON.stringify(bag));

  /* ---------- Categorias ---------- */
  const state = { cat: "todas", q: "", sort: "" };
  $("#cats").innerHTML = CATS.map(
    (c, i) => `<button class="cat" style="--i:${i}" data-cat="${c.id}" aria-pressed="${c.id === state.cat}">
      <span class="cat-img ${c.img ? "" : "cat-all"}">${c.img ? `<img src="${c.img}" alt="" loading="lazy">` : "F"}</span>
      ${c.nome}
    </button>`
  ).join("");
  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest(".cat");
    if (!b) return;
    state.cat = b.dataset.cat;
    $$(".cat").forEach((c) => c.setAttribute("aria-pressed", c === b));
    render();
    $(".tools").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- Busca e ordem ---------- */
  $("#search").addEventListener("input", (e) => { state.q = norm(e.target.value.trim()); render(); });
  $("#sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });

  /* ---------- Produtos ---------- */
  function render() {
    const cat = CATS.find((c) => c.id === state.cat);
    let lista = PRODUTOS.filter(cat.fn).filter((p) => !state.q || norm(p.nome + " " + p.desc).includes(state.q));
    if (state.sort === "asc") lista = [...lista].sort((a, b) => a.preco - b.preco);
    if (state.sort === "desc") lista = [...lista].sort((a, b) => b.preco - a.preco);
    if (state.sort === "az") lista = [...lista].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

    $("#listTitle").textContent = cat.titulo || cat.nome;
    $("#count").textContent = `${lista.length} ${lista.length === 1 ? "peça" : "peças"}`;
    $("#empty").hidden = !!lista.length;
    $("#grid").innerHTML = lista
      .map(
        (p, i) => `
      <li class="card pre">
        <button class="card-img" data-id="${p.id}" aria-label="Ver ${p.nome}">
          <img src="${p.img}" alt="${p.nome}" loading="${i < 4 ? "eager" : "lazy"}" width="600" height="750">
          ${p.cores.length ? `<span class="card-dots">${p.cores.map((c) => `<i style="background:${c.hex}"></i>`).join("")}</span>` : ""}
        </button>
        <p class="card-name">${p.nome}</p>
        <p class="card-price">${brl(p.preco)}</p>
        <button class="card-buy" data-id="${p.id}">Comprar</button>
      </li>`
      )
      .join("");
    revealCards();
  }

  /* ---------- Cards aparecem ao rolar ---------- */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((ents) => {
        let n = performance.now() < 1200 ? 6 : 0; // na abertura, espera o topo entrar
        ents.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.style.setProperty("--d", `${n++ * 70}ms`);
          en.target.classList.remove("pre");
          io.unobserve(en.target);
        });
      }, { rootMargin: "0px 0px -40px 0px" })
    : null;
  function revealCards() {
    $$("#grid .card").forEach((c) => (io ? io.observe(c) : c.classList.remove("pre")));
  }
  $("#grid").addEventListener("click", (e) => {
    const b = e.target.closest("[data-id]");
    if (b) openProduct(b.dataset.id);
  });

  /* ---------- Sheets ---------- */
  let lastFocus = null;
  function openSheet(el) {
    lastFocus = document.activeElement;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    document.body.classList.add("locked");
    $(".p-scroll", el).scrollTop = 0;
    setTimeout(() => $(".sheet-close", el).focus({ preventScroll: true }), 50);
  }
  function closeSheet(el) {
    el.classList.remove("open");
    el.setAttribute("aria-hidden", "true");
    if (!$(".sheet.open")) document.body.classList.remove("locked");
    lastFocus?.focus?.({ preventScroll: true });
  }
  $$(".sheet").forEach((s) => s.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeSheet(s); }));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".sheet.open").forEach(closeSheet); });

  /* ---------- Ficha da peça ---------- */
  const sel = { id: null, cor: null, tam: null };
  function openProduct(id) {
    const p = byId[id];
    Object.assign(sel, { id, cor: p.cores[0]?.nome || null, tam: null });
    $("#pImg").src = p.img;
    $("#pImg").alt = p.nome;
    $("#pName").textContent = p.nome;
    $("#pPrice").textContent = brl(p.preco);
    $("#pDesc").textContent = p.desc;
    $("#pHint").hidden = true;
    $("#pColorsWrap").hidden = !p.cores.length;
    $("#pColors").innerHTML = p.cores
      .map((c) => `<button class="swatch" style="background:${c.hex}" data-cor="${c.nome}" aria-label="${c.nome}" aria-pressed="${c.nome === sel.cor}"></button>`)
      .join("");
    $("#pColorName").textContent = sel.cor || "";
    $("#pSizes").innerHTML = LOJA.tamanhos.map((t) => `<button class="size" data-tam="${t}" aria-pressed="false">${t}</button>`).join("");
    openSheet($("#productSheet"));
  }
  $("#pColors").addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (!b) return;
    sel.cor = b.dataset.cor;
    $$(".swatch", $("#pColors")).forEach((s) => s.setAttribute("aria-pressed", s === b));
    $("#pColorName").textContent = sel.cor;
  });
  $("#pSizes").addEventListener("click", (e) => {
    const b = e.target.closest(".size");
    if (!b) return;
    sel.tam = b.dataset.tam;
    $$(".size", $("#pSizes")).forEach((s) => s.setAttribute("aria-pressed", s === b));
    $("#pHint").hidden = true;
  });
  $("#pAdd").addEventListener("click", () => {
    if (!sel.tam) {
      const h = $("#pHint");
      h.hidden = false;
      h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake");
      h.scrollIntoView({ block: "nearest", behavior: "smooth" });
      return;
    }
    const found = bag.find((i) => i.id === sel.id && i.cor === sel.cor && i.tam === sel.tam);
    if (found) found.qtd++;
    else bag.push({ id: sel.id, cor: sel.cor, tam: sel.tam, qtd: 1 });
    saveBag();
    flyToBag();
    renderBag(true);
    closeSheet($("#productSheet"));
    toast("Adicionada à sacola");
  });

  /* ---------- Foto voa até a sacola ---------- */
  function flyToBag() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = $("#pImg");
    const r = img.getBoundingClientRect();
    const clone = img.cloneNode();
    clone.removeAttribute("id");
    clone.className = "fly";
    Object.assign(clone.style, { left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    document.body.appendChild(clone);
    const tx = innerWidth / 2 - (r.left + r.width / 2);
    const ty = innerHeight - 42 - (r.top + r.height / 2);
    clone.animate(
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${tx * 0.5}px, ${ty * 0.35}px) scale(.45)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${tx}px, ${ty}px) scale(.08)`, opacity: 0.4 },
      ],
      { duration: 750, easing: "cubic-bezier(.5,0,.3,1)" }
    ).onfinish = () => {
      clone.remove();
      const b = $("#bagbar");
      b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump");
    };
  }

  /* ---------- Sacola ---------- */
  function renderBag(bump) {
    const n = bag.reduce((s, i) => s + i.qtd, 0);
    const total = bag.reduce((s, i) => s + i.qtd * byId[i.id].preco, 0);
    const c = $("#bagCount");
    c.hidden = !n;
    c.textContent = n;
    if (bump) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
    $("#openBag").setAttribute("aria-label", `Abrir sacola, ${n} ${n === 1 ? "item" : "itens"}`);

    $("#bagbar").hidden = !n;
    $("#bagbarN").textContent = n;
    $("#bagbarTotal").textContent = brl(total);

    $("#bagEmpty").hidden = !!n;
    $("#bagFoot").hidden = !n;
    $("#bagCta").hidden = !n;
    $("#bagTotal").textContent = brl(total);
    $("#bagList").innerHTML = bag
      .map((i, idx) => {
        const p = byId[i.id];
        return `<li class="bag-item">
          <img src="${p.img}" alt="">
          <div>
            <h4>${p.nome}</h4>
            <p>${[i.cor, "Tam. " + i.tam].filter(Boolean).join(" · ")}</p>
            <p class="bi-price">${brl(p.preco * i.qtd)}</p>
          </div>
          <div class="qty">
            <button data-i="${idx}" data-d="-1" aria-label="Diminuir">−</button>
            <span>${i.qtd}</span>
            <button data-i="${idx}" data-d="1" aria-label="Aumentar">+</button>
          </div>
        </li>`;
      })
      .join("");
  }
  $("#bagList").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-i]");
    if (!b) return;
    const i = bag[+b.dataset.i];
    i.qtd += +b.dataset.d;
    if (i.qtd <= 0) bag.splice(+b.dataset.i, 1);
    saveBag();
    renderBag();
  });
  $("#openBag").addEventListener("click", () => openSheet($("#bagSheet")));
  $("#bagbar").addEventListener("click", () => openSheet($("#bagSheet")));

  const nome = $("#custName");
  nome.value = localStorage.getItem("fase-nome") || "";
  nome.addEventListener("input", () => localStorage.setItem("fase-nome", nome.value.trim()));

  $("#checkout").addEventListener("click", async () => {
    const total = bag.reduce((s, i) => s + i.qtd * byId[i.id].preco, 0);
    const linhas = bag.map((i) => {
      const p = byId[i.id];
      const det = [i.cor, "tam. " + i.tam].filter(Boolean).join(", ");
      return `• ${i.qtd}x ${p.nome} (${det}) — ${brl(p.preco * i.qtd)}`;
    });
    const quem = nome.value.trim();
    const msg = [`Olá, FASE! ${quem ? `Sou ${quem} e g` : "G"}ostaria de fazer este pedido:`, "", ...linhas, "", `Total: ${brl(total)}`].join("\n");

    if (LOJA.whatsapp) {
      window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
    } else {
      try { await navigator.clipboard.writeText(msg); toast("Pedido copiado! Cole na DM do Instagram"); } catch {}
      setTimeout(() => window.open(`https://ig.me/m/${LOJA.instagram}`, "_blank"), 900);
    }
  });
  if (LOJA.whatsapp) {
    const wa = $("#waTop");
    wa.href = `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent("Olá, FASE! Vim pelo site e tenho uma dúvida.")}`;
    wa.hidden = false;
  }
  if (!LOJA.whatsapp) {
    $("#checkoutLabel").textContent = "Enviar pedido pelo Instagram";
    $("#checkout").classList.remove("btn-wa");
    $("#checkout svg").remove();
  }

  /* ---------- Toast ---------- */
  let tt;
  function toast(t) {
    const el = $("#toast");
    el.textContent = t;
    el.classList.add("show");
    clearTimeout(tt);
    tt = setTimeout(() => el.classList.remove("show"), 2200);
  }

  render();
  renderBag();
})();
