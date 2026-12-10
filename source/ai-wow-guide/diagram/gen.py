import json, html, sys
FONT='"Neue Frutiger","Avenir Next",Arial,Helvetica,sans-serif'
CSS='''
:root{--green:#009C82;--dark:#212B2C;--bg2:#F1F4F4;--blue:#337696;--red:#BD2E51;--line:#D3D8D8;--line2:#AAB4B5;--ink2:#4A5455;--accent:#459A83;--grey:#C6C5BF;--lblue:#85CEE4;--shade:#00735F}
*{box-sizing:border-box;text-shadow:none}
html,body{margin:0;height:100%;background:#fff;color:var(--dark);font-family:FONT}
.wrap{height:100%;display:flex;flex-direction:column}
header{display:flex;align-items:flex-end;gap:12px;padding:2vh 2.5vw 0;flex-wrap:wrap}
header h1{font:700 clamp(18px,2.4vw,38px)/1.1 FONT;margin:0;flex:1;min-width:240px}
.kicker{display:block;font:700 clamp(11px,.9vw,15px)/1.3 FONT;color:var(--shade);margin-bottom:4px}
.btn{font:700 clamp(12px,1vw,16px)/1 FONT;padding:.75em 1.1em;border-radius:4px;border:2px solid var(--line2);background:transparent;color:var(--ink2);cursor:pointer}
.btn.primary{background:var(--blue);border-color:var(--blue);color:#fff}
.btn:focus-visible,.node:focus-visible{outline:3px solid var(--blue);outline-offset:3px}
.stage{flex:1;min-height:0}
svg{width:100%;height:100%;display:block}
.node{cursor:pointer;outline:none}
.node .shape{transition:stroke .2s,stroke-width .2s}
.node:hover .shape{stroke:var(--dark);stroke-width:3}
.node.on .shape{stroke:var(--red);stroke-width:5}
.t{font:700 22px FONT}.s{font:400 16px FONT}
.edge{fill:none;stroke:#8E9798;stroke-width:3;transition:stroke .2s,stroke-width .2s,opacity .2s}
.edge.dash{stroke-dasharray:10 7}.edge.dot{stroke-dasharray:2 6;stroke-linecap:round}.edge.thin{stroke-width:2;stroke:var(--line2)}
.edge.on{stroke:var(--red);stroke-width:5;opacity:1}
.dim .edge:not(.on){opacity:.18}.dim .node:not(.on){opacity:.35}
.el{font:400 15px FONT;fill:var(--ink2)}.el.on{fill:var(--red);font-weight:700}
.colh{font:700 18px FONT;fill:var(--shade)}
.lg{font:400 15px FONT;fill:var(--dark)}.lgh{font:700 15px FONT;fill:var(--dark)}
.panel{margin:0 2.5vw 2vh;min-height:clamp(60px,12vh,120px);background:var(--dark);color:#fff;border-radius:4px;border-top:4px solid var(--accent);padding:1.3vh 1.6vw;display:flex;gap:1.2vw;align-items:flex-start}
.panel .step{font:700 clamp(18px,2vw,32px)/1 FONT;color:#fff;min-width:1.4em}
.panel h2{font:700 clamp(14px,1.3vw,22px)/1.2 FONT;margin:0 0 .3em}
.panel p{font:400 clamp(12px,1vw,17px)/1.45 FONT;margin:0;color:#fff}
.panel .src{font-weight:700;color:#fff;opacity:.8}
.panel .close{margin-left:auto;background:transparent;border:0;color:#fff;font-size:clamp(16px,1.4vw,24px);cursor:pointer;line-height:1}
@media print{.panel,header .btn{display:none}}
'''.replace('FONT',FONT)

def wrap_text(lines, x, y, cls, fill, size_gap):
    out=[]
    for i,l in enumerate(lines):
        out.append(f'<text class="{cls}" x="{x}" y="{y+i*size_gap}" text-anchor="middle" fill="{fill}">{html.escape(l)}</text>')
    return ''.join(out)

