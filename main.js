// 營業狀態（台北時間）
(function () {
  var el = document.getElementById("status");
  if (!el) return;
  var now = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Taipei" }));
  var day = now.getDay();
  var mins = now.getHours() * 60 + now.getMinutes();
  var open = null, close = null;
  if (day >= 1 && day <= 5) { open = 11 * 60; close = 21 * 60; }
  if (day === 6) { open = 11 * 60; close = 20 * 60 + 30; }
  if (open === null) {
    el.textContent = "● 今天公休，明天 11:00 開門";
  } else if (mins >= open && mins < close) {
    var c = Math.floor(close / 60) + ":" + String(close % 60).padStart(2, "0");
    el.textContent = "● 營業中，今天到 " + c;
  } else if (mins < open) {
    el.textContent = "● 還沒開，今天 11:00 開門";
  } else {
    el.textContent = day === 6 ? "● 已打烊，明天公休" : "● 已打烊，明天 11:00 開門";
  }
})();
