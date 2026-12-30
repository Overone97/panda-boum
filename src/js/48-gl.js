// Moteur de dessin par la puce graphique (WebGL). Il parle la même langue que le canvas 2D, pour la petite partie dont le jeu se sert :
// images, rectangles, tracés simples. Tout ce qu'une image contient part en un seul envoi à la fin (fin()).
// Limites voulues : clip() ne découpe qu'un rectangle droit, fill() ne remplit que des formes étoilées (rond, étoile, rectangle arrondi),
// ruban() remplit une bande ondulée. Un dessin plus riche se peint une fois avec once() (49-pate.js), puis se pose comme une image.
// Sans vraie puce graphique (vieil ordinateur), le navigateur la simule très lentement : on refuse, sauf si « force » le demande
function moteurGL(cv,force){
  const o={alpha:true,antialias:false,depth:false,stencil:false,premultipliedAlpha:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:!force},g=cv.getContext('webgl2',o);if(!g)return null;
  const NU=8,PV=6;let prog,ring,tour=0,ur,MAXV=1<<15,F=new Float32Array(MAXV*PV),U=new Uint32Array(F.buffer),n=0,L=[],tex=new Map(),perdu=false;
  const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x};
  function init(){
    prog=g.createProgram();
    // k = 0 : couleur unie, bord adouci par le calcul (t = écart au milieu, demi-largeur). k = 1 à 8 : une des huit images du lot
    g.attachShader(prog,sh(g.VERTEX_SHADER,'#version 300 es\nin vec2 p;in vec2 t;in vec4 c;in float u;uniform vec2 r;out highp vec2 v;out vec4 k;flat out int n;void main(){v=t;k=c;n=int(u);gl_Position=vec4(p.x*r.x-1.,1.-p.y*r.y,0.,1.);}'));
    g.attachShader(prog,sh(g.FRAGMENT_SHADER,`#version 300 es\nprecision mediump float;in highp vec2 v;in vec4 k;flat in int n;uniform sampler2D s[${NU}];out vec4 f;void main(){if(n==0)f=k*clamp(v.y-abs(v.x),0.,1.);${Array.from({length:NU},(_,i)=>`else if(n==${i+1})f=k*texture(s[${i}],v,-.6);`).join('')}}`));
    ['p','t','c','u'].forEach((a,i)=>g.bindAttribLocation(prog,i,a));g.linkProgram(prog);if(!g.getProgramParameter(prog,g.LINK_STATUS))return false;
    // Trois réserves de points à tour de rôle : on n'écrit jamais dans celle que la puce graphique est en train de lire
    ring=[0,1,2].map(()=>{const vao=g.createVertexArray(),buf=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);
      [[2,g.FLOAT,false,0],[2,g.FLOAT,false,8],[4,g.UNSIGNED_BYTE,true,16],[1,g.FLOAT,false,20]].forEach((a,i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,a[0],a[1],a[2],PV*4,a[3])});return {vao,buf}});
    g.useProgram(prog);ur=g.getUniformLocation(prog,'r');g.uniform1iv(g.getUniformLocation(prog,'s'),[...Array(NU).keys()]);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.BLEND);g.disable(g.DITHER);
    return true;
  }
  if(!init())return null;
  function envoie(c){
    const t=g.createTexture(),mip=c.width*c.height<4e5;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);if(mip)g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,mip?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
    return t;
  }
  const texDe=c=>{if(c.t)return c.t;let t=tex.get(c);if(!t)tex.set(c,t=envoie(c));return t};
  // Couleurs : lues une fois, gardées en quatre nombres
  let COL=new Map();
  const lis=s=>{let c=COL.get(s);if(c)return c;let m;
    if(s[0]==='#'){const h=s.length<6?[...s.slice(1)].map(x=>x+x).join(''):s.slice(1);c=[0,2,4,6].map(i=>i<h.length?parseInt(h.slice(i,i+2),16):255);c[3]/=255}
    else if((m=/rgba?\(([^)]+)\)/.exec(s))){c=m[1].split(',').map(Number);if(c.length<4)c[3]=1}else c=[0,0,0,1];
    if(COL.size>3000)COL=new Map();COL.set(s,c);return c};
  const pack=(r,v,b,a)=>((a*255+.5)<<24|(b*a+.5)<<16|(v*a+.5)<<8|(r*a+.5))>>>0;
  // État courant, comme celui du canvas 2D
  let a=1,b=0,c=0,d=1,e=0,f=0,cut=null,P=[],cur=null;const pile=[];
  const X=(x,y)=>a*x+c*y+e,Y=(x,y)=>b*x+d*y+f;
  // Un lot = un seul envoi : jusqu'à huit images différentes, dans l'ordre du dessin
  let un=0,fond=[0,0,0];
  function lot(t){let l=L[L.length-1];if(!l||l.cut!==cut||t&&l.T.length>=NU&&!l.T.includes(t))L.push(l={T:[],cut,i:n});if(!t){un=0;return}let k=l.T.indexOf(t);if(k<0)k=l.T.push(t)-1;un=k+1}
  function v(x,y,s,t,k){if(n>=MAXV){MAXV*=2;const N=new Float32Array(MAXV*PV);N.set(F);F=N;U=new Uint32Array(F.buffer)}const i=n++*PV;F[i]=x;F[i+1]=y;F[i+2]=s;F[i+3]=t;U[i+4]=k;F[i+5]=un}
  const encre=s=>{const q=lis(s);return pack(q[0],q[1],q[2],q[3]*o2.globalAlpha)};
  const tri=(x0,y0,x1,y1,x2,y2,k)=>{v(x0,y0,0,9,k);v(x1,y1,0,9,k);v(x2,y2,0,9,k)};
  const pt=(x,y)=>{if(!cur)P.push(cur={p:[],z:false});cur.p.push(X(x,y),Y(x,y))};
  function rond(x,y,r,k){const N=Math.max(8,Math.min(28,Math.ceil(r*1.6)));for(let i=0;i<N;i++){const p=i*6.2832/N,q=(i+1)*6.2832/N;tri(x,y,x+Math.cos(p)*r,y+Math.sin(p)*r,x+Math.cos(q)*r,y+Math.sin(q)*r,k)}}
  function trait(p,z,w,k,cap){
    const N=p.length/2;if(N<2)return;w+=.5;const S=[];
    for(let i=0;i<(z?N:N-1);i++){const j=(i+1)%N,dx=p[j*2]-p[i*2],dy=p[j*2+1]-p[i*2+1],l=Math.hypot(dx,dy);if(l>.01)S.push([p[i*2],p[i*2+1],p[j*2],p[j*2+1],-dy/l*w,dx/l*w])}
    const M=S.length;if(!M)return;
    // Deux morceaux presque alignés partagent leur bord ; un angle vif reçoit un petit rond
    const bord=(s,t)=>{if(!s||!t)return null;const q=(s[4]*t[4]+s[5]*t[5])/(w*w);if(q<.3)return null;const m=1/(1+q);return [(s[4]+t[4])*m,(s[5]+t[5])*m]};
    for(let i=0;i<M;i++){const s=S[i],av=i?S[i-1]:z?S[M-1]:null,ap=i<M-1?S[i+1]:z?S[0]:null,q=bord(av,s)||[s[4],s[5]],r=bord(s,ap)||[s[4],s[5]];
      const ax=s[0]+q[0],ay=s[1]+q[1],bx=s[0]-q[0],by=s[1]-q[1],cx=s[2]+r[0],cy=s[3]+r[1],dx=s[2]-r[0],dy=s[3]-r[1];
      v(ax,ay,w,w,k);v(bx,by,-w,w,k);v(cx,cy,w,w,k);v(cx,cy,w,w,k);v(bx,by,-w,w,k);v(dx,dy,-w,w,k);
      if(ap&&!bord(s,ap)&&w>.8)rond(s[2],s[3],w-.5,k)}
    if(!z&&cap==='round'&&w>.8)for(const [x,y,nx,ny] of [[S[0][0],S[0][1],S[0][4],S[0][5]],[S[M-1][2],S[M-1][3],-S[M-1][4],-S[M-1][5]]]){const h=Math.atan2(ny,nx);for(let i=0;i<6;i++){const p=h+i*.5236,q=p+.5236;tri(x,y,x+Math.cos(p)*(w-.5),y+Math.sin(p)*(w-.5),x+Math.cos(q)*(w-.5),y+Math.sin(q)*(w-.5),k)}}
  }
  const CLE=['globalAlpha','fillStyle','strokeStyle','lineWidth','lineCap'];
  const o2={gl:g,canvas:cv,globalAlpha:1,fillStyle:'#000',strokeStyle:'#000',lineWidth:1,lineCap:'butt',lineJoin:'round',textAlign:'center',
    save(){pile.push([a,b,c,d,e,f,cut,...CLE.map(k=>o2[k])])},
    restore(){const s=pile.pop();if(!s)return;[a,b,c,d,e,f,cut]=s;for(let i=0;i<5;i++)o2[CLE[i]]=s[7+i]},
    setTransform(...m){[a,b,c,d,e,f]=m},
    translate(x,y){e+=a*x+c*y;f+=b*x+d*y},
    scale(x,y){a*=x;b*=x;c*=y;d*=y},
    rotate(r){const p=Math.cos(r),q=Math.sin(r),A=a,B=b;a=A*p+c*q;b=B*p+d*q;c=c*p-A*q;d=d*p-B*q},
    drawImage(i,...m){
      if(!i||!i.width||perdu)return;let sx=0,sy=0,sw=i.width,sh=i.height,x,y,w,h;if(m.length>=8)[sx,sy,sw,sh,x,y,w,h]=m;else{[x,y,w,h]=m;if(w===undefined){w=sw;h=sh}}
      const X2=x+w,Y2=y+h,ax=X(x,y),ay=Y(x,y),bx=X(X2,y),by=Y(X2,y),dx=X(x,Y2),dy=Y(x,Y2),ex=X(X2,Y2),ey=Y(X2,Y2);
      // Hors de l'écran : rien à envoyer
      if(Math.max(ax,bx,dx,ex)<0||Math.max(ay,by,dy,ey)<0||Math.min(ax,bx,dx,ex)>cv.width||Math.min(ay,by,dy,ey)>cv.height)return;
      lot(texDe(i));const q=Math.round(Math.max(0,Math.min(1,o2.globalAlpha))*255),k=(q<<24|q<<16|q<<8|q)>>>0,u=sx/i.width,t=sy/i.height,u2=(sx+sw)/i.width,t2=(sy+sh)/i.height;
      v(ax,ay,u,t,k);v(bx,by,u2,t,k);v(dx,dy,u,t2,k);v(dx,dy,u,t2,k);v(bx,by,u2,t,k);v(ex,ey,u2,t2,k);
    },
    fillRect(x,y,w,h){lot(null);const k=encre(o2.fillStyle),X2=x+w,Y2=y+h;tri(X(x,y),Y(x,y),X(X2,y),Y(X2,y),X(x,Y2),Y(x,Y2),k);tri(X(x,Y2),Y(x,Y2),X(X2,y),Y(X2,y),X(X2,Y2),Y(X2,Y2),k)},
    // Une image qui se répète sans raccord en largeur : de x0 à x1, période w
    bande(i,x0,x1,y,h,w){
      if(!i||!i.width||perdu)return;const t=texDe(i);if(t.rep!==w){t.rep=w;g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,t);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT)}
      const k=0xffffffff,Y2=y+h,a=x0/w,b=x1/w,p=[X(x0,y),Y(x0,y)],q=[X(x1,y),Y(x1,y)],r=[X(x0,Y2),Y(x0,Y2)],s=[X(x1,Y2),Y(x1,Y2)];lot(t);
      v(...p,a,0,k);v(...q,b,0,k);v(...r,a,1,k);v(...r,a,1,k);v(...q,b,0,k);v(...s,b,1,k);
    },
    // Couleur du fond : la puce graphique commence l'image par là, sans rien repeindre par-dessus
    aplat(c){fond=lis(c)},
    beginPath(){P=[];cur=null},closePath(){if(cur){cur.z=true;cur=null}},
    moveTo(x,y){cur=null;pt(x,y)},lineTo(x,y){pt(x,y)},
    rect(x,y,w,h){cur=null;pt(x,y);pt(x+w,y);pt(x+w,y+h);pt(x,y+h);o2.closePath()},
    roundRect(x,y,w,h,r){r=Math.min(r,Math.abs(w)/2,Math.abs(h)/2);cur=null;[[x+w-r,y+r,-1.5708],[x+w-r,y+h-r,0],[x+r,y+h-r,1.5708],[x+r,y+r,3.1416]].forEach(([p,q,s])=>{for(let i=0;i<=5;i++){const z=s+i*.31416;pt(p+Math.cos(z)*r,q+Math.sin(z)*r)}});o2.closePath()},
    arc(x,y,r,s,t){o2.ellipse(x,y,r,r,0,s,t)},
    ellipse(x,y,rx,ry,rot,s,t){const D=Math.min(6.28319,t-s),plein=D>6.28,N=Math.max(6,Math.ceil(Math.max(10,Math.min(64,Math.sqrt(Math.max(rx,ry)*Math.hypot(a,b))*4.2))*D/6.28319)),p=Math.cos(rot),q=Math.sin(rot);
      if(plein)cur=null;for(let i=0;i<(plein?N:N+1);i++){const z=s+D*i/N,k=Math.cos(z)*rx,l=Math.sin(z)*ry;pt(x+k*p-l*q,y+k*q+l*p)}if(plein)o2.closePath()},
    fill(){lot(null);const k=encre(o2.fillStyle);for(const {p} of P){const N=p.length/2;if(N<3)continue;let x=0,y=0;for(let i=0;i<N;i++){x+=p[i*2];y+=p[i*2+1]}x/=N;y/=N;
      // Bord poussé d'un demi-point, puis fondu : la distance au bord va de h au milieu à 0 sur le trait
      const Q=[];for(let i=0;i<N;i++){const a=p[i*2]-x,b=p[i*2+1]-y,l=Math.hypot(a,b)||1;Q.push(p[i*2]+a/l*.5,p[i*2+1]+b/l*.5)}
      for(let i=0;i<N;i++){const j=(i+1)%N,a=Q[i*2],b=Q[i*2+1],c=Q[j*2],d=Q[j*2+1],l=Math.hypot(c-a,d-b);if(l<.01)continue;v(x,y,0,Math.abs((c-a)*(b-y)-(a-x)*(d-b))/l,k);v(a,b,0,0,k);v(c,d,0,0,k)}}},
    ruban(A,B){lot(null);const k=encre(o2.fillStyle),m=Math.hypot(c,d)||1,q=.5/m;for(let i=0;i<A.length-1;i++){const [x,y]=A[i],[p,r]=A[i+1],s=B[i][1],t=B[i+1][1],w=(s-y)/2*m+.5,z=(t-r)/2*m+.5;
      const ax=X(x,y-q),ay=Y(x,y-q),bx=X(p,r-q),by=Y(p,r-q),dx=X(x,s+q),dy=Y(x,s+q),ex=X(p,t+q),ey=Y(p,t+q);v(ax,ay,-w,w,k);v(bx,by,-z,z,k);v(dx,dy,w,w,k);v(dx,dy,w,w,k);v(bx,by,-z,z,k);v(ex,ey,z,z,k)}},
    stroke(){lot(null);const w=o2.lineWidth*Math.sqrt(Math.abs(a*d-b*c))/2;let k=encre(o2.strokeStyle);for(const s of P)trait(s.p,s.z,Math.max(.35,w),k,o2.lineCap)},
    clip(){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const {p} of P)for(let i=0;i<p.length;i+=2){x0=Math.min(x0,p[i]);x1=Math.max(x1,p[i]);y0=Math.min(y0,p[i+1]);y1=Math.max(y1,p[i+1])}
      if(cut){x0=Math.max(x0,cut[0]);y0=Math.max(y0,cut[1]);x1=Math.min(x1,cut[2]);y1=Math.min(y1,cut[3])}cut=[Math.round(x0),Math.round(y0),Math.round(Math.max(x0,x1)),Math.round(Math.max(y0,y1))]},
    // Une image chargée va tout de suite dans la puce graphique, puis sa copie est rendue à la mémoire
    garde(c){if(perdu)return c;const r={t:envoie(c),width:c.width,height:c.height};c.width=c.height=0;return r},
    oublie(c){if(!c)return;if(c.t){g.deleteTexture(c.t);c.width=0}else{const t=tex.get(c);if(t){g.deleteTexture(t);tex.delete(c)}}},
    fin(){
      pile.length=0;cut=null;P=[];cur=null;o2.globalAlpha=1;o2.nb=[L.length,n];if(perdu){L=[];n=0;return}
      const W=cv.width,H=cv.height;g.viewport(0,0,W,H);// Ne jamais interroger la puce graphique ici (getUniformLocation, getError...) : Safari attendrait qu'elle ait tout fini, à chaque image
      g.uniform2f(ur,2/W,2/H);g.disable(g.SCISSOR_TEST);g.clearColor(fond[0]/255,fond[1]/255,fond[2]/255,1);g.clear(g.COLOR_BUFFER_BIT);const B=ring[tour=(tour+1)%3];g.bindVertexArray(B.vao);g.bindBuffer(g.ARRAY_BUFFER,B.buf);
      g.bufferData(g.ARRAY_BUFFER,F.subarray(0,n*PV),g.STREAM_DRAW);let q=null;const lie=[];
      for(let i=0;i<L.length;i++){const l=L[i],m=(i+1<L.length?L[i+1].i:n)-l.i;if(!m)continue;
        if(l.cut!==q){q=l.cut;if(q){g.enable(g.SCISSOR_TEST);g.scissor(q[0],H-q[3],q[2]-q[0],q[3]-q[1])}else g.disable(g.SCISSOR_TEST)}
        for(let u=0;u<l.T.length;u++)if(lie[u]!==l.T[u]){lie[u]=l.T[u];g.activeTexture(g.TEXTURE0+u);g.bindTexture(g.TEXTURE_2D,l.T[u])}
        g.drawArrays(g.TRIANGLES,l.i,m)}
      L=[];n=0;
    }};
  // Le téléphone peut reprendre la puce graphique quand le jeu passe en arrière-plan : tout est rechargé au retour
  cv.addEventListener('webglcontextlost',x=>{x.preventDefault();perdu=true});
  cv.addEventListener('webglcontextrestored',()=>{tex=new Map();perdu=!init();if(o2.retour)o2.retour()});
  o2.perdu=()=>perdu;return o2;
}
