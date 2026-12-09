// Camada de dados da FASE: Supabase (produção) ou localStorage (demo)
(function () {
  const CFG = window.FASE_CONFIG || {};
  const SIZES = ["P", "M", "G", "GG"];
  const C = {
    offwhite: { name: "Off-white", hex: "#F3EEE6" },
    terracota: { name: "Terracota", hex: "#A9452F" },
    vermelha: { name: "Vermelha", hex: "#B3262B" },
    rosa: { name: "Rosa", hex: "#E58BA0" },
    verde: { name: "Verde", hex: "#0F5E58" },
    preta: { name: "Preta", hex: "#1D1D1D" },
    nude: { name: "Nude", hex: "#EBD3C0" },
    verdeMusgo: { name: "Verde", hex: "#1F5A3A" },
    marrom: { name: "Marrom", hex: "#5A3527" },
    marinho: { name: "Marinho", hex: "#1C2742" },
    cinza: { name: "Cinza", hex: "#8E959E" },
    rosaClaro: { name: "Rosa", hex: "#E9B9C3" },
  };

  function mk(id, name, price, colors, desc, sort) {
    const stock = {};
    colors.forEach((c) => SIZES.forEach((s) => (stock[c.name + "|" + s] = 5)));
    return { id, name, price, description: desc, image: "img/" + id + ".jpg", active: true, promo: price === 40, sort, colors, sizes: SIZES.slice(), stock };
  }

  const SEED = [
    mk("tres-lacos", "T-shirt Três Laços", 40, [C.offwhite], "Malha macia com três lacinhos vermelhos estampados.", 1),
    mk("o-nome-jesus", "T-shirt O Nome Jesus", 40, [C.terracota], "Estampa “O nome Jesus, acima de todos” em dourado.", 2),
    mk("abencoada", "T-shirt Abençoada", 40, [C.vermelha], "Escrita “Abençoada” delicada no colo.", 3),
    mk("estampa-jesus", "T-shirt Estampa Jesus", 40, [C.terracota], "Jesus na frente e nas costas, estampa dourada.", 4),
    mk("poa-coracao", "T-shirt Poá de Coração", 40, [C.terracota, C.rosa, C.verde], "Poá de coraçõezinhos brancos.", 5),
    mk("coracoes-dourados", "T-shirt Corações Dourados", 40, [C.preta], "Corações dourados desenhados à mão.", 6),
    mk("coracao-onca", "T-shirt Coração e Onça", 40, [C.nude], "Quadrados de corações com detalhe em onça.", 7),
    mk("bordado-flores", "T-shirt Bordado de Flores", 50, [C.preta], "Bordado floral delicado no peito.", 8),
    mk("baby-look-pingente", "Baby Look c/ Pingente", 50, [C.verdeMusgo, C.vermelha, C.marrom, C.marinho], "Modelagem baby look com pingente de coração dourado.", 9),
    mk("listrada-coracao", "T-shirt Listrada Bordado Coração", 60, [C.cinza, C.terracota, C.marinho, C.rosaClaro], "Listrada com gola contrastante e coração bordado.", 10),
    mk("trico", "T-shirt Tricô", 60, [C.terracota], "Malha tricô com etiqueta bordada.", 11),
  ];

  const DEFAULT_SETTINGS = {
    whatsapp: CFG.DEFAULT_WHATSAPP || "", instagram: CFG.INSTAGRAM || "", aviso: "",
    entrega: "Entregamos via Uber", pagamento: "Pix ou cartão em até 3x", parcelas: "3", medidas: "",
    promo_ativa: "1", promo_qtd: "3", promo_preco: "100", promo_titulo: "Promoção de lançamento",
    promo_texto: "Para comemorar nossa estreia, preparamos uma oferta especial para você!",
  };

  const useSupabase = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
  let sb = null;
  if (useSupabase) sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);

  // ---------- helpers localStorage (seguros) ----------
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  };
  const mem = {};
  function lsGet(k, d) { const v = LS.get(k, undefined); return v !== undefined ? v : (mem[k] !== undefined ? mem[k] : d); }
  function lsSet(k, v) { mem[k] = v; LS.set(k, v); }

  function normalize(p) {
    return {
      id: p.id, name: p.name || "", price: Number(p.price) || 0, description: p.description || "",
      image: p.image || "", active: p.active !== false, promo: p.promo === true, sort: Number(p.sort) || 0,
      colors: Array.isArray(p.colors) ? p.colors : [], sizes: Array.isArray(p.sizes) ? p.sizes : [],
      stock: p.stock && typeof p.stock === "object" ? p.stock : {},
    };
  }

  const Store = {
    mode: useSupabase ? "supabase" : "demo",
    SIZES,

    async getProducts({ includeInactive = false } = {}) {
      let list;
      if (sb) {
        const { data, error } = await sb.from("products").select("*").order("sort");
        if (error) throw error;
        list = data.map(normalize);
      } else {
        list = lsGet("fase_products", null);
        if (!list) { list = JSON.parse(JSON.stringify(SEED)); lsSet("fase_products", list); }
        list = list.map(normalize).sort((a, b) => a.sort - b.sort);
      }
      return includeInactive ? list : list.filter((p) => p.active);
    },

    async saveProduct(p) {
      p = normalize(p);
      if (sb) {
        const { error } = await sb.from("products").upsert(p);
        if (error) throw error;
      } else {
        const list = lsGet("fase_products", JSON.parse(JSON.stringify(SEED)));
        const i = list.findIndex((x) => x.id === p.id);
        if (i >= 0) list[i] = p; else list.push(p);
        lsSet("fase_products", list);
      }
      return p;
    },

    async deleteProduct(id) {
      if (sb) {
        const { error } = await sb.from("products").delete().eq("id", id);
        if (error) throw error;
      } else {
        lsSet("fase_products", lsGet("fase_products", []).filter((x) => x.id !== id));
      }
    },

    async getSettings() {
      if (sb) {
        const { data, error } = await sb.from("settings").select("*");
        if (error) throw error;
        const o = { ...DEFAULT_SETTINGS };
        data.forEach((r) => (o[r.key] = r.value));
        return o;
      }
      return { ...DEFAULT_SETTINGS, ...lsGet("fase_settings", {}) };
    },

    async saveSettings(obj) {
      if (sb) {
        const rows = Object.entries(obj).map(([key, value]) => ({ key, value: String(value ?? "") }));
        const { error } = await sb.from("settings").upsert(rows);
        if (error) throw error;
      } else {
        lsSet("fase_settings", { ...lsGet("fase_settings", {}), ...obj });
      }
    },

    async uploadImage(file) {
      if (sb) {
        const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
        const path = Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;
        const { error } = await sb.storage.from(CFG.STORAGE_BUCKET).upload(path, file, { upsert: false, contentType: file.type });
        if (error) throw error;
        return sb.storage.from(CFG.STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
      }
      // demo: reduz e guarda como dataURL
      return await shrink(file, 800);
    },

    // ---------- autenticação ----------
    async session() {
      if (sb) { const { data } = await sb.auth.getSession(); return data.session; }
      try { return sessionStorage.getItem("fase_admin") === "1" ? { demo: true } : null; } catch (e) { return mem.admin ? { demo: true } : null; }
    },
    async login(email, password) {
      if (sb) {
        const { data, error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw new Error(/confirm/i.test(error.message) ? "Confirme seu e-mail pelo link enviado antes de entrar." : "E-mail ou senha incorretos.");
        return data.session;
      }
      if (password !== CFG.DEMO_ADMIN_PASSWORD) throw new Error("Senha incorreta.");
      mem.admin = true; try { sessionStorage.setItem("fase_admin", "1"); } catch (e) {}
      return { demo: true };
    },
    async signup(email, password) {
      if (!sb) throw new Error("Indisponível no modo demo.");
      const { error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.href.split("#")[0] } });
      if (error) throw new Error(error.message);
    },
    async logout() {
      if (sb) await sb.auth.signOut();
      mem.admin = false; try { sessionStorage.removeItem("fase_admin"); } catch (e) {}
    },

    // ---------- pedidos ----------
    async createOrder(o) {
      const row = {
        customer_name: String(o.customer_name || "").slice(0, 120),
        note: String(o.note || "").slice(0, 500),
        payment: String(o.payment || "").slice(0, 60),
        items: o.items, total: Number(o.total) || 0, discount: Number(o.discount) || 0, status: "novo",
      };
      if (sb) {
        const { error } = await sb.from("orders").insert(row);
        if (error) throw error;
      } else {
        const list = lsGet("fase_orders", []);
        list.unshift({ ...row, id: "d" + Date.now(), created_at: new Date().toISOString() });
        lsSet("fase_orders", list.slice(0, 300));
      }
    },
    async getOrders() {
      if (sb) {
        const { data, error } = await sb.from("orders").select("*").order("created_at", { ascending: false }).limit(300);
        if (error) throw error;
        return data;
      }
      return lsGet("fase_orders", []);
    },
    async setOrderStatus(id, status) {
      if (sb) {
        const { error } = await sb.from("orders").update({ status }).eq("id", id);
        if (error) throw error;
      } else {
        const list = lsGet("fase_orders", []);
        const o = list.find((x) => x.id === id); if (o) o.status = status;
        lsSet("fase_orders", list);
      }
    },
    // aplica delta no estoque (-1 = baixa, +1 = devolve). Retorna avisos de falta.
    async adjustStock(items, sign) {
      const products = await Store.getProducts({ includeInactive: true });
      const warn = [], touched = {};
      items.forEach((it) => {
        const p = products.find((x) => x.id === it.id);
        if (!p) { warn.push(it.name + " (produto não existe mais)"); return; }
        const k = it.color + "|" + it.size, cur = Number(p.stock[k] || 0);
        let next = cur + sign * Number(it.qty || 0);
        if (next < 0) { warn.push(`${p.name} ${it.color}/${it.size}: tinha ${cur}, pedido ${it.qty}`); next = 0; }
        p.stock[k] = next; touched[p.id] = p;
      });
      for (const p of Object.values(touched)) await Store.saveProduct(p);
      return warn;
    },

    async resetDemo() { lsSet("fase_products", JSON.parse(JSON.stringify(SEED))); lsSet("fase_settings", {}); },
    SEED,
  };

  function shrink(file, max) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const s = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.82));
        };
        img.onerror = rej; img.src = r.result;
      };
      r.onerror = rej; r.readAsDataURL(file);
    });
  }

  // utilidades compartilhadas
  Store.money = (v) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  Store.esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  Store.safeUrl = (u) => (/^(https:\/\/|img\/|data:image\/)/.test(String(u || "")) ? u : "");
  Store.qty = (p, color, size) => Number(p.stock[color + "|" + size] || 0);
  // Promoção "leve N por R$ X": agrupa as peças participantes (as mais caras primeiro)
  Store.promoInfo = (settings) => {
    const on = String(settings.promo_ativa) === "1";
    const qtd = parseInt(settings.promo_qtd, 10), preco = Number(String(settings.promo_preco).replace(",", "."));
    return { on: on && qtd >= 2 && preco > 0, qtd, preco };
  };
  Store.calcCart = (lines, settings) => {
    // lines: [{price, qty, promo}]
    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
    const pr = Store.promoInfo(settings);
    let discount = 0, groups = 0, eligible = 0;
    if (pr.on) {
      const units = [];
      lines.forEach((l) => { if (l.promo) for (let i = 0; i < l.qty; i++) units.push(l.price); });
      eligible = units.length;
      units.sort((a, b) => b - a);
      groups = Math.floor(units.length / pr.qtd);
      const full = units.slice(0, groups * pr.qtd).reduce((a, b) => a + b, 0);
      discount = Math.max(0, Math.round((full - groups * pr.preco) * 100) / 100);
    }
    const missing = pr.on && eligible > 0 ? (pr.qtd - (eligible % pr.qtd)) % pr.qtd : 0;
    return { subtotal, discount, total: subtotal - discount, groups, eligible, missing, promo: pr };
  };
  Store.totalQty = (p) => Object.values(p.stock || {}).reduce((a, b) => a + (Number(b) || 0), 0);

  window.FaseStore = Store;
})();
