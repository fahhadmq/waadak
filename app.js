
const REVIEW_UNLOCK_AT = '2027-02-22T00:00:00+03:00';

const $ = (id) => document.getElementById(id);
const views = ['homeView','savedView','reviewView','loadingView','errorView'];

function show(id) {
  views.forEach(v => $(v).classList.toggle('hidden', v !== id));
}

function currentUrl(id) {
  const u = new URL(location.href);
  u.search = '';
  u.hash = '';
  u.searchParams.set('id', id);
  return u.toString();
}

function showError() {
  show('errorView');
}

async function api(path, options = {}) {
  const r = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || 'تعذر إكمال الطلب');
  return data;
}

const input = $('goalInput');

input.addEventListener('input', () => {
  $('charCount').textContent = `${input.value.length} / 240`;
});

$('goalForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const goal = input.value.trim();
  if (!goal) return;

  const btn = $('saveButton');
  btn.disabled = true;
  btn.textContent = 'نحفظ وعدك...';

  try {
    const data = await api('/api/create', {
      method: 'POST',
      body: JSON.stringify({ goal })
    });

    history.replaceState({}, '', currentUrl(data.id));
    $('savedGoal').textContent = goal;
    $('shareUrl').textContent = currentUrl(data.id);
    show('savedView');

  } catch (err) {
    alert(err.message + ' — تأكد من إعداد قاعدة البيانات قبل النشر.');

  } finally {
    btn.disabled = false;
    btn.innerHTML = 'احفظ وعدك <span>←</span>';
  }
});

$('copyButton').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('shareUrl').textContent);
    $('copyButton').textContent = 'تم النسخ ✓';
  } catch {
    $('copyButton').textContent = 'انسخ الرابط يدوياً';
  }
});

$('shareButton').addEventListener('click', async () => {
  const url = $('shareUrl').textContent;

  if (navigator.share) {
    try {
      await navigator.share({
        title: 'وعدك في رمضان',
        text: 'هذا وعدي لنفسي في رمضان. ارجع له معي في 15 رمضان.',
        url
      });
    } catch {}
  } else {
    $('copyButton').click();
  }
});

// إضافة تذكير 15 رمضان إلى التقويم
$('calendarButton').addEventListener('click', () => {
  const url = $('shareUrl').textContent;

  const escapeICS = (text) => String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');

  const now = new Date().toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');

  const event = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Waadak//Ramadan Reminder//AR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${crypto.randomUUID()}@waadak.vercel.app`,
    `DTSTAMP:${now}`,
    'DTSTART;VALUE=DATE:20270222',
    'DTEND;VALUE=DATE:20270223',
    'SUMMARY:رجعت لوعدك؟',
    `DESCRIPTION:${escapeICS('راجع وعدك لنفسك في رمضان ❤️\n' + url)}`,
    'BEGIN:VALARM',
    'TRIGGER:-P1D',
    'ACTION:DISPLAY',
    'DESCRIPTION:بكرة موعد مراجعة وعدك',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([event], {
    type: 'text/calendar;charset=utf-8'
  });

  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = downloadUrl;
  link.download = 'waadak-reminder.ics';
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
});

async function loadGoal(id) {
  show('loadingView');

  try {
    const data = await api('/api/goal?id=' + encodeURIComponent(id));

    $('reviewGoal').textContent = data.goal;
    $('reviewThanks').classList.toggle('hidden', !data.review_status);

    if (data.review_status) {
      const labels = {
        done: 'جميل! حافظ على هذا الإنجاز، وتقبّل الله منك.',
        working: 'استمر، باقي من رمضان فرصة تكمل فيها وعدك.',
        not_started: 'لا بأس، ابدأ بخطوة صغيرة. ما زال بإمكانك.'
      };

      $('reviewThanks').textContent =
        labels[data.review_status] || 'شكراً لصدقك مع نفسك.';
    }

    const unlocked = Date.now() >= new Date(REVIEW_UNLOCK_AT).getTime();

    if (unlocked) {
      show('reviewView');

      document.querySelectorAll('.status-button').forEach(b => {
        b.disabled = !!data.review_status;

        b.addEventListener('click', async () => {
          document.querySelectorAll('.status-button').forEach(x => {
            x.disabled = true;
          });

          try {
            await api('/api/review', {
              method: 'POST',
              body: JSON.stringify({
                id,
                status: b.dataset.status
              })
            });

            const labels = {
              done: 'جميل! حافظ على هذا الإنجاز، وتقبّل الله منك.',
              working: 'استمر، باقي من رمضان فرصة تكمل فيها وعدك.',
              not_started: 'لا بأس، ابدأ بخطوة صغيرة. ما زال بإمكانك.'
            };

            $('reviewThanks').textContent = labels[b.dataset.status];
            $('reviewThanks').classList.remove('hidden');

          } catch {
            alert('ما قدرنا نحفظ إجابتك. حاول مرة ثانية.');

            document.querySelectorAll('.status-button').forEach(x => {
              x.disabled = false;
            });
          }
        });
      });

    } else {
      $('savedGoal').textContent = data.goal;
      $('shareUrl').textContent = currentUrl(id);
      show('savedView');
    }

  } catch {
    showError();
  }
}

const params = new URLSearchParams(location.search);
const id = params.get('id');

if (id) {
  loadGoal(id);
} else {
  show('homeView');
}
