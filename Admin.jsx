import { useEffect, useState } from "react";
import { sb, DEF, SAMPLE, list, docSet, docDel } from "./lib.js";

const TABS = [["products", "المنتجات"], ["orders", "الطلبات"], ["news", "الأخبار"], ["cats", "الأقسام"], ["settings", "إعدادات الموقع"]];
const STATUS = ["جديد", "تم التواصل", "تم التسليم", "ملغي"];
const SET_FIELDS = [["name", "اسم المحل"], ["whatsapp", "رقم واتساب (دولي بدون +)"], ["title", "عنوان الصفحة الرئيسية"], ["sub", "الوصف تحت العنوان"], ["tags", "الشارات (افصل بفاصلة)"], ["cats", "الأقسام (افصل بفاصلة)"], ["fb", "رابط فيسبوك"], ["ig", "رابط إنستجرام"], ["tt", "رابط تيك توك"], ["yt", "رابط يوتيوب"], ["tg", "رابط تليجرام"], ["x", "رابط X (تويتر)"]];
const SET_PAGES = [["about", "من نحن"], ["contact", "اتصل بنا"], ["privacy", "سياسة الخصوصية"], ["terms", "الشروط والأحكام"]];

function Login() {
  const [em, setEm] = useState(""), [pw, setPw] = useState(""), [err, setErr] = useState(false);
  const go = async () => {
    if (!sb) { setErr(true); return; }
    const r = await sb.auth.signInWithPassword({ email: em.trim(), password: pw });
    if (r.error) setErr(true); else location.reload();
  };
  return (
    <div className="wrap" dir="rtl"><div className="box" style={{ maxWidth: 360, margin: "40px auto" }}>
      <h2>دخول الإدارة</h2>
      <input className="in" type="email" value={em} onChange={(e) => setEm(e.target.value)} placeholder="البريد الإلكتروني" autoComplete="username" style={{ marginBottom: 8 }} />
      <input className="in" type="password" value={pw} onChange={(e) => setPw(e.target.value)} placeholder="كلمة السر" autoComplete="current-password" onKeyDown={(e) => e.key === "Enter" && go()} />
      {err && <p className="note" style={{ color: "var(--bad)" }}>بيانات الدخول غلط.</p>}
      <p style={{ margin: "12px 0 0" }}><button className="btn" onClick={go}>دخول</button></p>
    </div></div>
  );
}

