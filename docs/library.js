'use strict';
const $ = selector => document.querySelector(selector);
const grid = $('.grid');
const cards = Array.from(grid.children);
const topics = [...document.querySelectorAll('.topics button')];
const favorites = $('#favorites');
const search = $('input');
const sort = $('select');
const empty = $('#empty');
const storageKey = 'director-20-books.saved';
const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(ids)) cards.forEach(card => {
    if (ids.includes(card.id)) saved.add(card.id);
  });
} catch { /* Избранное доступно в текущей вкладке. */ }

let group = 0;
let savedOnly = false;
const normalize = str => str.toLowerCase().replaceAll('ё', 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
const index = cards.map(card => normalize([
  card.dataset.full, card.querySelector('h2').textContent,
  card.querySelector('.author').textContent, card.querySelector('.description').textContent,
  card.querySelector('.tag').title, card.querySelector('.tag').textContent
].join(' ')));

function render() {
  const terms = normalize(search.value).split(' ');
  let count = 0;
  cards.forEach((card, i) => {
    const active = saved.has(card.id);
    card.querySelector('.save').setAttribute('aria-pressed', active);
    card.hidden = (savedOnly && !active) || (group && Number(card.dataset.group) !== group)
      || !terms.every(term => index[i].includes(term));
    if (!card.hidden) count++;
  });
  topics.forEach((button, i) => button.setAttribute('aria-pressed', group === i));
  favorites.setAttribute('aria-pressed', savedOnly);
  favorites.querySelector('span').textContent = saved.size;
  $('output').textContent = count + (count === 1 ? ' книга' : count >= 2 && count <= 4 ? ' книги' : ' книг');
  empty.hidden = count > 0;
  empty.querySelector('p').textContent = savedOnly && !saved.size
    ? 'Нажмите на закладку на обложке, чтобы добавить книгу в избранное.'
    : 'Попробуйте другой запрос или выберите другую тему.';
}

function reorder() {
  const key = card => {
    switch (sort.selectedIndex) {
      case 1: return card.dataset.full;
      case 2: return card.querySelector('.author').textContent.split(',')[0].split(' ').pop();
      case 3: return card.querySelector('.tag').title;
      default: return '';
    }
  };
  grid.append(...[...cards].sort((a, b) => key(a).localeCompare(key(b), 'ru')));
}
cards.forEach(card => card.querySelector('.save').addEventListener('click', () => {
  if (saved.has(card.id)) saved.delete(card.id);
  else saved.add(card.id);
  try { localStorage.setItem(storageKey, JSON.stringify([...saved])); } catch {}
  render();
}));
topics.forEach((button, i) => button.addEventListener('click', () => {
  group = i;
  if (!i) savedOnly = false;
  render();
}));
favorites.addEventListener('click', () => {
  savedOnly = !savedOnly;
  group = 0;
  search.value = '';
  render();
});
empty.querySelector('button').addEventListener('click', () => {
  savedOnly = false;
  group = 0;
  search.value = '';
  render();
  search.focus();
});
search.addEventListener('input', render);
sort.addEventListener('change', reorder);
render();
