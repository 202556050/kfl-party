var PARTY_URL = "https://script.google.com/macros/s/AKfycbxEu_NX-iOzf0bVFtdqrHpiURxtSe5n_9ZcFeT5BuBAiWG96AEOiVF1YJeKEy8HCUaN/exec";

// 앞 화면 음악: 노트북에 있는 파일을 골라 소리만 재생 (파일은 인터넷에 올라가지 않음)
document.addEventListener("DOMContentLoaded", function () {
  var names = { tree: "캐럴", auction: "경매 노래" }, files = {}, buttons = {}, on = false, cur = "";
  var song = new Audio(), pick = document.createElement("input"), want = "";
  song.loop = true;
  pick.type = "file";
  pick.accept = "audio/*,video/*";

  // 고른 파일을 이 노트북 브라우저에 기억 (새로고침해도 유지)
  function db(run) {
    try {
      var r = indexedDB.open("kfl-music", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("f"); };
      r.onsuccess = function () { try { run(r.result.transaction("f", "readwrite").objectStore("f")); } catch (e) {} };
    } catch (e) {}
  }
  function label() {
    for (var k in buttons) {
      buttons[k][0].textContent = !files[k] ? names[k] + " 고르기" : cur === k && !song.paused ? "음악 끄기" : names[k] + " 켜기";
      buttons[k][1].hidden = !files[k];
    }
  }
  function shown() {
    for (var k in names) if (!document.getElementById(k).hidden) return k;
    return "";
  }
  function sync() {
    var k = shown();
    if (!on || !k || !files[k]) { song.pause(); label(); return; }
    if (cur !== k) { cur = k; song.src = files[k]; }
    song.play().then(label, function () { on = false; label(); });
  }
  function choose(k) { want = k; pick.value = ""; pick.click(); }
  pick.onchange = function () {
    var f = pick.files[0], k = want;
    if (!f) return;
    if (files[k]) URL.revokeObjectURL(files[k]);
    files[k] = URL.createObjectURL(f);
    if (cur === k) cur = "";
    on = true;
    sync();
    db(function (s) { s.put(f, k); });
  };
  song.onpause = song.onplay = label;

  Object.keys(names).forEach(function (k) {
    var box = document.getElementById(k), tool = box.querySelector(".tool");
    function add(run) {
      var b = document.createElement("button");
      b.onclick = function (e) { e.stopPropagation(); run(); };
      tool.prepend(b);
      return b;
    }
    var change = add(function () { choose(k); });
    change.textContent = "곡 바꾸기";
    buttons[k] = [add(function () {
      if (!files[k]) return choose(k);
      on = song.paused || cur !== k;
      sync();
    }), change];
    new MutationObserver(sync).observe(box, { attributes: true, attributeFilter: ["hidden"] });
    db(function (s) {
      var g = s.get(k);
      g.onsuccess = function () { if (g.result && !files[k]) { files[k] = URL.createObjectURL(g.result); label(); } };
    });
  });
  document.querySelectorAll(".mus").forEach(function (m) { m.remove(); });
  label();
});
