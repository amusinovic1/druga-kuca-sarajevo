'use strict';

const mobileNav = document.querySelector('.mobile-nav');
mobileNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => { mobileNav.open = false; });
});
mobileNav.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && mobileNav.open) {
    mobileNav.open = false;
    mobileNav.querySelector('summary').focus();
  }
});

const tabBar = document.querySelector('#menu-tabs');
const tabs = Array.from(tabBar.querySelectorAll('a'));
const panels = tabs.map((tab) => document.querySelector(tab.hash));

function selectMenu(index) {
  tabs.forEach((tab, itemIndex) => {
    const selected = itemIndex === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[itemIndex].hidden = !selected;
  });
}

tabBar.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].tabIndex = 0;
  tab.addEventListener('click', (event) => {
    event.preventDefault();
    selectMenu(index);
  });
  tab.addEventListener('keydown', (event) => {
    const destinations = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    if (event.key === ' ') {
      event.preventDefault();
      selectMenu(index);
    } else if (Object.hasOwn(destinations, event.key)) {
      event.preventDefault();
      const destination = destinations[event.key];
      selectMenu(destination);
      tabs[destination].focus();
    }
  });
});

function selectLinkedMenu() {
  const linked = tabs.findIndex((tab) => tab.hash === window.location.hash);
  if (linked >= 0) selectMenu(linked);
}

selectMenu(0);
selectLinkedMenu();
window.addEventListener('hashchange', selectLinkedMenu);

const form = document.querySelector('#catering-form');
const eventType = document.querySelector('#event-type');
const dateInput = document.querySelector('#event-date');
const guests = document.querySelector('#event-size');
const place = document.querySelector('#event-place');
const notes = document.querySelector('#event-notes');
const draft = document.querySelector('#draft');
const draftBody = document.querySelector('#draft-body');
const emailDraft = document.querySelector('#email-draft');
const draftStatus = document.querySelector('#draft-status');
const sarajevoDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Sarajevo', year: 'numeric', month: '2-digit', day: '2-digit',
});

function refreshMinimumDate() {
  const parts = Object.fromEntries(sarajevoDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
  dateInput.min = `${parts.year}-${parts.month}-${parts.day}`;
}

refreshMinimumDate();
dateInput.addEventListener('focus', refreshMinimumDate);
place.addEventListener('input', () => place.setCustomValidity(''));
form.hidden = false;

form.addEventListener('submit', (event) => {
  event.preventDefault();
  refreshMinimumDate();
  const location = place.value.trim();
  place.setCustomValidity(location ? '' : 'Unesite grad ili naziv prostora.');
  if (!form.reportValidity()) return;

  const [year, month, day] = dateInput.value.split('-');
  const details = notes.value.trim();
  const lines = [
    'Poštovani, zanima me ponuda za catering.', '',
    `Vrsta događaja: ${eventType.value}`,
    `Datum: ${day}.${month}.${year}.`,
    `Broj gostiju: ${guests.value}`,
    `Lokacija: ${location}`,
  ];
  if (details) lines.push(`Napomena: ${details}`);
  lines.push('', 'Molim vas da potvrdite dostupnost termina i pošaljete ponudu. Hvala!');
  const message = lines.join('\n');
  draftBody.textContent = message;
  emailDraft.href = `mailto:drugakuca@drugakuca.ba?subject=${encodeURIComponent('Upit za catering')}&body=${encodeURIComponent(message.replaceAll('\n', '\r\n'))}`;
  draftStatus.textContent = '';
  form.hidden = true;
  draft.hidden = false;
  draft.querySelector('h4').focus();
});

document.querySelector('#edit-draft').addEventListener('click', () => {
  draft.hidden = true;
  form.hidden = false;
  eventType.focus();
});

document.querySelector('#copy-draft').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draftBody.textContent);
    draftStatus.textContent = 'Tekst upita je kopiran.';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(draftBody);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    draftStatus.textContent = 'Tekst upita je označen. Kopirajte ga iz preglednika.';
  }
});

const map = document.querySelector('#map-details');
const mapCanvas = document.querySelector('#map-canvas');
map.addEventListener('toggle', () => {
  if (!map.open || mapCanvas.childElementCount) return;
  const frame = document.createElement('iframe');
  frame.title = 'Mapa restorana Druga kuća u Kolodvorskoj';
  frame.src = 'https://www.openstreetmap.org/export/embed.html?bbox=18.3815%2C43.8500%2C18.3953%2C43.8577&layer=mapnik&marker=43.8538378%2C18.38841';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  mapCanvas.append(frame);
});
