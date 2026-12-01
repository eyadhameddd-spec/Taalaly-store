/* ===== الإعدادات: غيّر هنا بس ===== */
const CONFIG = {
  price: 299,          // السعر قبل الخصم
  discountPct: 20,     // خلّيه 0 لما العرض يخلص
  discountLabel: "خصم ٢٠٪ لأول ١٠٠ عميل",
  shipping: 50,
  whatsapp: "201067824289",
  payment: "الدفع كاش عند الاستلام.",
  delivery: "التوصيل لكل المحافظات."
};

const TYPES = ["مكالمة", "رسالة", "فويس", "فيديو", "ستوري", "وش لوش"];
const GOVS = ["القاهرة","الجيزة","الإسكندرية","القليوبية","الشرقية","الدقهلية","الغربية","المنوفية","البحيرة","كفر الشيخ","دمياط","بورسعيد","الإسماعيلية","السويس","الفيوم","بني سويف","المنيا","أسيوط","سوهاج","قنا","الأقصر","أسوان","البحر الأحمر","الوادي الجديد","مطروح","شمال سيناء","جنوب سيناء"];

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";
const ar = n => String(n).replace(/\d/g, d => AR_DIGITS[d]);
const toLatin = s => s.replace(/[٠-٩]/g, d => AR_DIGITS.indexOf(d)).replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
const $ = s => document.querySelector(s);
const waLink = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* ===== الأسعار ===== */
const UNIT = Math.round(CONFIG.price * (1 - CONFIG.discountPct / 100));
["#heroPrice", "#unitPrice", "#stickyPrice"].forEach(id => $(id).textContent = ar(UNIT));
if (CONFIG.discountPct) {
  $("#oldPrice").textContent = ar(CONFIG.price);
  $("#offTag").textContent = CONFIG.discountLabel;
} else {
  $("#oldPrice").remove();
  $("#offTag").remove();
}
$("#payNote").textContent = CONFIG.payment + " " + CONFIG.delivery;

/* ===== محتوى ثابت ===== */
$("#trust").innerHTML = ["٦+ لاعبين", "من ١٥ سنة", "٤٥+ دقيقة للجولة"]
  .map(t => `<span><svg aria-hidden="true"><use href="#sp"/></svg>${t}</span>`).join("");
$("#typeTags").innerHTML = TYPES.map(t => `<span class="tag">${t}</span>`).join("");
$("#gov").innerHTML = '<option value="">اختار المحافظة</option>' + GOVS.map(g => `<option>${g}</option>`).join("");
$("#waContact").href = waLink("أهلاً، عايز أسأل عن لعبة تعالالي");

/* ===== الكمية والإجمالي ===== */
let qty = 1;
function sum() {
  $("#qty").textContent = ar(qty);
  const sub = qty * UNIT, tot = sub + CONFIG.shipping;
  $("#sum").innerHTML =
    `<div class="row"><span>${ar(qty)} × لعبة تعالالي</span><span>${ar(sub)} جنيه</span></div>` +
    `<div class="row"><span>الشحن</span><span>${ar(CONFIG.shipping)} جنيه</span></div>` +
    `<div class="row tot"><span>الإجمالي</span><b>${ar(tot)} جنيه</b></div>`;
  return tot;
}
$("#minus").onclick = () => { qty = Math.max(1, qty - 1); sum(); };
$("#plus").onclick = () => { qty = Math.min(20, qty + 1); sum(); };
sum();

/* ===== رقم الطلب: TL-شهريوم-آخر٤أرقام ===== */
function makeOrderId(phone) {
  const d = new Date();
  const mmdd = String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  return `TL-${mmdd}-${phone.slice(-4)}`;
}

/* ===== إرسال الطلب ===== */
$("#wa").addEventListener("click", e => {
  const v = id => $("#" + id).value.trim();
  const miss = [["name","الاسم"],["phone","رقم الموبايل"],["gov","المحافظة"],["city","المنطقة"],["addr","العنوان"]].find(([id]) => !v(id));
  if (miss) {
    e.preventDefault();
    $("#err").textContent = `اكتب ${miss[1]} الأول.`;
    $("#" + miss[0]).focus();
    return;
  }
  const phone = toLatin(v("phone")).replace(/[\s-]/g, "");
  if (!/^(\+?20|0)?1[0125]\d{8}$/.test(phone)) {
    e.preventDefault();
    $("#err").textContent = "رقم الموبايل مش مظبوط. اكتبه زي 01012345678.";
    $("#phone").focus();
    return;
  }
  $("#err").textContent = "";

  const tot = sum();
  const id = makeOrderId(phone);
  const lines = [
    "طلب جديد: لعبة تعالالي",
    `رقم الطلب: ${id}`,
    `الكمية: ${ar(qty)}`,
    `الإجمالي: ${ar(tot)} جنيه (شامل الشحن)`,
    CONFIG.discountPct ? `عرض: ${CONFIG.discountLabel}` : "",
    `الاسم: ${v("name")}`,
    `الموبايل: ${phone}`,
    `المحافظة: ${v("gov")}`,
    `المنطقة: ${v("city")}`,
    `العنوان: ${v("addr")}`,
    v("notes") ? `ملاحظات: ${v("notes")}` : ""
  ].filter(Boolean);

  $("#wa").href = waLink(lines.join("\n"));
  const box = $("#orderId");
  box.innerHTML = `رقم طلبك: <b dir="ltr">${id}</b><br>احتفظ بيه عشان تسأل عن طلبك بعدين.`;
  box.hidden = false;
});

/* ===== فين طلبي ===== */
$("#trackBtn").addEventListener("click", e => {
  const id = toLatin($("#trackId").value.trim());
  if (!id) {
    e.preventDefault();
    $("#trackErr").textContent = "اكتب رقم الطلب أو رقم الموبايل الأول.";
    $("#trackId").focus();
    return;
  }
  $("#trackErr").textContent = "";
  $("#trackBtn").href = waLink("أهلاً، فين طلبي؟\nرقم الطلب أو الموبايل: " + id);
});