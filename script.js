    const API = "https://restcountries.com/v3.1/name/";
    const FIELDS = "?fields=name,capital,population,region,flags,cca2";
    const grid = document.getElementById("grid");
    const msg = document.getElementById("msg");
    let data = [];

    // Offline sample used when the API cannot be reached
    const SAMPLE = [
      { name: { common: "India" }, capital: ["New Delhi"], population: 1417000000, region: "Asia", flags: { png: "https://flagcdn.com/w320/in.png", alt: "Flag of India" } },
      { name: { common: "Japan" }, capital: ["Tokyo"], population: 124500000, region: "Asia", flags: { png: "https://flagcdn.com/w320/jp.png", alt: "Flag of Japan" } },
      { name: { common: "Brazil" }, capital: ["Brasília"], population: 216400000, region: "Americas", flags: { png: "https://flagcdn.com/w320/br.png", alt: "Flag of Brazil" } },
    ];

    const fmt = n => n.toLocaleString();

    function renderGrid(list) {
      grid.innerHTML = list.map((c, i) => `
        <article class="country" data-i="${i}" style="--d:${i * .06}s">
          <img class="flag" src="${c.flags.png}" alt="${c.flags.alt || c.name.common}" loading="lazy" />
          <div class="info">
            <h3>${c.name.common}</h3>
            <p>Capital: ${(c.capital || ["—"]).join(", ")}<br>Population: ${fmt(c.population)}<br>Region: ${c.region}</p>
          </div>
        </article>`).join("");
    }

    function skeletons() {
      grid.innerHTML = Array.from({ length: 3 }, () => `<div class="skel"></div>`).join("");
    }

    async function search(q) {
      if (!q) return;
      msg.textContent = "";
      skeletons();
      try {
        const res = await fetch(API + encodeURIComponent(q) + FIELDS);
        if (res.status === 404) { grid.innerHTML = ""; msg.textContent = `No country found for "${q}".`; return; }
        if (!res.ok) throw new Error(res.status);
        data = await res.json();
      } catch {
        data = SAMPLE.filter(c => c.name.common.toLowerCase().includes(q.toLowerCase()));
        msg.textContent = data.length ? "Live data unavailable. Showing sample data." : `No country found for "${q}".`;
      }
      renderGrid(data);
    }

    document.getElementById("q").addEventListener("keydown", e => {
      if (e.key === "Enter") search(e.target.value.trim());
    });
    document.querySelectorAll(".chips button").forEach(b => b.addEventListener("click", () => {
      document.getElementById("q").value = b.dataset.q; search(b.dataset.q);
    }));

    grid.addEventListener("click", e => {
      const card = e.target.closest(".country"); if (!card) return;
      const c = data[+card.dataset.i];
      document.getElementById("mflag").src = c.flags.png;
      document.getElementById("mname").textContent = c.name.common;
      document.getElementById("mdl").innerHTML = `
        <dt>Capital</dt><dd>${(c.capital || ["—"]).join(", ")}</dd>
        <dt>Population</dt><dd>${fmt(c.population)}</dd>
        <dt>Region</dt><dd>${c.region}</dd>`;
      document.getElementById("modal").classList.add("open");
    });
    const close = () => document.getElementById("modal").classList.remove("open");
    document.getElementById("mclose").addEventListener("click", close);
    document.getElementById("modal").addEventListener("click", e => { if (e.target.id === "modal") close(); });

    search("india");
  
