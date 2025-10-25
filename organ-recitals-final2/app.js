// parse UK date like "11 October 2025" to Date at 13:15 local
function parseDateUK(dateStr) {
  const parts = dateStr.trim().split(' ');
  if (parts.length < 3) return new Date(dateStr);
  const day = parseInt(parts[0], 10);
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const month = monthNames.indexOf(parts[1]);
  const year = parseInt(parts[2], 10);
  return new Date(year, month, day, 13, 15, 0);
}

async function loadData() {
  const r = await fetch('data.json');
  return await r.json();
}

function makeProgramme(programme) {
  if (!programme || !programme.length) return '<p>(Programme TBA)</p>';
  return '<ul>' + programme.map(it => '<li>'+it.replace(/\n/g,'<br>')+'</li>').join('') + '</ul>';
}

function createCard(r) {
  const wrapper = document.createElement('div');
  wrapper.className = 'recital';
  const left = document.createElement('div');
  left.innerHTML = '<strong>'+r.date+'</strong>';
  const right = document.createElement('div');
  const title = document.createElement('h3');
  title.textContent = r.performer;
  const prog = document.createElement('div');
  prog.innerHTML = '<strong>Programme</strong>' + makeProgramme(r.programme);
  const bioToggle = document.createElement('button');
  bioToggle.className = 'read-more';
  bioToggle.textContent = 'Read bio ▼';
  const bio = document.createElement('div');
  bio.className = 'bio-full';
  bio.innerHTML = '<p>'+ (r.bio || '(No biography available)') + '</p>';
  bio.style.display = 'none';
  bioToggle.addEventListener('click', () => {
    const showing = bio.style.display === 'block';
    bio.style.display = showing ? 'none' : 'block';
    bioToggle.textContent = showing ? 'Read bio ▼' : 'Hide bio ▲';
  });
  right.appendChild(title);
  right.appendChild(prog);
  right.appendChild(bioToggle);
  right.appendChild(bio);
  wrapper.appendChild(left);
  wrapper.appendChild(right);
  return wrapper;
}

window.addEventListener('load', async () => {
  const data = await loadData();
  const recs = data.recitals.map(r => ({...r, _dateObj: parseDateUK(r.date)}))
                           .sort((a,b) => a._dateObj - b._dateObj);
  const now = new Date();
  const nextIdx = recs.findIndex(r => r._dateObj >= now);
  const next = nextIdx === -1 ? null : recs[nextIdx];
  const nextContainer = document.getElementById('next-recital');
  if (next) {
    nextContainer.innerHTML = '<div class="card"><h3 style="margin-top:0;">'+next.performer+'</h3><p class="muted">'+next.date+'</p><h4>Programme</h4>'+makeProgramme(next.programme)+'<h4>Performer Bio</h4><div class="bio-full" style="display:block"><p>'+(next.bio||'')+'</p></div></div>';
  } else {
    nextContainer.innerHTML = '<div class="card"><p>No upcoming recitals scheduled.</p></div>';
  }
  const list = document.getElementById('recital-list');
  recs.forEach(r => {
    const c = createCard(r);
    list.appendChild(c);
  });
  // share links
  const pageUrl = encodeURIComponent(location.href);
  const shareText = encodeURIComponent("Saturday Organ Recitals — Queens' College Chapel");
  const fb = document.getElementById('share-fb');
  const x = document.getElementById('share-x');
  const mail = document.getElementById('share-mail');
  if (fb) fb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + pageUrl;
  if (x) x.href = 'https://twitter.com/intent/tweet?text=' + shareText + '&url=' + pageUrl;
  if (mail) mail.href = 'mailto:?subject=' + encodeURIComponent('Saturday Organ Recitals') + '&body=' + shareText + '%0A' + pageUrl;
});