// MaskingOPS governance demo: meta admin mode (static, example data only).
(function () {
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const PERSONAS = {
    operator: { label: 'Technical operator', scope: 'Whole instance + technical', technical: true, scopeKey: 'instance' },
    head:     { label: 'Head of department (Centre for Language Studies)', scope: 'Department: CLS', technical: false, scopeKey: 'department' },
    pi:       { label: 'Principal investigator', scope: 'Own projects: Gesture corpus', technical: false, scopeKey: 'project' },
  };
  const SCOPE_RANK = { project: 1, department: 2, instance: 3 };
  const SESSION_SECONDS = 30 * 60;

  let persona = null, remaining = 0, timer = null;

  function stamp() {
    const d = new Date();
    return d.toTimeString().slice(0, 8);
  }
  function log(text) {
    const li = document.createElement('li');
    li.textContent = `${stamp()}  ${text}`;
    $('#session-log').prepend(li);
  }
  function fmt(s) {
    const m = Math.floor(s / 60), r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  function openDialog(id) {
    const d = $(id);
    d.classList.add('open');
    const first = d.querySelector('select, textarea, button');
    if (first) first.focus();
  }
  function closeDialog(id) { $(id).classList.remove('open'); }

  function applyScope() {
    $$('[data-needs]').forEach((el) => {
      const need = el.dataset.needs;
      let allowed;
      if (need === 'technical') allowed = persona.technical;
      else allowed = SCOPE_RANK[persona.scopeKey] >= SCOPE_RANK[need];
      el.disabled = !allowed;
      el.title = allowed ? '' : (need === 'technical'
        ? 'Only the technical operator can do this.'
        : 'Outside your meta admin scope.');
    });
    $$('[data-row-scope]').forEach((tr) => {
      const rs = tr.dataset.rowScope;
      const visible = persona.scopeKey === 'instance' ||
        (persona.scopeKey === 'department' && rs !== 'other-dept') ||
        (persona.scopeKey === 'project' && rs === 'own');
      tr.classList.toggle('hidden', !visible);
    });
  }

  function enter() {
    const key = $('#persona').value;
    const reason = $('#reason').value.trim();
    if (!reason) { $('#reason-error').classList.remove('hidden'); $('#reason').focus(); return; }
    persona = PERSONAS[key];
    closeDialog('#enter-dialog');
    $('#locked').classList.add('hidden');
    $('#elevated').classList.remove('hidden');
    $('#who-label').textContent = persona.label;
    $('#scope-label').textContent = persona.scope;
    $('#header-who').textContent = `${persona.label} · meta admin`;
    remaining = SESSION_SECONDS;
    $('#countdown').textContent = fmt(remaining);
    timer = setInterval(() => {
      remaining -= 1;
      $('#countdown').textContent = fmt(remaining);
      if (remaining <= 0) leave('Session expired');
    }, 1000);
    applyScope();
    log(`ENTER meta admin mode as "${persona.label}" (passkey confirmed). Reason: ${reason}`);
    log('NOTIFY privacy officer: meta admin mode started');
    $('#elevated h2').focus();
  }

  function leave(why) {
    clearInterval(timer);
    log(`LEAVE meta admin mode (${why || 'left by user'})`);
    $('#elevated').classList.add('hidden');
    $('#locked').classList.remove('hidden');
    $('#header-who').textContent = 'Not elevated';
    $('#enter-btn').focus();
  }

  document.addEventListener('DOMContentLoaded', () => {
    $('#enter-btn').addEventListener('click', () => openDialog('#enter-dialog'));
    $('#cancel-enter').addEventListener('click', () => closeDialog('#enter-dialog'));
    $('#confirm-enter').addEventListener('click', enter);
    $('#leave-btn').addEventListener('click', () => leave());

    $$('[data-action]').forEach((btn) => btn.addEventListener('click', () => {
      if (btn.dataset.action === 'video') { openDialog('#approval-dialog'); return; }
      log(btn.dataset.log);
      btn.disabled = true;
      btn.textContent = 'Done';
    }));
    $('#cancel-approval').addEventListener('click', () => closeDialog('#approval-dialog'));
    $('#send-approval').addEventListener('click', () => {
      const who = $('#approver').value;
      closeDialog('#approval-dialog');
      log(`REQUEST second approval from ${who} to view video V-2291 for incident INC-014 (access not granted until approved)`);
      const b = $('[data-action="video"]');
      b.disabled = true; b.textContent = 'Waiting for approval';
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeDialog('#enter-dialog'); closeDialog('#approval-dialog'); }
    });
  });
})();