export default function Admin({ S, P, N, orderDocs, auth, fmt, lang }) {
  const [tab, setTab] = useState("products");
  const [flash, setFlash] = useState("");
  const [editing, setEditing] = useState(null);
  const blank = { name: "", cat: list(S.cats)[0] || "", state: "جديد", price: "", spec: "", vis: "1", file: null };
  const [form, setForm] = useState(blank);
  const [nf, setNf] = useState({ title: "", body: "", link: "" });
  const [newCat, setNewCat] = useState("");
  const [sf, setSf] = useState(() => ({ ...DEF, ...S }));
  const say = (m) => { setFlash(m); window.scrollTo(0, 0); };
  useEffect(() => { setSf({ ...DEF, ...S }); }, [JSON.stringify(S)]);

  if (!auth.admin) return <Login />;
  const run = (p, ok, bad = "فشل الحفظ. جرّب تاني.") => p.then(() => say(ok)).catch(() => say(bad));
  const cats = list(S.cats);

  const edit = (p) => { setEditing(p); setForm({ name: p.name || "", cat: p.cat || "", state: p.state || "جديد", price: String(p.price ?? ""), spec: p.spec || "", vis: p.visible === false ? "0" : "1", file: null }); window.scrollTo(0, 0); };
  const saveProduct = async () => {
    const price = Number(form.price);
    if (!form.name.trim() || form.price === "" || !(price >= 0)) { say("اكتب اسم المنتج والسعر الأول."); return; }
    const id = (editing && editing.id) || "p" + Date.now();
    const data = { name: form.name.trim(), cat: form.cat, state: form.state, price, spec: form.spec, visible: form.vis === "1", img: (editing && editing.img) || "" };
    try {
      if (form.file) {
        const path = Date.now() + "-" + form.file.name.replace(/[^\w.]/g, "_");
        const up = await sb.storage.from("products").upload(path, form.file);
        if (up.error) throw up.error;
        data.img = sb.storage.from("products").getPublicUrl(path).data.publicUrl;
      }
      await docSet("products", id, data);
      setEditing(null); setForm(blank); say("تم حفظ المنتج.");
    } catch { say("فشل الحفظ. جرّب تاني."); }
  };
  const seed = () => { Promise.all(SAMPLE.map((s, i) => docSet("products", "s" + i, { name: s[0], cat: s[1], state: s[2], price: s[3], spec: s[4], visible: true, img: "" }))).then(() => say("تم تحميل المنتجات التجريبية.")).catch(() => say("فشل الحفظ.")); };

  const O = orderDocs.flatMap((d) => ((d.data && d.data.list) || []).map((o) => ({ ...o, id: d.id + "|" + o.at }))).sort((a, b) => b.at - a.at);
  const mutO = (id, fn) => {
    const [docId, at] = id.split("|"), d = orderDocs.find((x) => x.id === docId); if (!d) return;
    const l = [...(d.data.list || [])], i = l.findIndex((x) => String(x.at) === at); if (i < 0) return;
    fn(l, i); docSet("orders", docId, { list: l });
  };
  const saveCats = (arr, m) => run(docSet("settings", "site", { ...S, cats: arr.join(",") }), m);
  const addCat = () => {
    const nc = newCat.trim();
    if (!nc || nc.includes(",")) { say("اكتب اسم القسم من غير فاصلة."); return; }
    if (cats.includes(nc) || nc === "الكل" || nc === "★ المفضلة") { say("القسم ده موجود بالفعل."); return; }
    saveCats([...cats, nc], "تمت إضافة القسم."); setNewCat("");
  };
  const saveNews = () => {
    if (!nf.title.trim()) { say("اكتب عنوان الخبر الأول."); return; }
    const at = Date.now();
    run(docSet("news", "n" + at, { title: nf.title.trim(), body: nf.body, link: nf.link.trim(), at }), "تم نشر الخبر.", "فشل النشر.").then(() => setNf({ title: "", body: "", link: "" }));
  };
  const saveSettings = () => { const n = {}; Object.keys(DEF).forEach((k) => { n[k] = String(sf[k] ?? "").trim() || DEF[k]; }); run(docSet("settings", "site", n), "تم حفظ الإعدادات.", "فشل الحفظ."); };
  const F = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div className="wrap" dir="rtl">
      <div className="tabs">
        {TABS.map(([k, l]) => <button key={k} className={"btn" + (tab === k ? "" : " o")} onClick={() => { setTab(k); setEditing(null); setForm(blank); }}>{l}</button>)}
        <a className="btn o" href="#" onClick={() => { location.hash = ""; }}>عرض الموقع</a>
      </div>
      {flash && <div className="msg">{flash}</div>}

      {tab === "products" && <>
        <div className="box"><h2>{editing ? "تعديل منتج" : "إضافة منتج"}</h2><div className="form">
          <label>الاسم<input className="in" value={form.name} onChange={F("name")} /></label>
          <label>القسم<select className="in" value={form.cat} onChange={F("cat")}>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label>الحالة<select className="in" value={form.state} onChange={F("state")}><option>جديد</option><option>مستعمل</option></select></label>
          <label>السعر (جنيه)<input className="in" type="number" min="0" value={form.price} onChange={F("price")} /></label>
          <label className="full">المواصفات<input className="in" value={form.spec} onChange={F("spec")} /></label>
          <label>صورة المنتج<input className="in" type="file" accept="image/*" onChange={(e) => setForm({ ...form, file: e.target.files[0] || null })} /></label>
          <label>ظاهر في الموقع<select className="in" value={form.vis} onChange={F("vis")}><option value="1">ظاهر</option><option value="0">مخفي</option></select></label>
        </div>
          <p style={{ display: "flex", gap: 8, margin: "12px 0 0" }}><button className="btn" onClick={saveProduct}>حفظ المنتج</button>
            {editing && <button className="btn o" onClick={() => { setEditing(null); setForm(blank); }}>إلغاء</button>}
            {!P.length && <button className="btn o" onClick={seed}>تحميل منتجات تجريبية</button>}</p></div>
        <div className="box list"><h2>المنتجات ({P.length})</h2>{P.map((p) => (
          <div className="it" key={p.id}><div className="thumb">{p.img && <img src={p.img} alt="" />}</div>
            <div><strong>{p.name}</strong><br /><small>{p.cat} • {p.state} • {fmt(p.price)}{p.visible === false ? " • مخفي" : ""}</small></div>
            <button className="btn o" onClick={() => edit(p)}>تعديل</button>
            <button className="btn d" onClick={() => confirm("تحذف المنتج ده؟") && docDel("products", p.id)}>حذف</button></div>))}</div>
      </>}

      {tab === "orders" && <div className="box list"><h2>الطلبات ({O.length})</h2>{O.length ? O.map((o) => (
        <div className="it" key={o.id}><div><strong>{o.name}</strong> — {fmt(o.total)}<br /><small>{o.addr} • {new Date(o.at).toLocaleString("ar-EG")}</small><br /><small>{(o.items || []).map((i) => i.name + " × " + i.qty).join("، ")}</small></div>
          <select className="in" style={{ width: "auto" }} value={o.status} onChange={(e) => mutO(o.id, (l, i) => { l[i].status = e.target.value; })}>{STATUS.map((s) => <option key={s}>{s}</option>)}</select>
          <button className="btn d" onClick={() => confirm("تحذف الطلب ده؟") && mutO(o.id, (l, i) => { l.splice(i, 1); })}>حذف</button></div>))
        : <div className="empty">مفيش طلبات لسه. أي طلب يتبعت من السلة هيظهر هنا.</div>}</div>}

      {tab === "news" && <>
        <div className="box"><h2>إضافة خبر</h2><div className="form">
          <label className="full">العنوان<input className="in" value={nf.title} onChange={(e) => setNf({ ...nf, title: e.target.value })} /></label>
          <label className="full">النص<textarea className="in" rows="4" value={nf.body} onChange={(e) => setNf({ ...nf, body: e.target.value })} /></label>
          <label className="full">رابط المصدر (اختياري)<input className="in" value={nf.link} onChange={(e) => setNf({ ...nf, link: e.target.value })} /></label></div>
          <p style={{ margin: "12px 0 0" }}><button className="btn" onClick={saveNews}>نشر الخبر</button></p></div>
        <div className="box list"><h2>الأخبار ({N.length})</h2>{N.map((n) => (
          <div className="it" key={n.id}><div><strong>{n.title}</strong><br /><small>{new Date(n.at).toLocaleDateString(lang === "en" ? "en-GB" : "ar-EG")}</small></div>
            <button className="btn d" onClick={() => confirm("تحذف الخبر ده؟") && docDel("news", n.id)}>حذف</button></div>))}</div>
      </>}

      {tab === "cats" && <>
        <div className="box"><h2>إضافة قسم</h2><div className="form"><label className="full">اسم القسم<input className="in" value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="مثال: ريموتات" /></label></div>
          <p style={{ margin: "12px 0 0" }}><button className="btn" onClick={addCat}>إضافة القسم</button></p></div>
        <div className="box list"><h2>الأقسام ({cats.length})</h2>
          {cats.length ? cats.map((c, i) => (
            <div className="it" key={c}><div><strong>{c}</strong><br /><small>{P.filter((p) => p.cat === c).length} منتج</small></div>
              <button className="btn d" onClick={() => confirm("تحذف القسم ده؟") && saveCats(cats.filter((_, j) => j !== i), "تم حذف القسم.")}>حذف</button></div>))
            : <div className="empty">مفيش أقسام. ضيف أول قسم من فوق.</div>}
          <p className="note" style={{ marginTop: 10 }}>حذف القسم مابيحذفش منتجاته، بتفضل ظاهرة تحت "الكل". غيّر قسمها من تعديل المنتج.</p></div>
      </>}

      {tab === "settings" && <div className="box"><h2>إعدادات الموقع</h2>
        <div className="form">{SET_FIELDS.map(([k, l]) => <label key={k} className={k === "sub" || k === "title" ? "full" : ""}>{l}<input className="in" value={sf[k] ?? ""} onChange={(e) => setSf({ ...sf, [k]: e.target.value })} /></label>)}</div>
        <div className="form" style={{ marginTop: 10 }}>{SET_PAGES.map(([k, l]) => <label key={k} className="full">{l}<textarea className="in" rows="3" value={sf[k] ?? ""} onChange={(e) => setSf({ ...sf, [k]: e.target.value })} /></label>)}</div>
        <p style={{ margin: "12px 0 0" }}><button className="btn" onClick={saveSettings}>حفظ الإعدادات</button></p></div>}
    </div>
  );
}
