/* Build a mind. One mutable bit. The visitor sees the same test meals as the
   selected population, including the effects of 128 unscored observations. */
(function () {
  'use strict';
  const css = `
#workshop{font:400 1rem/1.48 Body,sans-serif;color:#edf7ff;font-variant-numeric:tabular-nums;letter-spacing:normal}
#workshop *{box-sizing:border-box}
#workshop .w-tools{display:flex;gap:.5rem;flex-wrap:wrap;margin:1.2rem 0}
#workshop button{font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;min-height:44px;margin:0;padding:.5rem .86rem;border:1px solid var(--line);border-radius:2rem;display:inline-flex;align-items:center;justify-content:center;gap:.45rem;background:#0c1d32;touch-action:manipulation;transition:background .16s}
#workshop button:hover{border-color:var(--aqua)}
#workshop button:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
#workshop button[aria-pressed=true]{color:#071526;background:var(--aqua);border-color:transparent;font-weight:600}
#workshop .w-grid{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:clamp(1.25rem,3.5vw,3.5rem);align-items:start}
#workshop p{font:inherit;margin:0;color:var(--muted);max-width:none}
#workshop b{color:#f2f7ff;font-weight:600}
#workshop .w-rows{display:grid;grid-template-columns:1fr 1.18fr 1fr 1fr;align-items:stretch;gap:.5rem .4rem;margin:0 0 1rem}
#workshop .w-rows>span{display:flex;align-items:center;justify-content:center;gap:.45rem;line-height:1.2;text-align:center;font-size:.91rem;color:var(--muted);padding:.26rem 0}
#workshop .w-rows>span:nth-child(4n+1){justify-content:flex-start;text-align:left}
#workshop .w-rows button{padding:.55rem .15rem;border-radius:.65rem;min-width:0;font-weight:600;background:#0e233b}
#workshop .w-rows button[data-lit="1"]{background:#263040;color:var(--gold);border-color:#ffdb9052}
#workshop .w-rows button[data-side]{background:#0b2838;color:var(--aqua);border-color:#88e9fb3d}
#workshop .w-bulb{display:inline-block;flex:none;width:.84rem;height:.84rem;border-radius:50%;border:1.5px solid #97afcb;background:#071022}
#workshop .w-bulb.w-lit{background:var(--gold);box-shadow:0 0 6px #ffd18370,0 0 14px #ffe2947d;border-color:#ffffd9}
#workshop .w-toggle{display:flex;align-items:center;gap:.5rem;margin:.8rem 0;cursor:pointer;width:fit-content}
#workshop .w-toggle input{margin:0;width:1.25rem;height:1.25rem;padding:0;accent-color:var(--aqua);cursor:pointer}
#workshop .w-scores>div{display:grid;grid-template-columns:minmax(0,1.55fr) 1fr 1fr;align-items:center;line-height:1.22;text-align:right}
#workshop .w-scores>div>span{padding:.7rem 0;border-bottom:1px solid var(--line);font-size:1.02rem}
#workshop .w-scores>div:first-child>span{padding:.3rem 0 .6rem;font-size:.91rem;font-weight:600}
#workshop .w-scores>div>span:nth-child(3n+1){text-align:left;color:var(--muted);font-size:.93rem}
#workshop .w-scores>div>span:nth-child(3n+2){color:var(--aqua);font-weight:600}
#workshop .w-outcome{padding:.9rem 0 .22rem;font-size:1.04rem;color:var(--gold)}
#workshop .w-explain{font-size:.93rem;line-height:1.48}
#workshop .w-view{margin-top:.85rem;display:flex;gap:3px;height:10px}
#workshop .w-view i{flex:1;background:#67738d;border-radius:3px}
#workshop .w-view .w-hit{background:var(--aqua);box-shadow:0 0 8px #3dddee25}
#workshop .w-view-caption{margin:.4rem 0 .6rem;color:var(--muted);font-size:.89rem}
@media(max-width:850px){#workshop .w-grid{grid-template-columns:1fr}}
@media(max-width:540px){#workshop .w-tools{display:grid;grid-template-columns:1fr 1fr}
#workshop .w-tools button{padding:.5rem .18rem;font-size:.94rem}
#workshop .w-rows{gap:.4rem .28rem}
#workshop .w-rows button,#workshop .w-rows>span{font-size:.89rem;gap:.27rem}
#workshop .w-rows>span{font-size:.84rem}
#workshop .w-scores>div>span:nth-child(3n+1){font-size:.87rem}
#workshop .w-bulb{width:.7rem;height:.7rem}}
`;
  let host, world, warm, preset = 'last', custom = 106, design;
  const labels = ['Dark', 'Lit'], sides = ['Left', 'Right'];
  const lamp = n => '<i aria-hidden="true" class="w-bulb'+(n?' w-lit':'')+'"></i>'+labels[n];
  const el = selector => host.querySelector(selector);

  // Recover exactly the initial 128 test inputs. The visible trial begins only
  // after they have driven this particular circuit, including a custom latch.
  function warmup(id) {
    const seed = 3 * id + 2;
    const mix = n => {
      n = Math.imul(n ^ (n>>>16), 0x7feb352d);
      n = Math.imul(n ^ (n>>>15), 0x846ca68b);
      return n ^ (n>>>16);
    };
    let a = mix(seed+0x9e3779b9), b = mix(seed+0x3c6ef372),
        c = mix(seed+0xdaa66d2b), d = mix(seed+0x78dde6e4);
    function word() {
      const v = Math.imul(b,5), out = Math.imul((v<<7)|(v>>>25),9), shift = b<<9;
      c ^= a; d ^= b; b ^= c; a ^= d; c ^= shift; d = (d<<11)|(d>>>21);
      return out>>>0;
    }
    const threshold = Math.floor((4 + 8*(Math.floor(id/100)%125))*4294967296/1000);
    const pair = [word()>>>31, word()>>>31];
    return Array.from({length:128},(_,k) => pair[k%2] ^= +(word() >= threshold));
  }
  function accuracy(v,p) {
    // See analysis/THEORY.md. Only four update tables have nonzero advantage.
    const g = (v>>>4)&3, f = v&15;
    if (v<64 || g===0 || g===3) return .5;
    const sign = [2,11].includes(f) ? 1 : [1,7].includes(f) ? -1 : 0;
    return .5 + (g===2 ? sign : -sign) * (1-2*p)/(4*(1+p));
  }
  function evaluate(v) {
    let bit = 0, hits = 0;
    const ribbon = [];
    const read = x => { bit = v<64 ? 0 : (v >>> (2*bit+x))&1; };
    warm.forEach(read);
    for (const {x} of world.frames) {
      const hit = ((v >>> (4+bit))&1) === x;
      if (ribbon.length < 24) ribbon.push(hit);
      hits += +hit;
      read(x);
    }
    return {hits,ribbon};
  }
  function build() {
    host.innerHTML = `<style>${css}</style>
      <div class="w-tools" role="group" aria-label="Try a design">
        <button type="button" data-mode="last">Last side</button>
        <button type="button" data-mode="best">Best one-bit rule</button>
        <button type="button" data-mode="evolved">Evolved rule</button>
        <button type="button" data-mode="custom">My design</button>
      </div>
      <div class="w-grid"><div>
        <div class="w-rows" role="group" aria-label="Change the six rules">
          <span>Lamp now</span><span>Guess</span><span>After left</span><span>After right</span>
          ${[0,1].map(m=>`<span>${lamp(m)}</span><button type="button" data-k="${4+m}"></button><button type="button" data-k="${2*m}"></button><button type="button" data-k="${2*m+1}"></button>`).join('')}
        </div>
        <p><b>Think of your bit as a tiny lamp.</b> Find its row, guess a side, then use the real meal’s side to set the lamp for next time. Tap any rule to flip it.</p>
        <label class="w-toggle"><input type="checkbox"> Keep the lamp working</label>
        <p class="w-explain" data-tip></p>
      </div><div>
        <div class="w-scores" role="table" aria-label="Score comparison"></div>
        <div class="w-outcome" role="status" aria-live="polite" aria-atomic="true"></div>
        <div class="w-view" aria-hidden="true"></div>
        <div class="w-view-caption"></div>
        <p class="w-explain" data-notes></p>
      </div></div>`;
    host.querySelectorAll('[data-mode]').forEach(btn => btn.onclick = () => {
      preset = btn.dataset.mode;
      update();
    });
    host.querySelectorAll('[data-k]').forEach(btn => btn.onclick = () => {
      const k = +btn.dataset.k;
      // Editing a hidden row or write rule on a disabled lamp re-enables it.
      custom = (design ^ (1<<k)) | (k===4 ? 0 : 64);
      preset = 'custom';
      update();
    });
    el('input').onchange = event => {
      custom = (design&63) | (event.target.checked ? 64 : 0);
      preset = 'custom';
      update();
    };
  }
  function update() {
    const p = (4+8*(Math.floor(world.id/100)%125))/1000;
    const cost = Math.floor(world.id/12500)*.0035;
    design = {last:106, best:p<=.5 ? 98 : 82, evolved:world.genome, custom}[preset];
    const active = design >= 64;
    host.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.mode===preset)));
    host.querySelectorAll('[data-k]').forEach(b => {
      const k = +b.dataset.k, value = (design>>>k)&1, row = k<4 ? k>>1 : k-4;
      b.innerHTML = k<4 ? lamp(value) : sides[value];
      b.dataset[k<4?'lit':'side'] = String(value);
      b.setAttribute('aria-label', 'Lamp '+labels[row].toLowerCase()+', '+(k<4 ?
        'after food on the '+sides[k%2].toLowerCase()+' set lamp to '+labels[value] :
        'guess '+sides[value])+'. Tap to change.');
    });
    el('input').checked = active;
    const hint = preset==='last' ? 'The lamp lights after a right meal. You always guess the last side.' :
      preset==='best' ? 'Left turns the lamp dark. Right flips it. That tracks odd and even runs of right meals.' :
      preset==='evolved' ? 'This is the most common rule in the final generation.' :
      'Your six rules stay with you as you visit other worlds.';
    el('[data-tip]').textContent = !active ? 'The lamp stays dark and costs nothing. Only the dark row’s guess counts. Changing a hidden rule reconnects the lamp.' : hint;
    const {hits,ribbon} = evaluate(design);
    const percent = x => (100*x).toFixed(2)+'%';
    const expected = accuracy(design,p), evolved = accuracy(world.genome,p);
    const ownCost = active ? cost : 0, evoCost = world.genome>=64 ? cost : 0;
    const net = expected-ownCost, delta = hits-world.hits;
    const entries = [
      ['Copy '+(p*100).toFixed(1)+'%','Your rule','Evolved'],
      ['512 meals',percent(hits/512),percent(world.hits/512)],
      ['Long-run hits',percent(expected),percent(evolved)],
      ['Cost per turn',ownCost.toFixed(4),evoCost.toFixed(4)],
      ['Long-run net',net.toFixed(4),(evolved-evoCost).toFixed(4)]
    ];
    el('.w-scores').innerHTML = entries.map((row,i) => '<div role="row">'+row.map((t,j) => {
      const role = i===0 ? 'columnheader' : j===0 ? 'rowheader' : 'cell';
      return '<span role="'+role+'">'+t+'</span>';
    }).join('')+'</div>').join('');
    const compare = !delta ? 'a tie' : Math.abs(delta)+(Math.abs(delta)===1?' meal':' meals')+(delta>0?' ahead':' behind');
    el('.w-outcome').textContent = hits+' of 512 correct, '+compare+'. Expected net food per turn is '+net.toFixed(4)+'.';
    el('.w-view').innerHTML = ribbon.map(h=>'<i class="'+(h?'w-hit':'')+'"></i>').join('');
    el('.w-view-caption').textContent = 'First 24 guesses · '+ribbon.filter(Boolean).length+' hits in aqua';
    const verdict = Math.abs(net-.5)<1e-10 ? 'matches' : net>.5 ? 'beats' : 'falls below';
    el('[data-notes]').textContent = 'A hit earns one meal. After upkeep, this rule '+verdict+' the free fixed guess of 0.5 meals per turn in the long run. A lucky streak can change a short test. Try another world to check your design.';
  }
  window.loadWorkshop = function loadWorkshop(selected) {
    const box = document.getElementById('workshop');
    if (!box) return;
    if (box !== host) { host = box; build(); }
    world = selected; warm = warmup(world.id);
    update();
  };
})();
