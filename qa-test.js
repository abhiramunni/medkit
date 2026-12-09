/* MedKit QA — headless jsdom, no external resources. */
/* Hand-verified seed expectations (Wed 9 Dec 2026, IST — seeds are relative
   to today, so these hold on any run date):
   Profiles: Me (Abhi) / Amma (Deepa) / Achan (Unni).
   ME meds: Vitamin D3 1000 IU (Morning 08:00, 28 left, exp 2027-06-30),
     Omega-3 1000 mg (Night 21:30, 20 left, exp 2027-01-20),
     Paracetamol 650 mg (as-needed, 10 left, exp 2027-05-31).
   AMMA meds: Thyroxine 50 mcg (06:30, 24 left), Metformin 500 mg
     (08:00+20:00, 40 left), Calcium+D3 500 mg (13:00, 15 left).
   ACHAN meds: Amlodipine 5 mg (08:00, 9 left), Atorvastatin 10 mg (21:00, 26 left).
   TODAY seeds: Me D3 taken, Omega-3 pending -> Me 1/2 = 50%.
     Amma all 4 taken -> 4/4 = 100%. Achan amlodipine taken, atorvastatin
     pending -> 1/2 = 50%.
   DAYS SUPPLY: D3 28/1=28, Omega-3 20/1=20, Thyroxine 24, Metformin 40/2=20,
     Calcium 15, Amlodipine 9 (REFILL flag, <=10), Atorvastatin 26.
   EXPIRY (from 9 Dec 2026): Omega-3 2027-01-20 = 42 days (flag, <=90);
     Calcium 2027-02-15 = 68 days (flag); D3 2027-06-30 = 203 (no flag).
   HISTORY (past 6 days): Me taken [2,2,1,2,2,2] of 2; Amma [4,4,4,3,4,4]
     of 4; Achan [2,2,2,2,2,1] of 2.
   ME 7-day adherence: history 11/12 + today 1/2 = 12/14 = 86% (rounded).
   ME missed count: Dec 5 shortfall 1 + today 0 (Omega-3 not yet 2h late at
     build time) = 1. NOTE: if QA runs after 23:30 IST, Omega-3 counts as
     missed and this becomes 2 — test asserts <=2 and >=1 instead of exact.
   STREAKS: Me 3 (Dec 8,7,6 full, Dec 5 partial). Amma 2 (Dec 8,7 full,
     Dec 6 partial 3/4). Achan 0 (Dec 8 partial).
   Guides: 6. Profiles: 3 chips.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
function t(name, cond, extra){
  if(cond){ pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function eq(name, got, want){
  t(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
}
const sleep = ms => new Promise(r => setTimeout(r, ms));

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/medkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;
window.confirm = () => true; /* auto-accept confirms in QA */
function q(s){ return document.querySelector(s); }
function qa(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }
function fire(el, type){ el.dispatchEvent(new window.Event(type, {bubbles:true})); }
function click(el){ el.dispatchEvent(new window.MouseEvent('click', {bubbles:true})); }

async function main(){
await sleep(150);

/* --- static structure --- */
t('title', document.title.indexOf('MedKit') === 0, document.title);
t('intro present', !!q('#intro'));
t('hero photo', !!q('.hero img') && q('.hero img').getAttribute('src') === 'medkit-hero.webp');
t('flatlay photo', !!q('.band img') && q('.band img').getAttribute('src') === 'medkit-flatlay.webp');
t('3 profile chips', qa('.pchip').length === 3);
t('Me chip active by default', q('.pchip[data-profile="me"]').classList.contains('on'));
t('6 guides', qa('.guide').length === 6);
t('disclaimer present', document.body.textContent.indexOf('not medical advice') !== -1);
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.body.textContent));
t('sample bar visible', q('#sampleBar').style.display !== 'none');

/* --- Me: today card (1/2 = 50%) --- */
t('today head 1 of 2', q('#todayHead').textContent.indexOf('1 of 2 doses taken') !== -1, q('#todayHead').textContent);
eq('ring 50%', q('#ringPct').textContent, '50%');
t('next dose is Omega-3', q('#nextDoseName').textContent.indexOf('Omega-3') !== -1, q('#nextDoseName').textContent);
eq('streak chip 3-day', q('#streakChip').textContent, '3-day streak');
eq('stat adherence 86%', q('#statAdh').textContent, '86%');
eq('stat streak 3', q('#statStreak').textContent, '3');
t('stat missed 1 or 2 (time-dependent)', ['1','2'].indexOf(q('#statMissed').textContent) !== -1, q('#statMissed').textContent);

