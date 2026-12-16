// Local runtime so the .dc.html design files run straight from disk, with no server or build.
// Covers only what these designs use: {{holes}}, <sc-if>, <sc-for>, <dc-import> and events.
(function () {
  // The design canvas refers to artwork by upload id; locally the same art lives in ./art.
  const art = {
    '945318fce1cd0d0e1fa7587cf9158a3c': 'apple',
    '3813849d00eba86e143066d84147a07a': 'banana',
    '3a577577259418f5fe07dad6f19ac192': 'bread',
    'b1f6aa9ae3a8640466ae55cd27f4fa31': 'milk',
    'd633cffea7e783bcb2c5d2a972ade67b': 'cheese',
    'e2212cc0faa685f3dd2d195c5366224f': 'juice',
    '363a98a9c96ca2b5731b9e823312dc47': 'cookie',
    '6c034776279a116407aa721347b04278': 'carrot',
    '0b6cd69da19ea1d6d3280c913077a1d5': 'assistant'
  };

  document.head.insertAdjacentHTML('beforeend', '<style>x-dc{display:none}</style>');

  window.DCLogic = class {
    constructor() { this.props = {}; this.state = {}; }
    setState(patch) { Object.assign(this.state, patch); if (this._render) this._render(); }
  };

  const whole = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  const get = (scope, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), scope);
  const fill = (text, scope) => text.replace(/\{\{\s*([^}]+?)\s*\}\}/g, (_, p) => get(scope, p) ?? '');
  const local = (v) => v.replace(/^\/_blob\/(\w+)$/, (m, id) => (art[id] ? 'art/' + art[id] + '.svg' : m));

  function build(source, scope, out) {
    for (const node of source.childNodes) {
      if (node.nodeType === 3) { out.appendChild(document.createTextNode(fill(node.data, scope))); continue; }
      if (node.nodeType !== 1) continue;
      const tag = node.localName;
      if (tag === 'helmet') continue;
      if (tag === 'sc-if') {
        if (get(scope, node.getAttribute('value').match(whole)[1])) build(node, scope, out);
        continue;
      }
      if (tag === 'sc-for') {
        const list = get(scope, node.getAttribute('list').match(whole)[1]) || [];
        const as = node.getAttribute('as');
        list.forEach((item, i) => build(node, { ...scope, [as]: item, $index: i }, out));
        continue;
      }
      const el = document.createElementNS(node.namespaceURI, tag);
      el._on = {};
      for (const { name, value } of node.attributes) {
        const hole = value.match(whole);
        if (name.startsWith('on')) {
          // Inputs report every keystroke, as they do on the canvas.
          const event = name === 'onchange' ? 'oninput' : name;
          if (hole) el._on[event] = get(scope, hole[1]);
        } else {
          el.setAttribute(name, local(fill(value, scope)));
        }
      }
      build(node, scope, el);
      out.appendChild(el);
    }
  }

  // Update the live page in place so focus, typed text and touch drags survive a re-render.
  function patch(live, next) {
    const a = [...live.childNodes];
    const b = [...next.childNodes];
    b.forEach((n, i) => {
      const o = a[i];
      if (!o) { live.appendChild(n); bind(n); return; }
      if (o.nodeName !== n.nodeName) { live.replaceChild(n, o); bind(n); return; }
      if (n.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
      for (const { name } of [...o.attributes]) if (!n.hasAttribute(name)) o.removeAttribute(name);
      for (const { name, value } of n.attributes) if (o.getAttribute(name) !== value) o.setAttribute(name, value);
      for (const k in o._on) if (!(k in n._on)) o[k] = null;
      o._on = n._on;
      for (const k in o._on) o[k] = o._on[k];
      patch(o, n);
      if ((o.localName === 'input' || o.localName === 'textarea') && o.value !== (n.getAttribute('value') ?? '')) o.value = n.getAttribute('value') ?? '';
    });
    a.slice(b.length).forEach((o) => live.removeChild(o));
  }

  function bind(el) {
    if (el.nodeType !== 1) return;
    for (const k in el._on) el[k] = el._on[k];
    if (el.localName === 'textarea') el.value = el.getAttribute('value') ?? '';
    el.childNodes.forEach(bind);
  }

  document.addEventListener('DOMContentLoaded', () => {
    const template = document.querySelector('x-dc');
    const query = new URLSearchParams(location.search);

    // Single-screen boards only wrap Main with a starting state, so go straight there.
    const wrapped = template.querySelector('dc-import');
    if (wrapped) {
      location.replace(wrapped.getAttribute('name') + '.dc.html?start=' + wrapped.getAttribute('start'));
      return;
    }

    const script = document.querySelector('script[data-dc-script]');
    const spec = JSON.parse(script.getAttribute('data-props') || '{}');
    const Component = new Function('DCLogic', script.textContent + '\nreturn Component;')(window.DCLogic);
    const component = new Component();
    template.remove();
    // Tweaks can be set in the address, e.g. ?showCoinTotal=true
    for (const [key, value] of query) {
      component.props[key] = value === 'true' ? true : value === 'false' ? false : value;
    }

    template.querySelectorAll('helmet > *').forEach((n) => document.head.appendChild(n.cloneNode(true)));

    const size = spec.$preview || { width: 1280, height: 800 };
    const stage = document.createElement('div');
    stage.style.cssText = `position:fixed;left:50%;top:50%;width:${size.width}px;height:${size.height}px`;
    document.body.appendChild(stage);
    const fit = () => {
      const scale = Math.min(innerWidth / size.width, innerHeight / size.height);
      stage.style.transform = `translate(-50%,-50%) scale(${scale})`;
    };
    addEventListener('resize', fit);
    fit();

    component._render = () => {
      const next = document.createElement('div');
      build(template, component.renderVals(), next);
      patch(stage, next);
    };
    component._render();
  });
})();
