import { useEffect, useState } from "react";
import { sb, DEF, EN, list, ls, lsSet, initAuth, useColl, saveOrder } from "./lib.js";
import Admin from "./Admin.jsx";

const SOC = [
  ["fb", "فيسبوك", "#1877f2", <b key="i">f</b>],
  ["ig", "إنستجرام", "#d6249f", <svg key="i" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="#fff" /></svg>],
  ["tt", "تيك توك", "#111", <b key="i">♪</b>],
  ["yt", "يوتيوب", "#e00", <svg key="i" viewBox="0 0 24 24" width="22" height="22"><rect x="2" y="5" width="20" height="14" rx="4" fill="#fff" /><path d="M10 9l5 3-5 3z" fill="#e00" /></svg>],
  ["tg", "تليجرام", "#229ed9", <svg key="i" viewBox="0 0 24 24" width="20" height="20" fill="#fff"><path d="M21 3L2 11l6 2 2 7 3-4 5 4z" /></svg>],
  ["x", "X", "#000", <b key="i">X</b>],
  ["wa", "واتساب", "#25a244", <svg key="i" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#fff" strokeWidth="2"><path d="M4 20l1.5-4.5A8 8 0 1 1 9 19z" /></svg>],
];
const PAGES = [["about", "من نحن"], ["contact", "اتصل بنا"], ["privacy", "سياسة الخصوصية"], ["terms", "الشروط والأحكام"]];
const isUrl = (u) => /^https?:\/\//i.test(u || "");

export default function App() {
  const [lang, setLang] = useState(() => ls("lang") || "ar");
  const [auth, setAuth] = useState({ uid: null, admin: false });
  const [hash, setHash] = useState(location.hash);
  const [cat, setCat] = useState("الكل");
  const [q, setQ] = useState("");
  const [cart, setCart] = useState({});
  const [fav, setFav] = useState(() => { try { return JSON.parse(ls("fav") || "{}"); } catch { return {}; } });
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(null);
  const [added, setAdded] = useState(null);
  const [cn, setCn] = useState("");
  const [ca, setCa] = useState("");

  const settingsDocs = useColl("settings"), prodDocs = useColl("products"), newsDocs = useColl("news");
  const orderDocs = useColl("orders", auth.admin);

  const S = Object.assign({}, DEF, (settingsDocs.find((d) => d.id === "site") || {}).data);
  const P = prodDocs.map((d) => ({ id: d.id, ...d.data })).sort((a, b) => String(b.id).localeCompare(String(a.id)));
  const N = newsDocs.map((d) => ({ id: d.id, ...d.data })).sort((a, b) => b.at - a.at);

  const t = (s) => (lang === "en" && EN[s] !== undefined ? EN[s] : s);
  const fmt = (n) => lang === "en" ? Number(n || 0).toLocaleString("en-US") + " EGP" : Number(n || 0).toLocaleString("ar-EG") + " جنيه";
  const dt = (at) => new Date(at).toLocaleDateString(lang === "en" ? "en-GB" : "ar-EG");
  const find = (id) => P.find((x) => x.id === id);
  const visible = P.filter((p) => p.visible !== false);

  useEffect(() => { initAuth().then(setAuth); }, []);
  useEffect(() => { const h = () => setHash(location.hash); window.addEventListener("hashchange", h); return () => window.removeEventListener("hashchange", h); }, []);
  useEffect(() => {
    const r = document.documentElement; r.lang = lang === "en" ? "en" : "ar"; r.dir = lang === "en" ? "ltr" : "rtl";
    document.title = t(S.name) + " | " + t("موبايلات وإكسسوارات");
  });
  useEffect(() => {
    const th = ls("theme"); if (th) document.documentElement.setAttribute("data-theme", th);
    const k = (e) => { if (e.key === "Escape") { setDrawer(false); setModal(null); } };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, []);

  const toggleLang = () => { const n = lang === "en" ? "ar" : "en"; setLang(n); lsSet("lang", n); setModal(null); };
  const toggleTheme = () => {
    const de = document.documentElement;
    const c = de.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
    const n = c === "dark" ? "light" : "dark"; de.setAttribute("data-theme", n); lsSet("theme", n);
  };
  const toggleFav = (id) => { const f = { ...fav }; if (f[id]) delete f[id]; else f[id] = true; setFav(f); lsSet("fav", JSON.stringify(f)); };
  const addCart = (id) => { setCart((c) => ({ ...c, [id]: (c[id] || 0) + 1 })); setAdded(id); setTimeout(() => setAdded((a) => (a === id ? null : a)), 900); };
  const incr = (id, d) => setCart((c) => { const n = { ...c }; n[id] = (n[id] || 0) + d; if (n[id] < 1) delete n[id]; return n; });

  const ids = Object.keys(cart).filter(find);
  const count = ids.reduce((a, id) => a + cart[id], 0);
  const total = ids.reduce((a, id) => a + cart[id] * find(id).price, 0);

  const sendOrder = () => {
    const lines = ids.map((id) => { const p = find(id); return "• " + p.name + " × " + cart[id] + " = " + fmt(p.price * cart[id]); });
    const o = { items: ids.map((id) => ({ name: find(id).name, qty: cart[id], price: find(id).price })), total, name: cn || "-", addr: ca || "-", status: "جديد", at: Date.now() };
    const msg = "طلب جديد من " + S.name + "\n" + lines.join("\n") + "\nالإجمالي: " + fmt(total) + "\nالاسم: " + o.name + "\nالعنوان: " + o.addr + "\nالدفع عند الاستلام";
    if (sb && auth.uid) saveOrder(auth.uid, o).catch(() => {});
    window.open("https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
  };

  const cats = list(S.cats);
  const qq = q.trim().toLowerCase();
  const shown = visible.filter((p) => (cat === "الكل" || (cat === "★ المفضلة" ? fav[p.id] : p.cat === cat)) && (!qq || ((p.name || "") + " " + (p.spec || "")).toLowerCase().includes(qq)));
  const admin = hash === "#admin";
  const pic = (p) => (p.img ? <img src={p.img} alt={p.name} /> : (p.name || "?").charAt(0));

  return (
    <>
      <header className="top"><div className="wrap bar">
        <h1 className="logo">{t(S.name)}</h1>
        <input className="in" id="q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("ابحث عن موبايل أو إكسسوار")} aria-label={t("بحث")} />
        <nav className="links" aria-label={t("الرئيسية")}><a href="#shop">{t("المنتجات")}</a><a href="#how">{t("طريقة الطلب")}</a><a href="#newsSec">{t("الأخبار")}</a></nav>
        {auth.admin && <a className="btn o" href="#admin">{t("لوحة الإدارة")}</a>}
        <button className="btn o" onClick={toggleLang} aria-label="Language">{lang === "en" ? "عربي" : "EN"}</button>
        <button className="btn o" onClick={toggleTheme} aria-label={t("تبديل الوضع")}>◐</button>
        <button className="btn" onClick={() => setDrawer(true)}>{t("السلة")}<b>{count}</b></button>
      </div></header>

      {admin ? (
        <Admin S={S} P={P} N={N} orderDocs={orderDocs} auth={auth} fmt={fmt} lang={lang} />
      ) : (
        <div>
          <section className="wrap"><div className="hero">
            <h2>{t(S.title)}</h2><p>{t(S.sub)}</p>
            <div className="tags">{list(S.tags).map((x) => <span key={x}>{t(x)}</span>)}</div>
            <div><button className="btn" onClick={() => setModal({ k: "cmp" })} style={{ background: "#fff", color: "#0b1f4b", marginTop: 16 }}>{t("قارن بين منتجين")}</button></div>
            <div className="stats">{[[visible.length, "منتج"], [cats.length, "قسم"], [N.length, "خبر"], ["عند الاستلام", "الدفع"]].map((x, i) => <div className="stat" key={i}><b>{typeof x[0] === "string" ? t(x[0]) : x[0]}</b><span>{t(x[1])}</span></div>)}</div>
          </div></section>
          <nav className="wrap chips" aria-label={t("الأقسام")}>
            {["الكل", "★ المفضلة", ...cats].map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{t(c)}</button>)}
          </nav>
          <main className="wrap" id="shop">
            <div className="grid">{shown.map((p) => (
              <article className="card" key={p.id}>
                <div className="pic">{pic(p)}</div>
                <div className="info">
                  <span className="state">{t(p.state)}</span>
                  <h3 style={{ cursor: "pointer" }} onClick={() => setModal({ k: "product", id: p.id })}>{p.name}</h3>
                  <small>{p.spec}</small>
                  <div className="row"><span className="price">{fmt(p.price)}</span>
                    <span style={{ display: "flex", gap: 6 }}>
                      <button className="btn o" aria-pressed={!!fav[p.id]} aria-label={t("المفضلة")} onClick={() => toggleFav(p.id)}>{fav[p.id] ? "♥" : "♡"}</button>
                      <button className="btn o" onClick={() => addCart(p.id)}>{added === p.id ? t("تمت الإضافة") : t("أضف للسلة")}</button>
                    </span></div>
                </div>
              </article>))}</div>
            {!shown.length && <div className="empty">{t("مفيش نتائج. جرّب كلمة تانية أو قسم تاني.")}</div>}
          </main>
          <section className="wrap" id="how"><h2>{t("إزاي تطلب؟")}</h2><div className="steps">
            {[["اختار منتجك", "تصفح الأقسام أو ابحث بالاسم."], ["ضيفه للسلة", "عدّل الكمية وراجع الإجمالي."], ["ابعت الطلب", "بيوصلنا على واتساب بكل التفاصيل."], ["استلم وادفع", "الدفع عند الاستلام بعد التأكيد."]].map((s, i) => <div className="step" key={i}><i>{i + 1}</i><h3>{t(s[0])}</h3><p>{t(s[1])}</p></div>)}
          </div></section>
          {N.length > 0 && <section className="wrap" id="newsSec"><h2>{t("أحدث الأخبار")}</h2><div className="grid">
            {N.map((n) => <article className="card" key={n.id}><div className="info"><small>{dt(n.at)}</small><h3 style={{ cursor: "pointer" }} onClick={() => setModal({ k: "news", id: n.id })}>{n.title}</h3><small>{String(n.body || "").slice(0, 110)}</small></div></article>)}
          </div></section>}
        </div>
      )}

      {modal && <div className="mod"><div className="shade" onClick={() => setModal(null)} /><div className="mbox">
        <button className="x" aria-label={t("إغلاق")} style={{ position: "absolute", top: 8, insetInlineEnd: 12 }} onClick={() => setModal(null)}>×</button>
        <ModalBody m={modal} {...{ S, P: visible, N, t, fmt, dt, find, addCart }} />
      </div></div>}

      <div id="drawer" className={drawer ? "open" : ""} aria-hidden={!drawer}><div className="shade" onClick={() => setDrawer(false)} />
        <aside className="panel" role="dialog" aria-label={t("السلة")}>
          <div className="ph"><h2>{t("سلة الطلبات")}</h2><button className="x" aria-label={t("إغلاق")} onClick={() => setDrawer(false)}>×</button></div>
          <div className="items">{ids.length ? ids.map((id) => { const p = find(id); return (
            <div className="item" key={id}><div><strong>{p.name}</strong><br /><small>{fmt(p.price)}</small></div>
              <div className="qty"><button aria-label={t("تقليل")} onClick={() => incr(id, -1)}>−</button><span>{cart[id]}</span><button aria-label={t("زيادة")} onClick={() => incr(id, 1)}>+</button></div></div>); })
            : <div className="empty">{t("السلة فاضية. ضيف منتج من القائمة.")}</div>}</div>
          <div className="co">
            <div className="total"><span>{t("الإجمالي")}</span><span>{fmt(total)}</span></div>
            <input className="in" value={cn} onChange={(e) => setCn(e.target.value)} placeholder={t("الاسم")} autoComplete="name" />
            <input className="in" value={ca} onChange={(e) => setCa(e.target.value)} placeholder={t("العنوان أو المنطقة")} autoComplete="street-address" />
            <button className="btn" disabled={!count} onClick={sendOrder}>{t("إرسال الطلب على واتساب")}</button>
            <p className="note">{t("الشحن والإجمالي النهائي وتوفر المنتج بيتأكدوا معاك على واتساب. الدفع عند الاستلام.")}</p>
          </div>
        </aside></div>

      <footer>
        {(() => { const links = SOC.map((k) => { let u = k[0] === "wa" ? (S.whatsapp && S.whatsapp !== DEF.whatsapp ? "https://wa.me/" + S.whatsapp : "") : S[k[0]]; if (!u) return null; if (!isUrl(u)) u = "https://" + u;
          return <a key={k[0]} className="s" href={u} target="_blank" rel="noopener noreferrer" aria-label={t(k[1])} title={t(k[1])} style={{ background: k[2] }}>{k[3]}</a>; }).filter(Boolean);
          return links.length ? <div className="soc">{links}</div> : null; })()}
        <div className="fl">{PAGES.map((f) => <a key={f[0]} href="#" onClick={(e) => { e.preventDefault(); setModal({ k: "page", id: f[0] }); }}>{t(f[1])}</a>)}</div>
        <div><a href="#admin" style={{ color: "inherit" }}>{t("لوحة الإدارة")}</a></div>
        <div>© 2026 {t(S.name)} — {t("جميع الحقوق محفوظة")}</div>
      </footer>
    </>
  );
}

function ModalBody({ m, S, P, N, t, fmt, dt, find, addCart }) {
  const [c1, setC1] = useState(P[0] ? P[0].id : "");
  const [c2, setC2] = useState(P[1] ? P[1].id : "");
  if (m.k === "product") {
    const p = find(m.id); if (!p) return null;
    return (<>
      <div className="pic" style={{ borderRadius: 10, marginBottom: 12 }}>{p.img ? <img src={p.img} alt={p.name} /> : (p.name || "?").charAt(0)}</div>
      <span className="state">{t(p.state)}</span><h2 style={{ margin: "6px 0" }}>{p.name}</h2><p>{p.spec}</p><p className="price">{fmt(p.price)}</p>
      <p style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><button className="btn" onClick={() => addCart(p.id)}>{t("أضف للسلة")}</button>
        <a className="btn o" target="_blank" rel="noopener noreferrer" href={"https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("عايز أسأل عن " + p.name)}>{t("اسأل على واتساب")}</a></p>
    </>);
  }
  if (m.k === "news") {
    const n = N.find((x) => x.id === m.id); if (!n) return null;
    return (<><small>{dt(n.at)}</small><h2 style={{ margin: "6px 0" }}>{n.title}</h2><p style={{ whiteSpace: "pre-wrap" }}>{n.body}</p>
      {isUrl(n.link) && <a className="btn o" target="_blank" rel="noopener noreferrer" href={n.link}>{t("المصدر")}</a>}</>);
  }
  if (m.k === "page") {
    const T = Object.fromEntries(PAGES);
    return (<><h2>{t(T[m.id])}</h2><p style={{ whiteSpace: "pre-wrap" }}>{t(S[m.id])}</p></>);
  }
  if (P.length < 2) return (<><h2>{t("مقارنة المنتجات")}</h2><p>{t("محتاج منتجين على الأقل في الموقع.")}</p></>);
  const a = find(c1), b = find(c2);
  const row = (l, x, y) => <tr><th>{t(l)}</th><td>{x}</td><td>{y}</td></tr>;
  const opts = P.map((p) => <option key={p.id} value={p.id}>{p.name}</option>);
  return (<><h2>{t("مقارنة المنتجات")}</h2>
    <div className="form"><select className="in" value={c1} onChange={(e) => setC1(e.target.value)}>{opts}</select><select className="in" value={c2} onChange={(e) => setC2(e.target.value)}>{opts}</select></div>
    {a && b && <div style={{ overflowX: "auto", marginTop: 12 }}><table className="cmp"><tbody>
      {row("المنتج", <strong>{a.name}</strong>, <strong>{b.name}</strong>)}{row("السعر", fmt(a.price), fmt(b.price))}{row("الحالة", t(a.state), t(b.state))}{row("القسم", t(a.cat), t(b.cat))}{row("المواصفات", a.spec, b.spec)}
    </tbody></table>{a.price !== b.price && <p className="note">{t("الأرخص:")} {(a.price < b.price ? a : b).name} {t("بفرق")} {fmt(Math.abs(a.price - b.price))}</p>}</div>}
  </>);
}
