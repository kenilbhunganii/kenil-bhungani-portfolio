const T3="/vendor/three";const fine=matchMedia("(pointer: fine)").matches,reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;if(fine&&!reduce&&window.WebGL2RenderingContext){let edt1=function(f,n,d,v,z){let k=0;v[0]=0;z[0]=-1e20;z[1]=1e20;for(let q=1;q<n;q++){let s=(f[q]+q*q-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k]);while(s<=z[k]){k--;s=(f[q]+q*q-(f[v[k]]+v[k]*v[k]))/(2*q-2*v[k])}k++;v[k]=q;z[k]=s;z[k+1]=1e20}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;const dq=q-v[k];d[q]=dq*dq+f[v[k]]}},edt=function(grid,w,h){const g=grid,n=Math.max(w,h);const f=new Float32Array(n),d=new Float32Array(n),v=new Int32Array(n),z=new Float32Array(n+1);for(let x=0;x<w;x++){for(let y=0;y<h;y++)f[y]=g[y*w+x];edt1(f,h,d,v,z);for(let y=0;y<h;y++)g[y*w+x]=d[y]}for(let y=0;y<h;y++){const o=y*w;for(let x=0;x<w;x++)f[x]=g[o+x];edt1(f,w,d,v,z);for(let x=0;x<w;x++)g[o+x]=Math.sqrt(d[x])}return g},blur3=function(a,w,h,r){if(r<1)return a;let src=a,dst=new Float32Array(w*h);const pass=(s,d,horiz)=>{const n=horiz?w:h,m=horiz?h:w,inv=1/(2*r+1);for(let j=0;j<m;j++){const at=i=>horiz?j*w+Math.min(n-1,Math.max(0,i)):Math.min(n-1,Math.max(0,i))*w+j;let acc2=0;for(let i=-r;i<=r;i++)acc2+=s[at(i)];for(let i=0;i<n;i++){d[horiz?j*w+i:i*w+j]=acc2*inv;acc2+=s[at(i+r+1)]-s[at(i-r)]}}};for(let k=0;k<3;k++){pass(src,dst,true);[src,dst]=[dst,src===a?new Float32Array(w*h):src];pass(src,dst,false);[src,dst]=[dst,src]}return src},wallColor=function(mark){if(mark.closest(".end-info"))return[.086,.086,.106];for(let e=mark;e;e=e.parentElement){const c=rgbOf(getComputedStyle(e).backgroundColor);if(c&&c[3]>.5)return c.slice(0,3)}return[1,1,1]},build=function(mark){const old=states.get(mark);if(old)dispose(old);const fs=parseFloat(getComputedStyle(mark).fontSize)||100;const spans=[...mark.querySelectorAll(".mk")];const mw=mark.offsetWidth,mh=mark.offsetHeight,pad=Math.round(fs*.22);const W=mw+2*pad,H=mh+2*pad,S=Math.min(1.25,Math.max(.8,1500/W));const cw=Math.round(W*S),ch=Math.round(H*S);const probe=document.createElement("i");probe.style.cssText="display:inline-block;width:0;height:0;vertical-align:baseline";mark.appendChild(probe);const base=probe.offsetTop-mark.offsetTop;probe.remove();const cs=getComputedStyle(mark),ls=parseFloat(cs.letterSpacing)||0;const cv=document.createElement("canvas");cv.width=cw;cv.height=ch;const g=cv.getContext("2d",{willReadFrequently:true});g.font=`500 ${fs*S}px "Funnel Display"`;g.textBaseline="alphabetic";g.letterSpacing="0px";const bpx=[];spans.slice(0,MAXL).forEach(sp=>{const x0=sp.offsetLeft-mark.offsetLeft,w=sp.offsetWidth;bpx.push(pad+x0);const c=sp.textContent;if(!c.trim())return;const adv=g.measureText(c).width/S;const x=pad+x0+(w-(adv+ls))/2;g.fillStyle="#000";g.fillText(c,x*S,(pad+base)*S)});const last=spans[Math.min(MAXL,spans.length)-1];bpx.push(pad+last.offsetLeft-mark.offsetLeft+last.offsetWidth);const img=g.getImageData(0,0,cw,ch).data;const INF=1e20,go2=new Float32Array(cw*ch),gi=new Float32Array(cw*ch);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){const a=img[(y*cw+x)*4+3]/255,j=(ch-1-y)*cw+x;go2[j]=a===1?0:a===0?INF:Math.max(0,.5-a)**2;gi[j]=a===1?INF:a===0?0:Math.max(0,a-.5)**2}const dout=edt(go2,cw,ch),din=edt(gi,cw,ch);const raw=new Float32Array(cw*ch);for(let i=0;i<cw*ch;i++)raw[i]=(din[i]-dout[i])/S;const soft=blur3(raw,cw,ch,Math.max(1,Math.round(fs*.032*S)));const sd=new Float32Array(cw*ch*4);const edge=blur3(raw,cw,ch,Math.max(1,Math.round(fs*.012*S)));for(let i=0;i<cw*ch;i++){sd[i*4]=raw[i];sd[i*4+1]=soft[i];sd[i*4+2]=edge[i]}const sdfT=floatTex(sd,cw,ch);const kT=floatTex(new Float32Array(KN*4),KN,1);const tok=rgbOf(getComputedStyle(mark).color)||[159/255,178/255,230/255];const dark=mark.closest(".end-info")?1:0;const L=new THREE.Vector3(-.25,1,.9).normalize();const U={uSdf:{value:sdfT},uKt:{value:kT},uEnv:{value:envTex},uSize:{value:new THREE.Vector2(W,H)},uR:{value:fs*.085},uAmp:{value:fs*.07},uGrow:{value:fs*.012},uKmax:{value:0},uEnvS:{value:envS},uDark:{value:dark},uTok:{value:new THREE.Vector3(tok[0],tok[1],tok[2])},uWall:{value:new THREE.Vector3(...lin(wallColor(mark)))},uLd:{value:L},uShadow:{value:new THREE.Vector3(.063,.047,.118)}};Object.assign(U,{uAcc:{value:null},uN:{value:0},uQ:{value:new Array(8).fill(0)},uRes:{value:new THREE.Vector2(1,1)}});const VS="varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }";const sm=(frag,uniforms)=>new THREE.ShaderMaterial({uniforms,fragmentShader:frag,vertexShader:VS,blending:THREE.NoBlending,depthTest:false,depthWrite:false});const mats={det:sm(FRAG+MAIN_DET,U),pt:sm(FRAG+MAIN_PT,U),show:sm(SHOW,{uDet:{value:null},uAccS:{value:null},uMix:{value:0}})};const mesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),mats.det);mesh.frustumCulled=false;const scene=new THREE.Scene;scene.add(mesh);const st={mark,scene,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),mesh,mats,U,W,H,pad,bpx,n:Math.min(MAXL,spans.length),key:sizeKey(mark),host:mark.offsetParent};states.set(mark,st);return st},dispose=function(st){st.mesh.geometry.dispose();Object.values(st.mats).forEach(m=>m.dispose());st.U.uSdf.value.dispose();st.U.uKt.value.dispose();states.delete(st.mark)},putK=function(st,ks){const tex=st.U.uKt.value,d=tex.image.data,half=!floatLinear,r=st.U.uR.value;const ov=(x,w,l,rr)=>Math.max(0,Math.min(x+w/2,rr)-Math.max(x-w/2,l))/w;let km=0;for(let i=0;i<st.n;i++)km=Math.max(km,ks[i]||0);for(let j=0;j<KN;j++){const x=(j+.5)/KN*st.W;let a=0,b=0;for(let i=0;i<st.n;i++){const k=Math.max(0,ks[i]||0);if(!k)continue;a+=k*ov(x,r*.6,st.bpx[i],st.bpx[i+1]);b+=k*ov(x,r*4,st.bpx[i],st.bpx[i+1])}d[j*4]=half?THREE.DataUtils.toHalfFloat(a):a;d[j*4+1]=half?THREE.DataUtils.toHalfFloat(b):b}tex.needsUpdate=true;st.U.uKmax.value=km},targets=function(){const v=renderer.getDrawingBufferSize(new THREE.Vector2);if(pt&&pt.w===v.x&&pt.h===v.y)return pt;if(pt)[pt.a,pt.b,pt.d].forEach(t=>t.dispose());const mk=()=>new THREE.WebGLRenderTarget(v.x,v.y,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false});pt={a:mk(),b:mk(),d:mk(),w:v.x,h:v.y};return pt},draw=function(st,mat,target){stats.draws++;st.mesh.material=mat;renderer.setRenderTarget(target);if(target)renderer.clear();renderer.render(st.scene,st.cam);renderer.setRenderTarget(null)},step=function(){const st=active;if(!st||!ptOK||acc>=NS())return false;const T=targets();if(acc<0){draw(st,st.mats.det,T.d);acc=0}const U=st.U;U.uAcc.value=T.a.texture;U.uN.value=acc;U.uRes.value.set(T.w,T.h);for(let i=0;i<8;i++)U.uQ.value[i]=(.5+RA[i]*(acc+1))%1;stats.draws++;stats.samples++;st.mesh.material=st.mats.pt;renderer.setRenderTarget(T.b);renderer.render(st.scene,st.cam);renderer.setRenderTarget(null);[T.a,T.b]=[T.b,T.a];const S=st.mats.show.uniforms;S.uDet.value=T.d.texture;S.uAccS.value=T.a.texture;S.uMix.value=Math.min(1,(acc+1)/16);draw(st,st.mats.show,null);acc++;return acc<NS()},tick=function(){raf=0;if(!active||!ptOK)return;if(hold||performance.now()-movedAt<60){raf=requestAnimationFrame(tick);return}if(step())raf=requestAnimationFrame(tick)};let THREE=null,renderer=null,envTex=null,envS=1,booting=false,floatLinear=false,ptOK=false;const states=new Map;const MAXL=24,KN=512;const floatTex=(data,w,h)=>{const t=new THREE.DataTexture(data,w,h,THREE.RGBAFormat,floatLinear?THREE.FloatType:THREE.HalfFloatType);if(!floatLinear){const hd=new Uint16Array(data.length);for(let i=0;i<data.length;i++)hd[i]=THREE.DataUtils.toHalfFloat(data[i]);t.image.data=hd}t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t};const FRAG=`
    uniform sampler2D uSdf; uniform sampler2D uKt; uniform sampler2D uEnv;
    uniform vec2 uSize; uniform float uR; uniform float uAmp; uniform float uGrow; uniform float uKmax; uniform float uEnvS; uniform float uDark;
    uniform vec3 uTok; uniform vec3 uWall; uniform vec3 uLd; uniform vec3 uShadow;
    varying vec2 vUv;
    const float LIP = 2.6;            
    const float AMB = .6, KD = .55;   
    vec3 tokL;
    float hTop(){ return uAmp * uKmax + .5; }
    
    vec2 kq(vec2 p){ return texture2D(uKt, vec2(p.x / uSize.x, .5)).rg; }
    
    float hgt(vec2 p, out float dd){
      vec3 s = texture2D(uSdf, p / uSize).rgb; float k = kq(p).r;
      dd = s.r + uGrow * k;
      if (dd <= 0.) return 0.;
      float de = s.b + uGrow * k;   
      
      float t = clamp(max(0., min(max(s.g, s.b * .35) + uGrow * k, de)) / uR, 0., 1.);
      return uAmp * k * sin(t * 1.5708);
    }
    float hgt(vec2 p){ float dd; return hgt(p, dd); }
    
    float map(vec3 q){
      float dd; float h = hgt(q.xy, dd);
      float top = q.z - hTop();
      return dd <= 0. ? max(-dd, top) : max((q.z - h) / LIP, top);
    }
    
    float mapP(vec3 q){
      float dd; float h = hgt(q.xy, dd);
      float top = q.z - hTop();
      
      return dd <= 0. ? max(max(-dd, q.z - uAmp * kq(q.xy).r - .5), top) : max(q.z - h, top);
    }
    vec3 nrm(vec2 p){
      float hx = hgt(p + vec2(1., 0.)) - hgt(p - vec2(1., 0.)), hy = hgt(p + vec2(0., 1.)) - hgt(p - vec2(0., 1.));
      return normalize(vec3(-hx, -hy, 2.));
    }
    
    float sshadow(vec3 ro, vec3 rd){
      float res = 1., t = 1., ht = hTop();
      for (int i = 0; i < 32; i++) {
        vec3 q = ro + rd * t;
        if (q.z > ht) break;
        float d = map(q);
        res = min(res, 3.5 * mapP(q) / t);
        if (res < .002) break;
        t += clamp(d, .5, uR * .35);
      }
      res = clamp(res, 0., 1.);
      return res * res * (3. - 2. * res);
    }
    
    float aoc(vec3 p, vec3 n){
      float o = 0., s = 1.;
      for (int i = 1; i <= 5; i++) { float h = uR * .13 * float(i); vec3 q = p + n * h; o += max(0., h - (q.z - hgt(q.xy))) * s; s *= .7; }
      return clamp(1. - 1.4 * o / uR, 0., 1.);
    }
    vec3 envc(vec3 d){
      vec2 uv = vec2(atan(d.x, -d.z) / 6.2832 + .5, .5 - asin(clamp(d.y, -1., 1.)) / 3.1416);
      return texture2D(uEnv, uv).rgb * uEnvS;
    }
    
    vec3 wallAt(vec2 p){ float dd; hgt(p, dd); return dd > 0. ? tokL : uWall; }
    
    vec3 letterAt(vec3 q, vec3 r){
      vec3 n = nrm(q.xy);
      float F = .04 + .96 * pow(1. - max(dot(n, -r), 0.), 5.);
      vec3 c = tokL * (AMB + KD * max(dot(n, uLd), 0.)) * (1. - F) + envc(reflect(r, n)) * F;
      return c + vec3(pow(max(dot(n, normalize(uLd - r)), 0.), 110.) * 1.4);
    }
    
    vec3 letterDif(vec3 q){ vec3 n = nrm(q.xy); return tokL * (AMB + KD * max(dot(n, uLd), 0.)); }
    
    vec4 trace(vec3 p, vec3 r, bool gloss){
      float tw = r.z < 0. ? -p.z / r.z : 1e5, t = .8, ht = hTop();
      for (int i = 0; i < 40; i++) {
        if (t > tw) return vec4(wallAt((p + r * tw).xy), 0.);
        vec3 q = p + r * t;
        if (r.z > 0. && q.z > ht) break;
        if (q.x < 0. || q.y < 0. || q.x > uSize.x || q.y > uSize.y) break;
        float d = map(q);
        if (d < .2) return vec4(gloss ? letterAt(q, r) : letterDif(q), 0.);
        t += max(d, .3);
      }
      return r.z < 0. ? vec4(wallAt((p + r * tw).xy), 0.) : vec4(envc(r), 1.);
    }
    vec3 refl(vec3 p, vec3 r){ return trace(p, r, true).rgb; }
  `;const MAIN_DET=`
    void main(){
      vec2 p = vUv * uSize;
      vec2 kk = kq(p);
      if (kk.g < .004) discard;
      tokL = pow(uTok, vec3(2.2));
      float dd; float h = hgt(p, dd);
      float k = kk.r;
      float cov = k < .012 ? 0. : clamp(dd / max(fwidth(dd), 1e-3) + .5, 0., 1.);
      vec4 outc = vec4(0.);
      if (cov < 1.) {
        
        float s = sshadow(vec3(p, .3), uLd);
        
        float kc = min(kk.r, 1.);
        float contact = (1. - smoothstep(0., uR * .7 * kc + .5, -dd)) * kc * kc * .14;
        float a = clamp((1. - s) * mix(.26, .5, uDark) + contact, 0., 1.);
        outc = vec4(uShadow * a, a);
      }
      if (cov > 0.) {
        vec3 P = vec3(p, h), N = nrm(p), V = vec3(0., 0., 1.);
        float nl = max(dot(N, uLd), 0.);
        float sh = nl > 0. ? sshadow(P + N * .6, uLd) : 0.;
        float ao = aoc(P, N);
        vec3 dif = tokL * (AMB * ao + KD * nl * sh);
        dif += tokL * tokL * .3 * (1. - sh) * ao;   
        float F = .04 + .96 * pow(1. - max(N.z, 0.), 5.);
        vec3 rc = refl(P + N * .6, reflect(-V, N));
        vec3 Hh = normalize(uLd + V);
        float spec = pow(max(dot(N, Hh), 0.), 110.) * sh * 1.4;
        vec3 col = dif * (1. - F) + rc * F + vec3(spec);
        col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
        col = mix(uTok, col, smoothstep(.012, .22, k));
        outc = vec4(col, 1.) * cov + outc * (1. - cov);
      }
      gl_FragColor = outc;
    }`;const MAIN_PT=`
    uniform sampler2D uAcc; uniform float uN; uniform float uQ[8]; uniform vec2 uRes;
    float ign(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
    float rnd(int i){ return fract(uQ[i] + ign(gl_FragCoord.xy + float(i) * vec2(17.31, 31.73))); }
    vec3 tangentOf(vec3 n){ return normalize(abs(n.z) < .9 ? cross(n, vec3(0., 0., 1.)) : cross(n, vec3(1., 0., 0.))); }
    vec3 cosDir(vec3 n, vec2 u){ vec3 t = tangentOf(n), b = cross(n, t); float a = 6.2832 * u.x, r = sqrt(u.y); return normalize(t * cos(a) * r + b * sin(a) * r + n * sqrt(1. - u.y)); }
    vec3 coneDir(vec3 d, vec2 u, float ang){ vec3 t = tangentOf(d), b = cross(d, t); float a = 6.2832 * u.x, r = sqrt(u.y) * ang; return normalize(d + (t * cos(a) + b * sin(a)) * r); }
    float vis(vec3 ro, vec3 rd){
      float t = 1., ht = hTop();
      for (int i = 0; i < 40; i++) { vec3 q = ro + rd * t; if (q.z > ht) return 1.; float d = map(q); if (d < .15) return 0.; t += max(d, .3); }
      return 1.;
    }
    void main(){
      vec2 p = (gl_FragCoord.xy + vec2(rnd(0), rnd(1)) - .5) / uRes * uSize;
      vec4 prev = texture2D(uAcc, gl_FragCoord.xy / uRes);
      vec2 kk = kq(p);
      vec4 outc = vec4(0.);
      if (kk.g >= .004) {
        tokL = pow(uTok, vec3(2.2));
        float dd; float h = hgt(p, dd);
        float k = kk.r;
        vec3 Ls = coneDir(uLd, vec2(rnd(2), rnd(3)), .16);   
        if (k < .012 || dd <= 0.) {
          
          vec3 W = vec3(p, .3);
          float v = vis(W, Ls);
          vec4 hit = trace(W, cosDir(vec3(0., 0., 1.), vec2(rnd(4), rnd(5))), false);
          vec3 Li = hit.a > .5 ? vec3(1.) : hit.rgb;
          vec3 c = (AMB * Li + KD * Ls.z * v) / (AMB + KD * Ls.z);
          c = mix(c, c * c * c, uDark);   
          vec3 Ws = pow(uWall, vec3(1. / 2.2)), T = pow(uWall * c, vec3(1. / 2.2));
          float a = clamp(1. - min(min(T.r / max(Ws.r, 1e-3), T.g / max(Ws.g, 1e-3)), T.b / max(Ws.b, 1e-3)), 0., 1.);
          outc = vec4(max(T - Ws * (1. - a), 0.), a);
        } else {
          vec3 P = vec3(p, h), N = nrm(p), V = vec3(0., 0., 1.);
          float nl = max(dot(N, Ls), 0.);
          float v = nl > 0. ? vis(P + N * .6, Ls) : 0.;
          vec4 hit = trace(P + N * .6, cosDir(N, vec2(rnd(4), rnd(5))), false);
          vec3 Li = hit.a > .5 ? vec3(1.) : hit.rgb;   
          vec3 dif = tokL * (AMB * Li + KD * nl * v);
          dif += tokL * tokL * .3 * (1. - v) * min(Li, vec3(1.));
          float F = .04 + .96 * pow(1. - max(N.z, 0.), 5.);
          vec3 rc = trace(P + N * .6, coneDir(reflect(-V, N), vec2(rnd(6), rnd(7)), .07), true).rgb;   
          float spec = pow(max(dot(N, normalize(Ls + V)), 0.), 110.) * v * 1.4;
          vec3 col = dif * (1. - F) + rc * F + vec3(spec);
          col = pow(clamp(col, 0., 1.), vec3(1. / 2.2));
          col = mix(uTok, col, smoothstep(.012, .22, k));
          outc = vec4(col, 1.);
        }
      }
      gl_FragColor = uN < .5 ? outc : mix(prev, outc, 1. / (uN + 1.));   
    }`;const SHOW=`
    uniform sampler2D uDet; uniform sampler2D uAccS; uniform float uMix; varying vec2 vUv;
    void main(){ gl_FragColor = mix(texture2D(uDet, vUv), texture2D(uAccS, vUv), uMix); }`;async function boot(){if(booting)return;booting=true;const[T,{RGBELoader}]=await Promise.all([import("/vendor/three/three.js"),import("/vendor/three/RGBELoader.js")]);THREE=T;renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,premultipliedAlpha:true});floatLinear=renderer.extensions.has("OES_texture_float_linear");ptOK=renderer.extensions.has("EXT_color_buffer_float");renderer.setClearColor(0,0);Object.assign(renderer.domElement.style,{position:"absolute",pointerEvents:"none",display:"none"});renderer.domElement.setAttribute("aria-hidden","true");const t=await new RGBELoader().setDataType(THREE.FloatType).loadAsync(new URL("engine/macbook/studio.hdr",location.origin+"/").href);const{data,width,height}=t.image;let sum=0;for(let i=0;i<width*height;i++)sum+=data[i*4]*.2126+data[i*4+1]*.7152+data[i*4+2]*.0722;envS=.9/Math.max(.001,sum/(width*height));envTex=floatTex(new Float32Array(data),width,height);envTex.wrapS=THREE.RepeatWrapping;t.dispose();window.Inflate3D.ok=true;const pre=()=>{const m=document.querySelector(".copy .mark");if(m&&m.offsetParent&&innerWidth>820&&!states.has(m))build(m)};(window.requestIdleCallback||setTimeout)(pre,{timeout:1500})}const px1=document.createElement("canvas").getContext("2d",{willReadFrequently:true});const rgbOf=c=>{px1.clearRect(0,0,1,1);px1.fillStyle="#000";px1.fillStyle=c;px1.fillRect(0,0,1,1);const d=px1.getImageData(0,0,1,1).data;return[d[0]/255,d[1]/255,d[2]/255,d[3]/255]};const lin=c=>c.map(v=>Math.pow(v,2.2));const sizeKey=m=>[m.offsetWidth,m.offsetHeight,getComputedStyle(m).fontSize,getComputedStyle(m).color,[...m.querySelectorAll(".mk")].map(s=>s.style.width).join()].join("|");let active=null,rebuildT=0;const NS=()=>renderer.getPixelRatio()>=1.75?48:96;let pt=null,acc=-1,movedAt=0,raf=0,lastKs=null,hold=false;let gq=2;for(let i=0;i<40;i++)gq=Math.pow(1+gq,1/9);const RA=Array.from({length:8},(_,i)=>Math.pow(1/gq,i+1));const stats={draws:0,samples:0};window.Inflate3D={ok:false,get samples(){return acc},stats,sleep(){if(raf){cancelAnimationFrame(raf);raf=0}if(renderer)renderer.domElement.style.display="none";active=null;lastKs=null;acc=-1},warm:()=>go(),has:mark=>states.has(mark),ready:mark=>window.Inflate3D.ok&&innerWidth>820&&!!mark&&!!mark.offsetParent,frame(mark,ks,holdNow){if(!window.Inflate3D.ok)return;hold=!!holdNow;const any=ks.some(k=>k>=.012);let st=states.get(mark);if(!any){lastKs=null;if(st&&active===st){renderer.domElement.style.display="none";active=null}return}if(!st||st.key!==sizeKey(mark)){if(st&&performance.now()-rebuildT<250)return;rebuildT=performance.now();st=build(mark)}const cv=renderer.domElement;if(active!==st||cv.parentNode!==st.host){st.host.appendChild(cv);renderer.setPixelRatio(Math.min(2,devicePixelRatio||1,Math.sqrt(24e5/(st.W*st.H))));renderer.setSize(st.W,st.H,false);Object.assign(cv.style,{width:st.W+"px",height:st.H+"px"});active=st}cv.style.left=st.mark.offsetLeft-st.pad+"px";cv.style.top=st.mark.offsetTop-st.pad+"px";cv.style.display="";const same=lastKs&&lastKs.st===st&&lastKs.v.length===ks.length&&ks.every((k,i)=>Math.abs(k-lastKs.v[i])<1e-4);if(same)return;lastKs={st,v:ks.slice()};putK(st,ks);draw(st,st.mats.det,null);acc=-1;movedAt=performance.now();if(!raf)raf=requestAnimationFrame(tick)},snap(mark,ks,n){lastKs=null;window.Inflate3D.frame(mark,ks);if(n){acc=-1;for(let i=0;i<n;i++)if(!step())break}return renderer.domElement.toDataURL("image/png")}};const go=()=>boot().catch(()=>{});addEventListener("pointermove",go,{once:true,passive:true});const later=()=>setTimeout(()=>(window.requestIdleCallback||setTimeout)(go),3e3);if(document.readyState==="complete")later();else addEventListener("load",later,{once:true})}
