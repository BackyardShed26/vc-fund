/* Minimal stand-in for the artifact dashboard runtime: data loading, URL params, draw/calc registry. */
(function () {
  const SOURCES = { funds: '/data/funds.json', holdings: '/data/holdings.json', gps: '/data/gps.json', recent: '/data/recent.json', leaders: '/data/leaders.json' };
  const store = {};            // name -> {status, data, error}
  const calcs = {};            // name -> {inputs, fn}
  const draws = {};            // name -> fn
  let params = {};
  const readParams = () => {
    const p = {}; new URLSearchParams(location.search).forEach((v, k) => { p[k] = v; });
    if (/\/find\/?$/.test(location.pathname)) p.view = 'find'; else delete p.view;
    return p;
  };
  params = readParams();
  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const dash = {
    get colors() { return [css('--chart-1') || '#2f6fb3', css('--chart-2') || '#d9822b', css('--chart-3') || '#3a9b6b', css('--chart-4') || '#8e5bb5']; },
    params: () => ({ ...params }),
    setParams(obj) {
      for (const [k, v] of Object.entries(obj || {})) { if (v == null || v === '') delete params[k]; else params[k] = String(v); }
      const { view, ...rest } = params;
      const q = new URLSearchParams(rest).toString();
      const path = view === 'find' ? '/find' : '/';
      if (location.protocol.startsWith('http')) history.replaceState(null, '', path + (q ? `?${q}` : ''));
      renderAll();
    },
    data(name) {
      if (calcs[name]) {
        const c = calcs[name];
        const ins = c.inputs.map((i) => store[i] || { status: 'loading' });
        if (ins.some((i) => i.status === 'error')) return { status: 'error' };
        if (ins.some((i) => i.status !== 'ok')) return { status: 'loading' };
        try { return { status: 'ok', data: c.fn(...ins.map((i) => i.data)) }; } catch (e) { console.error(name, e); return { status: 'error', error: e }; }
      }
      return store[name] || { status: 'loading' };
    },
    calc(name, spec) { calcs[name] = { inputs: spec.inputs || [], fn: spec.fn }; },
    draw(name, fn) { draws[name] = fn; renderOne(name); },
  };
  function renderOne(name) {
    document.querySelectorAll(`[data-draw="${name}"]`).forEach((el) => {
      try { draws[name](el); } catch (e) { console.error('draw', name, e); }
    });
  }
  function renderAll() { Object.keys(draws).forEach(renderOne); }
  window.dash = dash;
  Object.entries(SOURCES).forEach(([name, url]) => {
    store[name] = { status: 'loading' };
    fetch(url, { cache: 'no-cache' })
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then((d) => { store[name] = { status: 'ok', data: d }; renderAll(); })
      .catch((e) => { console.error('load', name, e); store[name] = { status: 'error', error: e }; renderAll(); });
  });
  let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(renderAll, 150); });
  window.addEventListener('popstate', () => { params = readParams(); renderAll(); });
})();
