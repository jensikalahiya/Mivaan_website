import { chromium } from '@playwright/test';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

// Only process the supplied AI-generated company footage; the Google Earth
// frames and the reference archive remain untouched. Estimate the existing
// translucent overlay from the sequence so the underlying detail is retained.
const root = process.cwd();
const first = 112, last = 400;
const filename = n => `${String(n).padStart(4, '0')}.webp`;
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.pathname === '/') return route.fulfill({ contentType: 'text/html', body: '<html></html>' });
    const name = url.pathname.slice(1);
    if (!/^\d{4}\.webp$/.test(name)) return route.abort();
    return route.fulfill({ path: path.join(root, 'reference', 'legacy-frames', name), contentType: 'image/webp' });
  });
  await page.goto('http://mivaan.test/');
  await page.exposeFunction('reportLevels', levels => console.log(levels.map((a,i)=>i%5===0? (i+first)+':'+a.toFixed(2):null).filter(Boolean).join(' '))); await page.exposeFunction('saveEditedFrame', async (name, data) => {
    await writeFile(path.join(root, 'public', 'frames', name), Buffer.from(data, 'base64'));
  });
  const count = await page.evaluate(async ({first,last}) => {
    const file = n => `${String(n).padStart(4,'0')}.webp`;
    const load = async n => { const image = new Image(); image.src = '/'+file(n); await image.decode(); return image; };
    const L=1128,T=568,N=64;
    const patch=document.createElement('canvas');patch.width=patch.height=N;
    const q=patch.getContext('2d',{willReadFrequently:true});
    const sum=new Float64Array(N*N);let samples=0;
    for(let n=145;n<=500;n+=4){const im=await load(n);q.drawImage(im,L,T,N,N,0,0,N,N);const d=q.getImageData(0,0,N,N).data;for(let i=0;i<N*N;i++)sum[i]+=(d[i*4]+d[i*4+1]+d[i*4+2])/3;samples++;}
    const estimate=new Float64Array(N*N);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      const bg=(sum[y*N+4]*(1-x/63)+sum[y*N+59]*(x/63)+sum[4*N+x]*(1-y/63)+sum[59*N+x]*(y/63))/2;
      estimate[y*N+x]=Math.max(0,Math.min(.4,(sum[y*N+x]-bg)/(255*samples-bg)));
    }
    // Reflect the measured mask across its two symmetry axes. The fixed
    // source mark is centered at (1160,600) and 48 pixels across.
    const alpha=new Float64Array(N*N);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){
      if(Math.abs(x-32)>25||Math.abs(y-32)>25)continue;
      const a=(estimate[y*N+x]+estimate[y*N+Math.min(63,64-x)]+estimate[Math.min(63,64-y)*N+x]+estimate[Math.min(63,64-y)*N+Math.min(63,64-x)])/4;
      alpha[y*N+x]=a>.20 ? .30 : a>.035 ? Math.min(.30,a) : 0;
    }
    // Reconstruct the anti-aliased boundary separately. Compression changes
    // its pixels, so simply reversing the overlay can leave a thin rim.
    const edge=new Uint8Array(N*N);
    for(let y=3;y<N-3;y++)for(let x=3;x<N-3;x++){
      const i=y*N+x;let low=false,high=false;
      for(let yy=-3;yy<=3;yy++)for(let xx=-3;xx<=3;xx++){
        if(xx*xx+yy*yy>9)continue;
        const a=alpha[(y+yy)*N+x+xx];if(a<.12)low=true;if(a>.17)high=true;
      }
      edge[i]=+(low&&high);
    }
        // Compare inner and outer pixels across the actual overlay boundary.
    // The source has clean frames and dissolves; never assume a constant alpha.
    const pairs=[];
    for(let y=7;y<N-7;y++)for(let x=7;x<N-7;x++){
      const i=y*N+x;if(alpha[i]<.27)continue;
      let best=null;
      for(let dy=-5;dy<=5;dy++)for(let dx=-5;dx<=5;dx++){
        const dist=Math.hypot(dx,dy);if(dist<2||dist>5)continue;
        const j=(y+dy)*N+x+dx,k=(y+2*dy)*N+x+2*dx;
        if(x+2*dx<0||x+2*dx>=N||y+2*dy<0||y+2*dy>=N||alpha[j]>.015||alpha[k]>.015)continue;
        if(!best||dist<best.dist)best={i,j,k,dist};
      }
      if(best)pairs.push(best);
    }
    const measure=d=>{
      const values=[];
      for(const {i,j,k} of pairs){
        const lum=p=>(d[p*4]+d[p*4+1]+d[p*4+2])/3;
        const a=lum(i),b=lum(j),c=lum(k);
        const bg=Math.max(0,Math.min(225,2*b-c));
        if(Math.abs(b-c)>36||bg>215)continue;
        values.push((a-bg)/(255-bg));
      }
      values.sort((a,b)=>a-b);
      return values.length?values[Math.floor(values.length/2)]:0;
    };
    const levels=[];
    for(let n=first;n<=last;n++){
      const im=await load(n);q.drawImage(im,L,T,N,N,0,0,N,N);
      levels.push(measure(q.getImageData(0,0,N,N).data));
    }
    console.log(levels);
    await window.reportLevels(levels);
    const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});let written=0;
    for(let n=first;n<=last;n++){
      // Frames 341–347 are represented by frame 340 in the runtime.
      if (n >= 341 && n <= 347) continue;
      const im=await load(n);ctx.drawImage(im,0,0,1280,720);
      const data=ctx.getImageData(L,T,N,N),d=data.data;
      // The star fades in with the company transition. Outside the mask,
      // every pixel of the supplied image remains unchanged before encoding.
      const nearby=levels.slice(Math.max(0,n-first-2),Math.min(levels.length,n-first+3)).sort((a,b)=>a-b); const level=nearby[Math.floor(nearby.length/2)]; const strength=level<.045?0:Math.max(0,Math.min(1.2,level/.30));
      for(let i=0;i<N*N;i++){const a=alpha[i]*strength;if(a<.001)continue;for(let c=0;c<3;c++)d[i*4+c]=Math.max(0,Math.min(255,(d[i*4+c]-255*a)/(1-a)));}
      const corrected=d.slice();
      if(strength>.05)for(let y=3;y<N-3;y++)for(let x=3;x<N-3;x++){
        const i=y*N+x;if(!edge[i])continue;
        let best=null;
        for(const [vx,vy] of [[1,0],[0,1],[1,1],[1,-1]]){
          let a=1,b=1;while(a<13&&x-vx*a>=0&&x-vx*a<N&&y-vy*a>=0&&y-vy*a<N&&edge[(y-vy*a)*N+x-vx*a])a++;
          while(b<13&&x+vx*b>=0&&x+vx*b<N&&y+vy*b>=0&&y+vy*b<N&&edge[(y+vy*b)*N+x+vx*b])b++;
          if(a>=13||b>=13||x-vx*a<0||x-vx*a>=N||y-vy*a<0||y-vy*a>=N||x+vx*b<0||x+vx*b>=N||y+vy*b<0||y+vy*b>=N)continue;
          const l=((y-vy*a)*N+x-vx*a)*4,r=((y+vy*b)*N+x+vx*b)*4;
          const score=[0,1,2].reduce((s,c)=>s+Math.abs(corrected[l+c]-corrected[r+c]),0)+(a+b)*1.5;
          if(!best||score<best.score)best={score,l,r,a,b};
        }
        if(best){const {l,r,a,b}=best;for(let c=0;c<3;c++){const predicted=(corrected[l+c]*b+corrected[r+c]*a)/(a+b);d[i*4+c]=d[i*4+c]*(1-strength)+predicted*strength;}}
      }
      ctx.putImageData(data,L,T);
      const encoded=canvas.toDataURL('image/webp',.95).split(',')[1];
      await window.saveEditedFrame(file(n),encoded);written++;
    }
    return written;
  }, {first,last});
  console.log(`Processed ${count} company frames; source archive preserved.`);
} finally { await browser.close(); }