/* --- Me: timeline --- */
eq('Me timeline has 2 doses', qa('#timeline .dose').length, 2);
t('D3 row shows Taken', qa('#timeline .dose')[0].textContent.indexOf('Vitamin D3') !== -1 && !!qa('#timeline .dose')[0].querySelector('[data-untake]'));
t('Omega-3 row has Taken button', !!qa('#timeline .dose')[1].querySelector('[data-take]'));
t('morning group present', q('#timeline').textContent.indexOf('Morning') !== -1);
t('night group present', q('#timeline').textContent.indexOf('Night') !== -1);

/* --- Me: cabinet --- */
eq('Me cabinet has 3 meds', qa('#shelf .med').length, 3);
t('D3 28 pills left', q('#shelf').textContent.indexOf('28 pills left') !== -1);
t('D3 28 days supply', q('#shelf').textContent.indexOf('28 days of supply') !== -1);
t('Omega-3 20 days supply', q('#shelf').textContent.indexOf('20 days of supply') !== -1);
t('Paracetamol as-needed chip', q('#shelf').textContent.indexOf('Only when needed') !== -1);
t('Omega-3 expiry flag 42 days', q('#shelf').textContent.indexOf('Expires in 42 days') !== -1);

/* --- Me: alerts --- */
t('alert mentions Omega-3 expiry', q('#alerts').textContent.indexOf('Omega-3') !== -1);
t('no refill alert for Me', q('#alerts').textContent.indexOf('running low') === -1);

/* --- mark Omega-3 taken, then undo --- */
click(qa('#timeline .dose')[1].querySelector('[data-take]'));
await sleep(50);
eq('after taking Omega-3 ring 100%', q('#ringPct').textContent, '100%');
t('today head 2 of 2', q('#todayHead').textContent.indexOf('2 of 2 doses taken') !== -1);
t('Omega-3 left now 19', q('#shelf').textContent.indexOf('19 pills left') !== -1);
t('next dose all-done', q('#nextDoseName').textContent.indexOf('All doses done') !== -1);
click(qa('#timeline .dose')[1].querySelector('[data-untake]'));
await sleep(50);
eq('after undo ring back to 50%', q('#ringPct').textContent, '50%');
t('Omega-3 left back to 20', q('#shelf').textContent.indexOf('20 pills left') !== -1);

/* --- switch to Amma: 4/4 = 100% --- */
click(q('.pchip[data-profile="amma"]'));
await sleep(50);
eq('Amma ring 100%', q('#ringPct').textContent, '100%');
t('Amma head 4 of 4', q('#todayHead').textContent.indexOf('4 of 4 doses taken') !== -1);
eq('Amma timeline 4 doses', qa('#timeline .dose').length, 4);
eq('Amma cabinet 3 meds', qa('#shelf .med').length, 3);
t('Metformin 20 days supply', q('#shelf').textContent.indexOf('20 days of supply') !== -1);
t('Calcium expiry flag 68 days', q('#shelf').textContent.indexOf('Expires in 68 days') !== -1);
eq('Amma streak 2', q('#statStreak').textContent, '2');
t('Amma adherence 96% (27/28)', q('#statAdh').textContent === '96%', q('#statAdh').textContent);

/* --- switch to Achan: 1/2 = 50%, refill flag --- */
click(q('.pchip[data-profile="achan"]'));
await sleep(50);
eq('Achan ring 50%', q('#ringPct').textContent, '50%');
eq('Achan timeline 2 doses', qa('#timeline .dose').length, 2);
t('Amlodipine refill flag', q('#shelf').textContent.indexOf('Order soon') !== -1);
t('Amlodipine 9 days left', q('#shelf').textContent.indexOf('9 days of supply') !== -1);
t('Achan alert refill', q('#alerts').textContent.indexOf('running low') !== -1);
eq('Achan streak 0', q('#statStreak').textContent, '0');

/* --- restock Achan amlodipine +30 --- */
click(q('#shelf [data-restock="m-aml"]'));
await sleep(50);
t('amlodipine now 39 left', q('#shelf').textContent.indexOf('39 pills left') !== -1);
t('refill flag cleared after restock', q('#shelf').textContent.indexOf('Order soon') === -1);