def shape(kind,cx,cy,w,h,fill,stroke,dash=False):
    x,y=cx-w/2,cy-h/2
    d=' stroke-dasharray="10 7"' if dash else ''
    st=f'fill="{fill}" stroke="{stroke}" stroke-width="2"{d} class="shape"'
    if kind=='person': return f'<circle cx="{cx}" cy="{cy}" r="{h/2}" {st}/>'
    if kind=='agent': return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{h/2}" {st}/>'
    if kind=='rule': return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="4" {st}/>'
    if kind=='file':
        f=22; return f'<path d="M{x} {y+4} Q{x} {y} {x+4} {y} H{x+w-f} L{x+w} {y+f} V{y+h-4} Q{x+w} {y+h} {x+w-4} {y+h} H{x+4} Q{x} {y+h} {x} {y+h-4} Z" {st}/>'
    if kind=='doc':
        return f'<path d="M{x} {y} H{x+w} V{y+h-12} Q{x+w*0.75} {y+h-24} {x+w/2} {y+h-10} T{x} {y+h-8} Z" {st}/>'
    if kind=='gate': return f'<path d="M{cx} {y} L{x+w} {cy} L{cx} {y+h} L{x} {cy} Z" {st}/>'
    if kind=='store':
        e=14; return f'<path d="M{x} {y+e} A{w/2} {e} 0 0 1 {x+w} {y+e} V{y+h-e} A{w/2} {e} 0 0 1 {x} {y+h-e} Z M{x} {y+e} A{w/2} {e} 0 0 0 {x+w} {y+e}" {st}/>'
    if kind=='skill':
        k=22; return f'<path d="M{x+k} {y} H{x+w-k} L{x+w} {cy} L{x+w-k} {y+h} H{x+k} L{x} {cy} Z" {st}/>'
    raise ValueError(kind)

def build(D, out):
    svg=[f'<svg viewBox="0 0 {D["vb"][0]} {D["vb"][1]}" role="img" aria-labelledby="dt dd" preserveAspectRatio="xMidYMid meet">',
         f'<title id="dt">{html.escape(D["title"])}</title><desc id="dd">{html.escape(D["desc"])}</desc>',
         '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#8E9798"/></marker>',
         '<marker id="ahon" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#BD2E51"/></marker></defs>']
    for x in D.get('extra_back',[]): svg.append(x)
    for c in D.get('colh',[]): svg.append(f'<text class="colh" x="{c[1]}" y="{c[2]}" text-anchor="middle">{html.escape(c[0])}</text>')
    svg.append('<g id="edges">')
    for e in D['edges']:
        cls='edge '+e.get('style','')
        both=' marker-start="url(#ah)"' if e.get('both') else ''
        svg.append(f'<!-- edge: {e["from"]} → {e["to"]}, {e.get("style","solid") or "solid"} --><path class="{cls}" id="{e["id"]}" d="{e["d"]}" marker-end="url(#ah)"{both} data-from="{e["from"]}" data-to="{e["to"]}"/>')
        if e.get('label'):
            lx,ly=e['lpos']; svg.append(f'<text class="el" id="l-{e["id"]}" x="{lx}" y="{ly}" text-anchor="{e.get("anchor","middle")}">{html.escape(e["label"])}</text>')
    svg.append('</g><g id="nodes">')
    for n in D['nodes']:
        cx,cy,w,h=n['box']
        svg.append(f'<!-- node: "{n["t"][0]}" --><g class="node" id="n-{n["id"]}" data-id="{n["id"]}" tabindex="0" role="button" aria-label="{html.escape(" ".join(n["t"]))}">')
        for k in range(n.get('stack',0),0,-1):
            svg.append(shape(n['kind'],cx+8*k,cy-8*k,w,h,n['fill'],n['stroke']).replace('class="shape"','opacity=".55"'))
        svg.append(shape(n['kind'],cx,cy,w,h,n['fill'],n['stroke'],n.get('dash',False)))
        nt=len(n['t']); ns=len(n.get('s',[]))
        top=cy-((nt*26+ns*20)/2)+18
        svg.append(wrap_text(n['t'],cx,top,'t',n['ink'],26))
        svg.append(wrap_text(n.get('s',[]),cx,top+nt*26-4,'s',n['ink'],20))
        svg.append('</g>')
    svg.append('</g>')
    for x in D.get('extra',[]): svg.append(x)
    svg.append('</svg>')
    info={n['id']:{'t':' '.join(n['t']),'p':n['p'],'src':n.get('src','')} for n in D['nodes']}
    page=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(D["title"])} · How I work with Claude</title>
