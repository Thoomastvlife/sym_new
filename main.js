// 旭騰車行 — 共用 JS：營業狀態、車況判斷、複製地址
(function () {
  "use strict";

  // 營業時間（分鐘）：週一~五 11:00-21:00、週六 11:00-20:30、週日公休
  var HOURS = { 0: null, 1: [660, 1260], 2: [660, 1260], 3: [660, 1260], 4: [660, 1260], 5: [660, 1260], 6: [660, 1230] };
  var DAY = ["週日", "週一", "週二", "週三", "週四", "週五", "週六"];

  function taipeiNow() {
    return new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Taipei" }));
  }
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60;
    return h + ":" + (m < 10 ? "0" : "") + m;
  }

  function updateStatus() {
    var el = document.getElementById("open-status");
    if (!el) return;
    var now = taipeiNow();
    var day = now.getDay();
    var cur = now.getHours() * 60 + now.getMinutes();
    var today = HOURS[day];
    var text, open = false;
    if (today && cur >= today[0] && cur < today[1]) {
      open = true;
      text = "營業中，今天到 " + fmt(today[1]);
    } else if (today && cur < today[0]) {
      text = "還沒開，今天 " + fmt(today[0]) + " 開門";
    } else {
      for (var i = 1; i <= 7; i++) {
        var d = (day + i) % 7;
        if (HOURS[d]) {
          text = "打烊了，" + (i === 1 ? "明天" : DAY[d]) + " " + fmt(HOURS[d][0]) + " 開門";
          break;
        }
      }
    }
    el.classList.toggle("closed", !open);
    el.querySelector(".status-text").textContent = text;
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  // 營業時間表標出今天
  var rows = document.querySelectorAll("[data-days]");
  if (rows.length) {
    var todayIdx = taipeiNow().getDay();
    rows.forEach(function (row) {
      var days = row.getAttribute("data-days").split(",").map(Number);
      if (days.indexOf(todayIdx) !== -1) row.classList.add("today");
    });
  }

  // 車況快速判斷
  var ADVICE = {
    dead:   { title: "發不動，先別一直按電發", body: "一直按只會把電瓶按到沒電。先看儀表有沒有亮、油表有沒有油。還是不行，打給我們，5 公里內道路救援直接出發。", cta: "打電話叫救援" },
    flat:   { title: "輪胎沒氣，不要硬騎", body: "硬騎會把輪框騎壞，修起來更貴。先牽到路邊安全的地方，打給我們處理。", cta: "打電話叫救援" },
    noise:  { title: "有怪聲音，趁早牽來聽", body: "傳動、剎車、引擎的聲音都不一樣，拖久了小問題變大問題。牽來我們幫你聽，檢查完先報價再修。", cta: "打電話問問" },
    light:  { title: "儀表亮燈，別當沒看到", body: "引擎燈亮著還繼續騎，可能傷到引擎。我們有 SYM 原廠電腦診斷，插上去就知道哪裡出問題，不用猜。", cta: "打電話預約診斷" },
    inspect:{ title: "要驗車，帶齊文件就好", body: "行照、駕照、強制險憑證（有效期內）。排氣檢驗免費，驗完送垃圾袋一綑。", cta: "打電話預約驗車" },
    service:{ title: "保養時間到了？", body: "大概每 3,000～5,000 公里或 3～6 個月換一次機油。大保養約一萬公里一次。不確定就牽來，我們幫你看。", cta: "打電話預約保養" }
  };
  var triageBtns = document.querySelectorAll(".triage-btns button");
  var panel = document.getElementById("triage-panel");
  if (triageBtns.length && panel) {
    triageBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        triageBtns.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        var a = ADVICE[btn.getAttribute("data-key")];
        if (!a) return;
        panel.querySelector("h3").textContent = a.title;
        panel.querySelector("p").textContent = a.body;
        panel.querySelector(".btn").textContent = a.cta;
      });
    });
  }

  // 手機版漢堡選單收合
  var menuBtn = document.querySelector(".menu-btn");
  var header = document.querySelector("header");
  if (menuBtn && header) {
    menuBtn.addEventListener("click", function () {
      header.classList.remove("header-hidden");
      var open = header.classList.toggle("nav-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "收起選單" : "開啟選單");
    });
    // 點選單連結後自動收起
    header.querySelectorAll("nav.tabs a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("nav-open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "開啟選單");
      });
    });
  }

  // 頂部導覽列：往下滑慢慢滑出消失、往上滑慢慢出現；最頂部與選單展開時一定顯示
  if (header) {
    var lastY = window.scrollY || 0;
    var ticking = false;
    function onScroll() {
      var y = Math.max(0, window.scrollY || 0);
      var delta = y - lastY;
      if (y <= 80 || header.classList.contains("nav-open")) {
        header.classList.remove("header-hidden");
        lastY = y;
      } else if (Math.abs(delta) >= 8) {
        // 累積滑動超過 8px 才切換，避免小幅抖動讓頂部條閃爍
        if (delta > 0 && y > 140) header.classList.add("header-hidden");
        else if (delta < 0) header.classList.remove("header-hidden");
        lastY = y;
      }
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScroll);
      }
    }, { passive: true });
  }

  // 首頁 hero 滑動騎走：往下滑車慢慢往右騎走（位移＋縮小＋淡出），
  // 滑回頂部車騎回來。進度綁捲動位置 scrub，不用計時動畫。
  var hero = document.querySelector(".hero");
  if (hero) {
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var rideTicking = false;
    function updateRide() {
      rideTicking = false;
      if (reduceMotion.matches) {
        hero.style.removeProperty("--ride-x");
        hero.style.removeProperty("--ride-s");
        hero.style.removeProperty("--ride-fade");
        return;
      }
      var y = Math.max(0, window.scrollY || 0);
      // 捲過 hero 約 85% 高度時車完全騎走；hero 高度隨版面變，每次即時量
      var range = Math.max(320, hero.offsetHeight * 0.85);
      var p = Math.min(1, y / range);
      // ease-out：起步快、離開畫面前放慢，像真的騎走
      var e = 1 - Math.pow(1 - p, 2);
      var rideX = e * Math.min(460, window.innerWidth * 0.5);
      hero.style.setProperty("--ride-x", rideX.toFixed(1) + "px");
      hero.style.setProperty("--ride-s", (1 - e * 0.14).toFixed(3));
      hero.style.setProperty("--ride-fade", (e * 0.88).toFixed(3));
    }
    window.addEventListener("scroll", function () {
      if (!rideTicking) {
        rideTicking = true;
        window.requestAnimationFrame(updateRide);
      }
    }, { passive: true });
    window.addEventListener("resize", updateRide, { passive: true });
    if (reduceMotion.addEventListener) reduceMotion.addEventListener("change", updateRide);
    updateRide(); // 處理重新整理後瀏覽器還原捲動位置的情況
  }

  // 複製地址
  var copyBtn = document.getElementById("copy-address");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var addr = "新北市板橋區新海路398號";
      function done() { copyBtn.textContent = "地址複製好了"; setTimeout(function () { copyBtn.textContent = "複製地址"; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(done, done);
      } else { done(); }
    });
  }
})();
