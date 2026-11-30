import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const sb = url && key ? createClient(url, key) : null;

export const DEF = { name: "الصفا", whatsapp: "201000000000", title: "موبايلات وإكسسوارات بأسعار واضحة", sub: "اختار اللي يناسبك، ضيفه للسلة، وابعت الطلب على واتساب. الدفع عند الاستلام.", tags: "جديد ومستعمل,ضمان,صيانة وتقسيط", cats: "موبايلات,جرابات,سماعات,شواحن,وصلات شحن,كاميرات,إكسسوارات أخرى", fb: "", ig: "", tt: "", yt: "", tg: "", x: "", about: "اكتب هنا نبذة عن المحل.", contact: "تواصل معانا على واتساب أو من حسابات السوشيال ميديا تحت.", privacy: "بيانات الطلب (الاسم والعنوان) بتستخدم لتنفيذ طلبك فقط.", terms: "الشروط والأحكام: الشحن والإجمالي النهائي وتوفر المنتج بيتأكدوا على واتساب. الدفع عند الاستلام." };
export const SAMPLE = [["iPhone 13", "موبايلات", "مستعمل", 18500, "128 جيجا • بطارية 85%"], ["iPhone 11", "موبايلات", "جديد", 18000, "64 جيجا • ضمان"], ["realme 15T", "موبايلات", "جديد", 17500, "رام 8 • 256 جيجا"], ["Infinix Hot 70", "موبايلات", "جديد", 11000, "رام 6 • 128 جيجا"], ["شاحن سريع 25 وات", "شواحن", "جديد", 350, "أصلي • سنة ضمان"], ["سماعة رأس", "سماعات", "جديد", 550, "كل الألوان متاحة"]];
export const EN = {"الصفا":"ALSAFA","ابحث عن موبايل أو إكسسوار":"Search for a phone or accessory","بحث":"Search","الرئيسية":"Home","المنتجات":"Products","طريقة الطلب":"How to order","الأخبار":"News","لوحة الإدارة":"Admin","تبديل الوضع":"Toggle theme","السلة":"Cart","قارن بين منتجين":"Compare two products","الأقسام":"Categories","مفيش نتائج. جرّب كلمة تانية أو قسم تاني.":"No results. Try another word or category.","إزاي تطلب؟":"How to order","اختار منتجك":"Choose your product","تصفح الأقسام أو ابحث بالاسم.":"Browse categories or search by name.","ضيفه للسلة":"Add it to the cart","عدّل الكمية وراجع الإجمالي.":"Adjust the quantity and check the total.","ابعت الطلب":"Send the order","بيوصلنا على واتساب بكل التفاصيل.":"It reaches us on WhatsApp with all the details.","استلم وادفع":"Receive and pay","الدفع عند الاستلام بعد التأكيد.":"Pay on delivery after confirmation.","أحدث الأخبار":"Latest news","سلة الطلبات":"Order cart","إغلاق":"Close","الإجمالي":"Total","الاسم":"Name","العنوان أو المنطقة":"Address or area","إرسال الطلب على واتساب":"Send order via WhatsApp","الشحن والإجمالي النهائي وتوفر المنتج بيتأكدوا معاك على واتساب. الدفع عند الاستلام.":"Shipping, the final total and availability are confirmed with you on WhatsApp. Cash on delivery.","موبايلات وإكسسوارات بأسعار واضحة":"Phones and accessories at clear prices","اختار اللي يناسبك، ضيفه للسلة، وابعت الطلب على واتساب. الدفع عند الاستلام.":"Pick what suits you, add it to the cart, and send the order on WhatsApp. Cash on delivery.","جديد ومستعمل":"New and used","ضمان":"Warranty","صيانة وتقسيط":"Repairs and installments","موبايلات":"Phones","جرابات":"Cases","سماعات":"Headphones","شواحن":"Chargers","وصلات شحن":"Charging cables","كاميرات":"Cameras","إكسسوارات أخرى":"Other accessories","الكل":"All","★ المفضلة":"★ Favorites","مستعمل":"Used","جديد":"New","من نحن":"About us","اتصل بنا":"Contact us","سياسة الخصوصية":"Privacy policy","الشروط والأحكام":"Terms and conditions","المفضلة":"Favorites","أضف للسلة":"Add to cart","تمت الإضافة":"Added","فيسبوك":"Facebook","إنستجرام":"Instagram","تيك توك":"TikTok","يوتيوب":"YouTube","تليجرام":"Telegram","واتساب":"WhatsApp","تقليل":"Decrease","زيادة":"Increase","السلة فاضية. ضيف منتج من القائمة.":"Your cart is empty. Add a product from the list.","اسأل على واتساب":"Ask on WhatsApp","المصدر":"Source","مقارنة المنتجات":"Compare products","محتاج منتجين على الأقل في الموقع.":"The site needs at least two products to compare.","المنتج":"Product","السعر":"Price","الحالة":"Condition","القسم":"Category","المواصفات":"Specs","اكتب هنا نبذة عن المحل.":"Write a short description of the shop here.","تواصل معانا على واتساب أو من حسابات السوشيال ميديا تحت.":"Reach us on WhatsApp or through our social media accounts below.","بيانات الطلب (الاسم والعنوان) بتستخدم لتنفيذ طلبك فقط.":"Order details (name and address) are used only to fulfil your order.","الشروط والأحكام: الشحن والإجمالي النهائي وتوفر المنتج بيتأكدوا على واتساب. الدفع عند الاستلام.":"Terms: shipping, the final total and product availability are confirmed on WhatsApp. Cash on delivery.","منتج":"Products","قسم":"Categories","خبر":"News items","عند الاستلام":"On delivery","الدفع":"Payment","موبايلات وإكسسوارات":"Phones & Accessories","جميع الحقوق محفوظة":"All rights reserved","الأرخص:":"Cheaper:","بفرق":"by"};

export const list = (s) => String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
export const ls = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
export const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

export async function initAuth() {
  if (!sb) return { uid: null, admin: false };
  try {
    let { data } = await sb.auth.getSession(), s = data.session;
    if (!s) { const a = await sb.auth.signInAnonymously(); s = a.data && a.data.session; }
    const r = await sb.rpc("is_admin");
    return { uid: s ? s.user.id : null, admin: r.data === true };
  } catch { return { uid: null, admin: false }; }
}

export function useColl(name, enabled = true) {
  const [rows, setRows] = useState([]);
  useEffect(() => {
    if (!sb || !enabled) { setRows([]); return; }
    let on = true;
    const load = () => sb.from("docs").select("id,data").eq("coll", name).then((r) => { if (on && r.data) setRows(r.data); });
    load();
    const ch = sb.channel("c-" + name + Math.random()).on("postgres_changes", { event: "*", schema: "public", table: "docs", filter: "coll=eq." + name }, load).subscribe();
    return () => { on = false; sb.removeChannel(ch); };
  }, [name, enabled]);
  return rows;
}

const ok = (r) => { if (r.error) throw r.error; return r; };
export const docSet = (coll, id, data) => sb.from("docs").upsert({ coll, id, data }).then(ok);
export const docDel = (coll, id) => sb.from("docs").delete().eq("coll", coll).eq("id", id).then(ok);
export async function saveOrder(uid, order) {
  const r = await sb.from("docs").select("data").eq("coll", "orders").eq("id", uid).maybeSingle();
  const l = (r.data && r.data.data.list) || [];
  l.push(order);
  return docSet("orders", uid, { list: l });
}