<style>{CSS}</style></head>
<body><div class="wrap">
<header><h1><span class="kicker">{html.escape(D["kicker"])}</span>{html.escape(D["title"])}</h1>
{'<button class="btn primary" id="play">▶ Play the loop</button>' if D.get('steps') else ''}<button class="btn" id="reset">Reset</button></header>
<div class="stage" id="stage">{''.join(svg)}</div>
<div class="panel" id="panel" aria-live="polite"><div class="step" id="pstep"></div><div><h2 id="ptitle"></h2><p id="ptext"></p></div><button class="close" id="pclose" aria-label="Close">✕</button></div>
</div>
<script>
(function(){{
var INFO={json.dumps(info)};
var STEPS={json.dumps(D.get('steps',[]))};
var IDLE={json.dumps(D['idle'])};
var stage=document.getElementById('stage'),timer=null,idx=-1;
function clear(){{stage.classList.remove('dim');document.querySelectorAll('.on').forEach(function(e){{e.classList.remove('on');}});document.querySelectorAll('.edge').forEach(function(e){{e.setAttribute('marker-end','url(#ah)');if(e.hasAttribute('marker-start'))e.setAttribute('marker-start','url(#ah)');}});}}
function lite(id){{var e=document.getElementById(id);if(!e)return;e.classList.add('on');if(e.tagName==='path'){{e.setAttribute('marker-end','url(#ahon)');if(e.hasAttribute('marker-start'))e.setAttribute('marker-start','url(#ahon)');var l=document.getElementById('l-'+id);if(l)l.classList.add('on');}}}}
function show(s,t,p,src){{document.getElementById('pstep').textContent=s||'';document.getElementById('ptitle').textContent=t;var x=document.getElementById('ptext');x.textContent=p+' ';if(src){{var sp=document.createElement('span');sp.className='src';sp.textContent=src;x.appendChild(sp);}}}}
function idle(){{show('',IDLE[0],IDLE[1],'');}}
function step(i){{clear();idx=i;var st=STEPS[i];stage.classList.add('dim');st.n.forEach(function(n){{lite('n-'+n);}});st.e.forEach(lite);show(String(i+1),st.t,st.p,st.src);}}
function node(id){{clear();stage.classList.add('dim');lite('n-'+id);document.querySelectorAll('.edge').forEach(function(e){{if(e.dataset.from===id||e.dataset.to===id){{lite(e.id);lite('n-'+(e.dataset.from===id?e.dataset.to:e.dataset.from));}}}});var hop=[];document.querySelectorAll('.edge').forEach(function(e){{if(e.dataset.from===id)hop.push(e.dataset.to);}});document.querySelectorAll('.edge').forEach(function(e){{if(hop.indexOf(e.dataset.from)>=0&&!/dot/.test(e.getAttribute('class'))){{lite(e.id);lite('n-'+e.dataset.to);}}}});var i=INFO[id];show('',i.t,i.p,i.src);}}
function stop(){{if(timer){{clearInterval(timer);timer=null;}}var b=document.getElementById('play');if(b)b.textContent='▶ Play the loop';}}
var pb=document.getElementById('play');
if(pb)pb.addEventListener('click',function(){{if(timer){{stop();return;}}step((idx+1)%STEPS.length);pb.textContent='❚❚ Pause';timer=setInterval(function(){{if(idx>=STEPS.length-1){{stop();return;}}step(idx+1);}},3800);}});
document.getElementById('reset').addEventListener('click',function(){{stop();clear();idx=-1;idle();}});
document.getElementById('pclose').addEventListener('click',function(){{stop();clear();idle();}});
document.querySelectorAll('.node').forEach(function(g){{function a(){{stop();node(g.dataset.id);}}g.addEventListener('click',a);g.addEventListener('keydown',function(e){{if(e.key==='Enter'||e.key===' '){{e.preventDefault();a();}}}});}});
document.addEventListener('keydown',function(e){{if(e.key==='Escape'){{stop();clear();idle();}}}});
idle();
}})();
</script></body></html>'''
    open(out,'w').write(page)

D=json.load(open(sys.argv[1])); build(D, sys.argv[2]); print('built',sys.argv[2])
