/* My data › Settings: "Your NSBiz ID and key" (owner 4 Dec 2026), through NS.hubExt (my.js).
   Shows this install's ID with a Copy button, and a box to paste a key made by Nivesh Sahayak for this ID
   (engine/nskey.js checks it offline). English only: a small card used when talking to Nivesh Sahayak. */
(function () {
  'use strict';
  var $ = NS.$, esc = NS.esc;
  var WHAT = { s: 'No sponsor cards', u: 'No "Support us" requests', b: 'Your business name beside NSBiz' };
  function settings() {
    return '<fieldset class="card nk-set" id="set-nskey" data-nkset><legend>Your NSBiz ID and key</legend>' +
      '<p class="hint">This ID belongs to NSBiz on this device. It is never sent anywhere. Share it with Nivesh Sahayak only if you ask for a custom setup; they can give you a free key for it.</p>' +
      '<div class="nk-id"><code data-nkid>…</code><button type="button" class="btn sm" data-nkcopy>Copy</button></div>' +
      '<div data-nknow></div>' +
      '<details class="nk-req" data-nkreq><summary>Request a key from Nivesh Sahayak</summary>' +
      '<p class="hint">This makes a request code that proves it comes from this NSBiz, so nobody else can ask for a key in your name. It holds only your ID, the business name below and a check code, nothing from your books. Send it from your own WhatsApp.</p>' +
      '<div class="f wide"><label for="nk-bn">Business name to show beside NSBiz (optional)</label><input id="nk-bn" maxlength="60" autocomplete="off"></div>' +
      '<p class="row"><button type="button" class="btn" data-nkmake>Make the request</button></p>' +
      '<div data-nkcode hidden><textarea rows="3" readonly spellcheck="false" aria-label="Request code"></textarea>' +
      '<p class="row"><button type="button" class="btn primary" data-nkwa>Send on WhatsApp</button><button type="button" class="btn" data-nkcopyr>Copy</button></p>' +
      '<p class="hint">Nivesh Sahayak never asks for your password, OTP, backups or money for a key. Keys are free.</p></div></details>' +
      '<div class="f wide"><label for="nk-key">Key from Nivesh Sahayak</label><textarea id="nk-key" rows="2" spellcheck="false" autocomplete="off" placeholder="NSK1.…"></textarea></div>' +
      '<p class="row"><button type="button" class="btn primary" data-nkon>Use this key</button></p></fieldset>';
  }
  function why(r) {
    return { form: 'That does not look like an NSBiz key. Copy the whole key and paste it again.', id: 'This key was made for another NSBiz ID. Ask for a key for the ID shown above.',
      sign: 'This key could not be checked. Copy the whole key again, without changes.', old: 'This key has ended. Ask Nivesh Sahayak for a new one.' }[r.why] || 'The key could not be used.';
  }
  function wireSettings(pane) {
    var box = $('[data-nkset]', pane); if (!box || !NS.nskey) return;
    if (window.NSStore) NSStore.list('biz').then(function (l) { var i = $('#nk-bn', box); if (i && !i.value && l && l.length === 1) i.value = l[0].name || ''; }).catch(function () {});
    var now = $('[data-nknow]', box);
    function draw() {
      NS.nskey.load().then(function (st) {
        $('[data-nkid]', box).textContent = st.id;
        if (st.res && st.res.ok) {
          var p = st.res.p, f = String(p.f || '').split('').filter(function (x) { return WHAT[x]; });
          now.innerHTML = '<div class="nk-on"><b>Key in use</b><ul>' + f.map(function (x) { return '<li>' + esc(WHAT[x] + (x === 'b' && p.bn ? ': ' + p.bn : '')) + '</li>'; }).join('') + '</ul>' +
            (p.e ? '<p class="soft">Works until ' + esc(NS.fmtDate ? NS.fmtDate(p.e) : p.e) + '</p>' : '') +
            '<button type="button" class="btn sm" data-nkoff>Remove the key</button></div>';
        } else if (st.res) now.innerHTML = '<p class="nk-bad">' + esc(why(st.res)) + '</p><button type="button" class="btn sm" data-nkoff>Remove the key</button>';
        else now.innerHTML = '';
      }).catch(function () { $('[data-nkid]', box).textContent = 'Not available yet: reload the page'; });
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-nkcopy')) { var v = $('[data-nkid]', box).textContent; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(function () { NS.toast('ID copied'); }, function () { NS.toast(v); }); }
      else if (b.hasAttribute('data-nkmake')) {
        NS.nskey.request($('#nk-bn', box).value).then(function (code) { var w = $('[data-nkcode]', box); w.hidden = false; $('textarea', w).value = code; }, function () { NS.toast('The request could not be made. Reload the page and try again.', 'bad'); });
      } else if (b.hasAttribute('data-nkcopyr')) { var c = $('[data-nkcode] textarea', box).value; (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(function () { NS.toast('Request copied'); }, function () { $('[data-nkcode] textarea', box).select(); }); }
      else if (b.hasAttribute('data-nkwa')) {
        var code = $('[data-nkcode] textarea', box).value;
        window.open('https://wa.me/918054009300?text=' + encodeURIComponent('Please make an NSBiz key for me. My request code: ' + code), '_blank', 'noopener');
      }
      else if (b.hasAttribute('data-nkon')) {
        var k = $('#nk-key', box).value.trim(); if (!k) { NS.toast('Paste the key first', 'bad'); return; }
        NS.nskey.activate(k).then(function (r) { if (r.ok) { NS.toast('Key in use'); $('#nk-key', box).value = ''; draw(); } else NS.toast(why(r), 'bad'); });
      } else if (b.hasAttribute('data-nkoff')) NS.nskey.remove().then(function () { NS.toast('Key removed'); draw(); });
    });
    draw();
  }
  (NS.hubExt = NS.hubExt || []).push({ settings: settings, wireSettings: wireSettings });
})();
