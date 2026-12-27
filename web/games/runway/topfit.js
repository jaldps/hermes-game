// Coordinates in metres on the unposed body. The common pattern and the
// imported meshes use the same reference, before the bust morph is applied.
import * as THREE from 'three';

const tops = new Set(['teebubble','teeadvisory','teegameover','teeblushx','teenine','teegothic',
  'lilactank','midnightband','petalstrap','satin','knotcrop','croptee','tubetop','sportbra',
  'croptank','highcrop','bra','bikini']);
export const fittedTop = look => look.topPiece ?? look.outfit?.replace(/^.*?_/, '');
export const isFittedTop = look => tops.has(fittedTop(look));
const clamp = x => Math.min(1, Math.max(0,x));
const smooth = x => { const v=clamp(x); return v*v*(3-2*v); };

export function topFit(ctx, shape, growth) {
  const hip = ctx.real.J.hips[1], drop = shape.drop ?? 0;
  const reference = 1.6 - .045 * drop;
  ctx.crop = growth;
  // Preserve a margin below the fabric detail, including the inner lip of a hem.
  ctx.hemLimit = reference - hip - .024;
  ctx.hem = (x,z,h) => {
    const excess = Math.max(0,h-ctx.hemLimit);
    return h - excess * smooth((z-.01)/.06) * smooth((.105-Math.abs(Math.abs(x)-.093))/.055);
  };
}

// The relief belongs to the opaque garment. No skin, jewellery or sheer
// surface is displaced. Coordinates stay attached to the skinned fabric.
export function fabricDetail(g, look, shape, own) {
  const name = g.topPiece ??= fittedTop(look);
  if (!tops.has(name)) return;
  const geo = g.mesh.geometry;
  if (!geo.attributes.aTop) {
    if (g.veil) g.veil.geometry.setAttribute('aTop', new THREE.BufferAttribute(new Float32Array(g.veil.geometry.attributes.position.count),1));
    const mask = new Float32Array(geo.attributes.position.count);
    for (const part of g.parts) {
      const d = part.userData;
      if (!d.at || d.at[0] || d.tag?.phase !== 'outfit' || d.brief || d.sheer || d.tag.metal > .4) continue;
      mask.fill(1,d.at[1],d.at[1]+part.attributes.position.count);
    }
    geo.setAttribute('aTop', new THREE.BufferAttribute(mask,1));
  }
  const size = Math.max(-.375, (Math.min(shape.bust ?? own,1.4)-own)/.8);
  const drop = (shape.drop ?? 0)*clamp(size);
  const side = Math.max(drop,.88*smooth((size-.48)/.77));
  const x = .088+.012*size+.018*side+.011;
  const y = 1.6+.009*size-.067*drop;
  const peak = g.mesh.material.userData.clothPeak;
  const depth = .105+.027*size;
  const h = coveredHeight(geo,x,y,depth+.035);
  if (peak) peak.value.set(x,h ?? y,depth,h == null ? 0 : name==='satin' ? .67 : 1);
}
// Check the actual draped mesh on both sides. Sample vertical sections
// through the centre and shoulders of the relief. A gap in the fabric breaks
// the interval, so a second strap or a lower layer cannot extend the hem.
function coveredHeight(geo, x, y, z) {
  const p=geo.attributes.position.array, index=geo.index.array, mask=geo.attributes.aTop.array;
  const columns=[-1,1].flatMap(s=>[-.018,-.009,0,.009,.018].map(dx=>({x:s*(x+dx), spans:[]})));
  for (let t=0;t<index.length;t+=3) {
    if (!mask[index[t]]) continue;
    const a=index[t]*3, b=index[t+1]*3, c=index[t+2]*3;
    if (Math.max(p[a+2],p[b+2],p[c+2])<z || Math.max(p[a+1],p[b+1],p[c+1])<y-.065 ||
        Math.min(p[a+1],p[b+1],p[c+1])>y+.085) continue;
    const left=Math.min(p[a],p[b],p[c]), right=Math.max(p[a],p[b],p[c]);
    for(const col of columns) {
      if (col.x<left || col.x>right) continue;
      let lo=Infinity, hi=-Infinity;
      for(let j=0;j<3;j++) {
        const i=index[t+j]*3, k=index[t+(j+1)%3]*3;
        if (p[i]===p[k] || (col.x-p[i])*(col.x-p[k])>0) continue;
        const h=p[i+1]+(p[k+1]-p[i+1])*(col.x-p[i])/(p[k]-p[i]);
        lo=Math.min(lo,h); hi=Math.max(hi,h);
      }
      if(hi>lo) col.spans.push([lo,hi]);
    }
  }
  for (const col of columns) {
    const merged=[];
    for(const span of col.spans.sort((a,b)=>a[0]-b[0])) {
      const last=merged.at(-1);
      if(last && span[0]<=last[1]+.0002) last[1]=Math.max(last[1],span[1]);
      else merged.push(span);
    }
    col.spans=merged;
  }
  for(let h=y;h<=y+.03;h+=.002) {
    if(columns.every(col=>col.spans.some(([lo,hi])=>lo<=h-.023 && hi>=h+.019))) return h;
  }
  return null;
}
