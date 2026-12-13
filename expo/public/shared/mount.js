import {navigation} from './places.js';
const spot=document.querySelector('[data-places]');
const nav=navigation(spot.dataset.places);
nav.classList.add('word');
spot.replaceWith(nav);
