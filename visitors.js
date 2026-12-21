// Today's visitors (global header). One count per browser per day (Korean time), stored in Firestore
// visits/{YYYY-MM-DD}.n — the rules only allow +1. Uses the REST API, so no Firebase SDK is loaded.
(function () {
  var el = document.querySelector('.gh-count');
  if (!el || !window.fetch) return;
  var KEY = 'AIzaSyBo1BrNIZ7zG5D_1ISGckP3Y8OdgAjJ0nI';
  var DB = 'projects/sscv2-98e6a/databases/(default)/documents';
  var API = 'https://firestore.googleapis.com/v1/';
  var day;
  try { day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
  catch (e) { day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10); }
  var seen = null;
  try { seen = localStorage.getItem('gh-visit'); } catch (e) {}
  function show(n) { if (n >= 0) { el.textContent = Number(n).toLocaleString('en-US'); el.classList.add('on'); } }
  function read() {
    fetch(API + DB + '/visits/' + day + '?key=' + KEY)
      .then(function (r) { return r.status === 404 ? { fields: { n: { integerValue: '0' } } } : r.json(); })
      .then(function (d) { show(+((d.fields && d.fields.n && d.fields.n.integerValue) || 0)); })
      .catch(function () {});
  }
  if (seen === day) return read();
  fetch(API + DB + ':commit?key=' + KEY, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{ transform: { document: DB + '/visits/' + day,
      fieldTransforms: [{ fieldPath: 'n', increment: { integerValue: '1' } }] } }] })
  }).then(function (r) { return r.ok ? r.json() : Promise.reject(); })
    .then(function (d) {
      try { localStorage.setItem('gh-visit', day); } catch (e) {}
      var t = d.writeResults && d.writeResults[0].transformResults;
      t && t[0] ? show(+t[0].integerValue) : read();
    })
    .catch(read);
})();
