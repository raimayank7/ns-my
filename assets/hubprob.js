/* My data › Settings: "Problems on this device" (owner 12 Dec 2026), through NS.hubExt (my.js). The grouped list kept by
   engine/problems.js (newest first: count, first and last time, site and screen, and its state: open, fixed in an update, not seen
   since the update, came back after the fix), with Send to us (WhatsApp, email or the Report it form; the list is shown first and
   nothing is sent without a tap), Copy, Clear the list and the switch "Tell me when something goes wrong". English screens. */
(function () {
  'use strict';
  var $ = NS.$, esc = NS.esc, P = window.NSProblems;
  function t(k, v) { return NS.t('prb.' + k, v); }
  function when(x) { return String(x || '').slice(0, 16).replace('T', ' '); }
  function settings() {
    return '<fieldset class="card np-card" id="set-problems" data-npset><legend>' + esc(t('title')) + '</legend>' +
      '<p class="hint">' + esc(t('intro')) + '</p><div data-nplist><p class="soft">…</p></div>' +
      '<p class="row"><button type="button" class="btn primary" data-npsend>' + esc(t('send')) + '</button><button type="button" class="btn" data-npcopy>' + esc(t('copy')) + '</button>' +
      '<button type="button" class="btn" data-npclear>' + esc(t('clear')) + '</button></p>' +
      '<label class="chk"><input type="checkbox" data-nptell> <span>' + esc(t('tell')) + '</span></label></fieldset>';
  }
  function wireSettings(pane) {
    var box = $('[data-npset]', pane); if (!box || !P || !P.load) return;
    var list = $('[data-nplist]', box), cur = { groups: [] };
    function draw() {
      Promise.all([P.load(), P.fixedList()]).then(function (x) {
        cur = x[0] || { groups: [] }; var fx = x[1] || {}, v = (window.NS_CFG || {}).v || '';
        var gs = P.newestFirst(P.prune(cur.groups, fx, v));
        $('[data-nptell]', box).checked = cur.tell !== false;
        $('[data-npsend]', box).disabled = $('[data-npcopy]', box).disabled = $('[data-npclear]', box).disabled = !gs.length;
        if (!gs.length) { list.innerHTML = '<p class="soft" data-npnone>' + esc(t('none')) + '</p>'; return; }
        list.innerHTML = (cur.local ? '<p class="hint">' + esc(t('local')) + '</p>' : '') + '<ul class="np-list">' + gs.map(function (g) {
          var st = P.state(g, fx, v), f = fx[g.sig];
          var lab = st === 'fixed' ? t('fixed', { d: f.fixed }) : st === 'quiet' ? t('quiet') : st === 'back' ? t('back') : t('open');
          return '<li class="np-g np-' + st + '" data-npg><div class="np-top"><b>' + esc(g.kind) + ': ' + esc(g.msg) + '</b><span class="np-st">' + esc(lab) + '</span></div>' +
            '<p class="soft">' + esc(t('seen', { n: g.n, a: when(g.first), b: when(g.last) })) + ' · ' + esc(g.site + (g.screen ? ' ' + g.screen : g.path && g.path !== '/' ? ' ' + g.path : '')) +
            (g.file ? ' · ' + esc(g.file + ':' + (g.line || 0)) : '') + (g.vLast ? ' · v' + esc(g.vLast) : '') + '</p></li>';
        }).join('') + '</ul>';
      });
    }
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-npsend')) P.sendBox(cur.groups);
      else if (b.hasAttribute('data-npcopy')) P.copy(P.text(cur.groups, 200));
      else if (b.hasAttribute('data-npclear')) (NS.ask ? NS.ask(t('ask')) : Promise.resolve(confirm(t('ask')))).then(function (ok) { if (ok) P.clear().then(function () { NS.toast(t('cleared')); draw(); }); });
    });
    box.addEventListener('change', function (e) { if (e.target.matches('[data-nptell]')) P.setTell(e.target.checked); });
    document.addEventListener('ns-problems', function () { if (box.isConnected) draw(); });
    draw();
  }
  (NS.hubExt = NS.hubExt || []).push({ settings: settings, wireSettings: wireSettings });
})();
