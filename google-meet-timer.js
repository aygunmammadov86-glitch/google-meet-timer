/**
 * google-meet-timer — Google Meet link yaratma, Calendar planlaşdırma və vaxt izləyicisi.
 * Brauzerdə istifadə: bu faylı DevTools Console-a yapışdır və googleMeetTimer({...}) çağır.
 * Kimi browser agent üçün: evaluate vasitəsilə faylın funksiyasını işlətmək olar.
 */
window.googleMeetTimer = async function googleMeetTimer(args = {}) {
  const action = String(args.action || 'status');
  const dur = Math.max(1, parseFloat(args.durationMin || '30') || 30);

  if (action === 'create' || action === 'schedule') {
    const alpha = 'abcdefghjkmnpqrstuvwxyz';
    const grp = n => Array.from({ length: n }, () => alpha[Math.floor(Math.random() * alpha.length)]).join('');
    const meetCode = grp(3) + '-' + grp(4) + '-' + grp(3);
    const meetLink = 'https://meet.google.com/' + meetCode;
    const title = String(args.title || 'Google Meet görüşü');

    if (action === 'create') {
      let opened = false;
      if (args.autoOpen === true || args.autoOpen === 'true') {
        try { opened = !!window.open(meetLink, '_blank'); } catch (e) {}
      }
      return { ok: true, mode: 'create', title, meetingUrl: meetLink, code: meetCode, opened };
    }

    let dt = new Date();
    if (args.dateTime) {
      const norm = String(args.dateTime).trim().replace(' ', 'T');
      dt = new Date(norm);
      if (isNaN(dt.getTime())) return { error: "dateTime formatı yanlışdır. Nümunə: '2026-06-15 15:30'" };
    } else {
      dt = new Date(Date.now() + 30 * 60000);
      dt.setSeconds(0, 0);
    }
    const end = new Date(dt.getTime() + dur * 60000);
    const pad = n => String(n).padStart(2, '0');
    const utc = d => d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) +
      'T' + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + 'Z';
    const dates = utc(dt) + '/' + utc(end);
    const details = 'Google Meet linki: ' + meetLink + '\n\n(google-meet-timer bacarığı ilə hazırlanıb.)';
    let cal = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
      encodeURIComponent(title) + '&dates=' + encodeURIComponent(dates) + '&details=' + encodeURIComponent(details);
    if (args.guests) cal += '&add=' + encodeURIComponent(String(args.guests).replace(/\s+/g, ''));
    let opened = false;
    if (args.autoOpen === true || args.autoOpen === 'true') {
      try { opened = !!window.open(cal, '_blank'); } catch (e) {}
    }
    return { ok: true, mode: 'schedule', title, startLocal: dt.toString(), endLocal: end.toString(), meetingUrl: meetLink, calendarUrl: cal, opened };
  }

  if (!location.hostname.includes('meet.google.com')) {
    return { error: 'Vaxt izləyicisi (timer) yalnız meet.google.com səhifəsində işləyir. Yeni link üçün action: "create" və ya "schedule" istifadə et.' };
  }

  const code = location.pathname.length > 1 ? location.pathname : 'landing';
  const key = 'azSkillMeetTimer:' + code;
  let agenda = [];
  if (args.agenda) {
    agenda = String(args.agenda).split(',').map(s => {
      const p = s.split(':');
      return { title: (p[0] || '').trim(), min: parseFloat(p[1]) || 0 };
    }).filter(a => a.title && a.min > 0);
  }
  let st = null;
  try { st = JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) {}

  if (action === 'stop') {
    localStorage.removeItem(key);
    if (window.__azMeetInt) clearInterval(window.__azMeetInt);
    const old = document.getElementById('az-meet-timer-box');
    if (old) old.remove();
    return { ok: true, stopped: true, meetingCode: code };
  }
  if (action === 'start' || !st) {
    st = { start: Date.now(), dur, agenda };
    localStorage.setItem(key, JSON.stringify(st));
  }

  const calc = () => {
    const el = (Date.now() - st.start) / 1000;
    const rem = st.dur * 60 - el;
    const fmt = s => {
      const m = Math.floor(Math.abs(s) / 60), ss = Math.floor(Math.abs(s) % 60);
      return (s < 0 ? '-' : '') + m + ':' + String(ss).padStart(2, '0');
    };
    return { elapsedSec: Math.floor(el), remainingSec: Math.floor(rem), elapsedText: fmt(el), remainingText: fmt(rem), pct: Math.min(100, Math.round(el / (st.dur * 60) * 100)) };
  };

  const advice = c => {
    const tips = [];
    if (c.remainingSec < 0) tips.push('Müddət bitib! Yeni mövzular açma, yalnız qərarları və məsul şəxsləri yekunlaşdır.');
    else if (c.remainingSec <= 300) tips.push('Son 5 dəqiqədir: yekun qərarları, görüləcək işləri və cavabdehləri yazdırmağa başla.');
    else if (c.pct >= 60) tips.push('Vaxtın 60%-dən çoxu keçib: hələ açılmamış gündəm bəndlərini prioritetlə və ya sonrakı görüşə köçürməyə hazır ol.');
    else tips.push('Vaxt normal templə gedir. Hər mövzunu qısa xülasə ilə bağlayıb növbətiyə keçmək faydalıdır.');
    if (st.agenda && st.agenda.length) {
      let acc = 0, cur = null;
      for (const a of st.agenda) { acc += a.min * 60; if (c.elapsedSec < acc) { cur = a.title; break; } }
      if (cur) tips.push('Gündəmə görə indiki mərhələ: ' + cur);
      else tips.push('Bütün gündəm bəndlərinin vaxtı keçib — boşluq varsa sənədləri/yekunu təsdiqlə.');
    }
    return tips;
  };

  if (args.overlay !== 'false' && args.overlay !== false) {
    if (window.__azMeetInt) clearInterval(window.__azMeetInt);
    let box = document.getElementById('az-meet-timer-box');
    if (!box) {
      box = document.createElement('div');
      box.id = 'az-meet-timer-box';
      box.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:2147483647;background:rgba(20,25,35,0.94);color:#fff;padding:12px 16px;border-radius:12px;font-family:Roboto,Arial,sans-serif;font-size:13px;min-width:230px;box-shadow:0 6px 24px rgba(0,0,0,.4);border:1px solid #3c4043';
      document.body.appendChild(box);
    }
    const render = () => {
      const c = calc();
      const col = c.remainingSec < 0 ? '#ff6b6b' : (c.remainingSec <= 300 ? '#fbbc04' : '#8ab4f8');
      box.textContent = '';
      const head = document.createElement('div');
      head.style.cssText = 'font-weight:600;margin-bottom:6px';
      head.textContent = '⏱ Toplantı vaxtı (' + st.dur + ' dəq)';
      const big = document.createElement('div');
      big.style.cssText = 'font-size:22px;font-weight:700;color:' + col;
      big.textContent = c.elapsedText + ' / qalan ' + c.remainingText;
      const track = document.createElement('div');
      track.style.cssText = 'height:5px;background:#3c4043;border-radius:3px;margin-top:8px;overflow:hidden';
      const bar = document.createElement('div');
      bar.style.cssText = 'height:100%;width:' + c.pct + '%;background:' + col;
      track.appendChild(bar);
      box.appendChild(head); box.appendChild(big); box.appendChild(track);
      if (st.agenda && st.agenda.length) {
        const ag = document.createElement('div');
        ag.style.cssText = 'margin-top:6px;font-size:11px;color:#bbb';
        ag.textContent = 'Gündəm: ' + st.agenda.map(a => a.title + ' ' + a.min + 'q').join(' · ');
        box.appendChild(ag);
      }
    };
    render();
    window.__azMeetInt = setInterval(render, 1000);
  }

  const c = calc();
  return { ok: true, meetingCode: code, planMinutes: st.dur, elapsed: c.elapsedText, remaining: c.remainingText, percentUsed: c.pct, agenda: st.agenda, overtime: c.remainingSec < 0, next5MinWarning: c.remainingSec <= 300 && c.remainingSec > 0, myAdvice: advice(c) };
};
