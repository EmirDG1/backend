// ====== Datos (inmutables) ======
const CARS = Object.freeze([
  {id:1, brand:"Toyota", model:"Corolla", year:2022, price:345000, km:15000, fuel:"Gasolina", img:"img/toyota_corolla.jpg"},
  {id:2, brand:"Toyota", model:"Yaris",   year:2021, price:285000, km:22000, fuel:"Gasolina", img:"img/toyota_yaris.jpg"},
  {id:3, brand:"Honda",  model:"Civic",   year:2020, price:365000, km:30000, fuel:"Gasolina", img:"img/honda_civic.png"},
  {id:4, brand:"Honda",  model:"CR-V",    year:2019, price:420000, km:45000, fuel:"Gasolina", img:"img/honda_crv.jpg"},
  {id:5, brand:"Mazda",  model:"3",       year:2022, price:390000, km:12000, fuel:"Gasolina", img:"img/mazda_3.jpg"},
  {id:6, brand:"Mazda",  model:"CX-5",    year:2021, price:470000, km:25000, fuel:"Gasolina", img:"img/mazda_cx5.jpg"},
  {id:7, brand:"Nissan", model:"Sentra",  year:2020, price:310000, km:38000, fuel:"Gasolina", img:"img/nissan_sentra.jpg"},
  {id:8, brand:"Nissan", model:"Versa",   year:2019, price:245000, km:52000, fuel:"Gasolina", img:"img/nissan_versa.jpg"},
  {id:9, brand:"Ford",   model:"Mustang", year:2018, price:590000, km:60000, fuel:"Gasolina", img:"img/ford_mustang.jpg"},
  {id:10,brand:"Chevrolet",model:"Onix",  year:2022, price:320000, km:18000, fuel:"Gasolina", img:"img/chevrolet_onix.jpg"},
]);

// ====== Helpers ======
const $ = s => document.querySelector(s);
const formatPrice = n => n.toLocaleString('es-MX',{style:'currency',currency:'MXN',maximumFractionDigits:0});
const toLower = s => (s ?? "").toString().trim().toLowerCase();

// ====== Nodos ======
const resultsEl=$("#results"), emptyEl=$("#empty"), countEl=$("#count");
const qEl=$("#q"), brandEl=$("#brand"), modelEl=$("#model"), minEl=$("#min"), maxEl=$("#max");
const applyBtn=$("#apply"), clearBtn=$("#clear");

// ====== Opciones dinámicas ======
const setFrom = (arr, mapFn) => new Set(arr.map(mapFn));
const sortAsc = (a,b)=>a>b?1:a<b?-1:0;

const mountBrands = cars => {
  const brands=[...setFrom(cars,c=>c.brand)].sort(sortAsc);
  brandEl.insertAdjacentHTML("beforeend", brands.map(b=>`<option value="${b}">${b}</option>`).join(""));
};
const mountModels = (cars, brand) => {
  const models=cars.filter(c=>!brand||c.brand===brand).map(c=>c.model)
    .filter((m,i,a)=>a.indexOf(m)===i).sort(sortAsc);
  modelEl.innerHTML=`<option value="">Todos los modelos</option>`+models.map(m=>`<option>${m}</option>`).join("");
};

// ====== Predicados (filter) ======
const byQuery = q => c => !q || (`${c.brand} ${c.model}`).toLowerCase().includes(toLower(q));
const byBrand = b => c => !b || c.brand===b;
const byModel = m => c => !m || c.model===m;
const byPrice = (min,max) => c => c.price >= (min||0) && c.price <= (max||Number.MAX_SAFE_INTEGER);

// Composición de filtros
const applyFilters = (cars,{q,brand,model,min,max}) =>
  cars.filter(byQuery(q)).filter(byBrand(brand)).filter(byModel(model)).filter(byPrice(min,max));

// ====== Render ======
const card = c => `
<article class="card" tabindex="0" aria-label="${c.brand} ${c.model} ${c.year}">
  <div class="thumb">
    <img loading="lazy" src="${c.img}" alt="Foto ${c.brand} ${c.model}"
      onerror="console.warn('No se encontró esta imagen:', this.src); this.onerror=null; this.src='img/placeholder_car.jpg';">
  </div>
  <div class="content">
    <div class="title">
      <h3>${c.brand} ${c.model} <span class="muted">• ${c.year}</span></h3>
      <span class="chip">${formatPrice(c.price)}</span>
    </div>
    <div class="muted">Kilometraje: ${c.km.toLocaleString('es-MX')} km • Combustible: ${c.fuel}</div>
    <div class="badges">
      <span class="badge">ID ${c.id}</span><span class="badge">${c.brand}</span><span class="badge">${c.model}</span>
    </div>
  </div>
</article>`;

const render = list => {
  resultsEl.innerHTML = list.map(card).join("");
  countEl.textContent = `${list.length} resultado${list.length!==1?'s':''}`;
  emptyEl.style.display = list.length ? "none" : "block";
};

// ====== Controladores ======
const getUI = () => ({
  q:qEl.value, brand:brandEl.value, model:modelEl.value,
  min:Number(minEl.value||0), max:Number(maxEl.value||Number.MAX_SAFE_INTEGER)
});
const update = () => render(applyFilters(CARS, getUI()));

// Eventos
brandEl.addEventListener("change", ()=>{ mountModels(CARS, brandEl.value); modelEl.value=""; update(); });
[qEl, modelEl, minEl, maxEl].forEach(el=>el.addEventListener("input", update));
applyBtn.addEventListener("click", update);
clearBtn.addEventListener("click", ()=>{ qEl.value=""; brandEl.value=""; mountModels(CARS,""); modelEl.value=""; minEl.value=""; maxEl.value=""; update(); });

// Inicial
mountBrands(CARS); mountModels(CARS,""); render(CARS);

// ====== Evidencias FP para la rúbrica ======
const findById = id => CARS.find(c=>c.id===id);        // find
const existsExpensive = amt => CARS.some(c=>c.price>amt); // some
const allGas = CARS.every(c=>c.fuel==="Gasolina");        // every
const totalValue = CARS.reduce((acc,c)=>acc+c.price,0);   // reduce
console.log({ejemplosFP:{car5:findById(5),anyAbove500k:existsExpensive(500000),allGas,inventoryTotal:totalValue}});