/* --- back to Me, add a medicine --- */
click(q('.pchip[data-profile="me"]'));
await sleep(50);
click(q('#addMedBtn'));
await sleep(50);
t('modal opens', q('#medModal').classList.contains('open'));
q('#fName').value = 'Test Tablet'; fire(q('#fName'), 'input');
q('#fStrength').value = '250 mg'; fire(q('#fStrength'), 'input');
q('#fPurpose').value = 'QA test'; fire(q('#fPurpose'), 'input');
q('#fLeft').value = '14'; fire(q('#fLeft'), 'input');
var mornCb = q('#slotPick label[data-slot="0"] input[type=checkbox]');
mornCb.checked = true; fire(mornCb, 'change');
q('#medForm').dispatchEvent(new window.Event('submit', {bubbles:true, cancelable:true}));
await sleep(50);
t('modal closes after save', !q('#medModal').classList.contains('open'));
eq('Me cabinet now 4 meds', qa('#shelf .med').length, 4);
t('new med in cabinet', q('#shelf').textContent.indexOf('Test Tablet') !== -1);
eq('Me timeline now 3 doses', qa('#timeline .dose').length, 3);
t('today head now 1 of 3', q('#todayHead').textContent.indexOf('1 of 3 doses taken') !== -1);
var stored = JSON.parse(window.localStorage.getItem('medkit_v1'));
t('new med persisted', stored.meds.some(m => m.name === 'Test Tablet' && m.profile === 'me'));

/* --- edit the new medicine, then delete it --- */
var newMed = stored.meds.find(m => m.name === 'Test Tablet');
click(q('#shelf [data-edit="' + newMed.id + '"]'));
await sleep(50);
t('edit modal opens with name', q('#fName').value === 'Test Tablet');
q('#fPurpose').value = 'QA test edited'; fire(q('#fPurpose'), 'input');
q('#medForm').dispatchEvent(new window.Event('submit', {bubbles:true, cancelable:true}));
await sleep(50);
t('edited purpose shows', q('#shelf').textContent.indexOf('QA test edited') !== -1);
click(q('#shelf [data-del="' + newMed.id + '"]'));
await sleep(50);
eq('Me cabinet back to 3 meds', qa('#shelf .med').length, 3);
eq('Me timeline back to 2 doses', qa('#timeline .dose').length, 2);

/* --- guides accordion --- */
click(q('[data-guide="0"]'));
await sleep(30);
t('guide 0 opens', q('.guide[data-g="0"]').classList.contains('open'));
t('guide 0 body mentions double up', q('.guide[data-g="0"] .body').textContent.indexOf('Never take two doses') !== -1);
click(q('[data-guide="2"]'));
await sleep(30);
t('guide 2 opens, guide 0 closes', q('.guide[data-g="2"]').classList.contains('open') && !q('.guide[data-g="0"]').classList.contains('open'));

/* --- remove samples --- */
click(q('#removeSamples'));
await sleep(50);
eq('cabinet empty after removing samples', qa('#shelf .med').length, 0);
t('sample bar hidden', q('#sampleBar').style.display === 'none');
t('empty state shows', q('#shelf').textContent.indexOf('cabinet is empty') !== -1);
t('timeline empty state shows', q('#timeline').textContent.indexOf('No doses scheduled today') !== -1);
eq('ring 100% with no doses', q('#ringPct').textContent, '100%');

/* --- intro / coach behaviour --- */
t('intro hides on click', (function(){ click(q('#intro')); return q('#intro').classList.contains('hide'); })());
await sleep(600);
t('coach opens after intro', q('#coach').classList.contains('open'));
t('coach step 1 text', q('#coachTitle').textContent.indexOf('Welcome to MedKit') !== -1);
click(q('#coachNext')); await sleep(30);
t('coach step 2', q('#coachTitle').textContent.indexOf('Tap Taken') !== -1);
click(q('#coachNext')); await sleep(30);
t('coach step 3', q('#coachTitle').textContent.indexOf('Refills') !== -1);
click(q('#coachNext')); await sleep(30);
t('coach closes on Done', !q('#coach').classList.contains('open'));

/* --- errors --- */
t('zero uncaught JS errors', errors.length === 0, errors.join(' | '));

console.log('\nMedKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
}
main().catch(e => { console.error('QA harness error:', e); process.exit(2); });
