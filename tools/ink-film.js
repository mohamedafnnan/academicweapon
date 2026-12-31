async ()=>{
 const W=1280,H=720,D=1360;
 const assets=new URL('assets/',location.href);
 const load=async f=>{const img=new Image();img.src=new URL(f,assets);await img.decode();return img};
 const ctx=(w,h,opts={})=>{const el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d',opts)};
 const c=ctx(W,H,{alpha:false,willReadFrequently:true});
 const ink='#133d32',oxide='#a43a1c',bronze='#ae762c',green='#58703d';
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*(3-2*x)),ss=(a,b,x)=>ease((x-a)/(b-a));
 let seed=11779;
 const rand=()=>((seed=seed*16807%2147483647)-1)/2147483646;
 const PI=Math.PI;
 await Promise.all([['Hurricane','script'],['Newsreader','display'],['Anek','anek']].map(async ([name,file])=>{
    const f=new FontFace(name,'url('+new URL(file+'.woff2',assets)+')');
    document.fonts.add(await f.load())
 }));
 const paper=await load('paper.png');
 const back=ctx(W,H,{alpha:false});
 back.fillStyle='#FCF6E9';back.fillRect(0,0,W,H);
 const shade=back.createRadialGradient(W*.50,H*.5,125,W*.50,H*.5,770);
 shade.addColorStop(0,'rgba(255,255,244,.45)');shade.addColorStop(.67,'rgba(248,230,182,.04)');shade.addColorStop(1,'rgba(171,105,27,.12)');
 back.fillStyle=shade;back.fillRect(0,0,W,H);
 back.globalAlpha=1;back.fillStyle=back.createPattern(paper,'repeat');back.fillRect(0,0,W,H);
 const {paint}=await import(new URL('ink-engine.js',assets));
 // Assemble the film as a continuous 8,160-pixel manuscript. The sound cue
 // times here are the original score's before its 5:4 stretch for the film.
 const shots=[
    [[1,259,312,458,0,1.93],[7,841,366,801,.38,2.46]],
    [[2,1001,397,463,.01,2.51],[9,427,355,808,.44,3.36]],
    [[3,275,384,442,0,2.59],[8,846,353,809,.55,3.47]],
    [[4,1014,325,454,.01,2.85],[10,428,362,785,.39,3.44]],
    [[5,355,324,528,0,2.18],[6,937,390,529,1.16,3.42]],
    [[0,826,356,916,.02,4.10]],
 ];
 const titles=[
    [['Technical reading',264,557,60,-.076,.35,1.64]],
    [['Student mentoring',1003,182,58,-.056,.31,1.93]],
    [['Vegetable gardening',275,168,57,-.066,.22,1.85]],
    [['Succulent farming',1008,573,62,-.081,.28,1.95]],
    [['Music',224,111,71,-.111,.28,1.18],['Classical dance',930,626,68,-.072,1.55,2.88]],
    []
 ];
 const starts=[0,3,7,11,15,19,24],art=[];
 for (const [i,x,y,w] of shots.flat()){
    const image=await paint(i,(i===0?1260:i>6?834:555));
    const b=ctx(image.canvas.width,image.canvas.height);
    const v=i===0?1.068:1.047;
    b.filter='brightness('+v+')';
    art[i]={image,b,prev:-1};
 }
 function picture([i,x,y,w,t0,t1],t){
    const {image,b,prev}=art[i];
    const p=clamp((t-t0)/(t1-t0)),h=w*b.canvas.height/b.canvas.width;
    if(p!==prev){
        image.frame(p);b.clearRect(0,0,b.canvas.width,b.canvas.height);b.drawImage(image.canvas,0,0);art[i].prev=p
    }
    c.save();c.globalAlpha=.61+.39*ss(-.20,.25,t);c.globalCompositeOperation='multiply';
    c.drawImage(b.canvas,x-w/2,y-h/2,w,h);
    c.restore()
 }
 // A dry, tapered, split-nib line. Its jitter is frozen in paper coordinates.
 function path(d,stroke,width=1.8,alpha=.90,sample=2){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','path');svg.setAttribute('d',d);
    const l=svg.getTotalLength(),n=Math.ceil(l/sample);
    const points=[];let prev=svg.getPointAtLength(0);
    for(let i=0;i<=n;i++){
        const t=i/n,p=svg.getPointAtLength(t*l),a=Math.atan2(p.y-prev.y,p.x-prev.x);
        const w=width*(.31+.69*Math.sin(PI*Math.pow(t,.83)))*(.64+.49*rand())*(1+.25*Math.cos(t*PI*7.3));
        const dx=w*Math.sin(a), dy=w*Math.cos(a),tx=p.x+rand()*.48,ty=p.y+rand()*.43;
        points.push([tx-dx,ty+dy,tx+dx,ty-dy,tx,ty]);prev=p
    }
    return (v=1)=>{
        const m=Math.floor(n*clamp(v));if(!m)return;
        c.save();c.fillStyle=stroke;c.globalAlpha*=alpha;c.beginPath();
        for(let i=0;i<=m;i++)c.lineTo(points[i][0],points[i][1]);
        for(let i=m;i>=0;i--)c.lineTo(points[i][2],points[i][3]);
        c.closePath();c.fill();c.restore();return points[m]
    }
 }
 const wire=[
    // the connecting line walks from a coil to the scope, through a notebook,
    // along a vine and a verandah, and finally becomes a musical staff.
    ['M-80 425C-14 437 27 422 90 410', 'M367 457C494 487 465 550 551 546', 'M1048 181C1165 95 1265 170 1250 274S1181 447 1250 439C1288 435 1323 399 1360 393'],
    ['M0 393C38 384 87 409 110 440', 'M689 199C722 138 819 137 876 319','M1176 484C1253 530 1304 509 1324 457S1325 364 1360 330'],
    ['M0 330C45 290 67 307 119 327', 'M414 448Q482 442 498 395Q525 365 549 372','M1126 506C1201 538 1301 450 1270 371C1241 291 1202 346 1241 366Q1290 394 1360 330'],
    ['M0 330C27 308 68 324 109 384','M692 185Q739 117 902 264','M1121 364C1256 455 1262 426 1257 372C1252 316 1217 276 1260 260S1308 300 1360 280'],
    ['M0 280C41 260 61 257 157 329','M476 285C726 319 619 611 774 499','M1126 440C1184 416 1202 257 1256 225C1333 172 1359 254 1318 279Q1293 293 1267 262'],
    []
 ].map((ds,i)=>ds.map((d,j)=>path(d,[oxide,ink,green,green,bronze][i],j===2?1.47:1.33,.63)));
 // Hand-carved botanical flourishes and a pressure-sensitive staff.
 function blade(x,y,a,s,col){
   c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle=col;
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(7,-10,22,-10,36,-3);c.bezierCurveTo(28,2,16,8,0,0);c.fill();
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(15,-4,32,-3);c.lineWidth=.72;c.strokeStyle='#f8e6be';c.stroke();c.restore()
 }
 const sprigs=[
    [0,1143,142,-.75],[0,1182,149,-.29],[0,1215,171,-.02],
    [1,747,161,-1.03],[1,772,161,-.64],[1,793,175,-.14],
    [2,1181,510,-.95],[2,1208,495,.4],[2,1256,447,.18],[2,1274,396,-.71],[2,1311,362,-1.22],
    [3,765,164,-1.45],[3,788,173,-.67],[3,810,191,-.35],[3,1243,425,-1.98],
 ];
 const dots=Array.from({length:240},(_,k)=>{
    const i=Math.floor(k/48),u=rand(),v=rand();
    const [x,y]=[[469,506],[782,191],[1248,415],[759,158],[645,357]][i];
    return [i,x+(u-.5)*180,y+(v-.5)*125,.24+2.7*Math.pow(rand(),4),rand()*5,rand()<.34?oxide:rand()<.64?green:bronze]
 });
 const flourishes=[
    'M56 412C156 404 265 426 343 395',
    'M77 413C211 400 269 413 321 405'
 ].map((d,i)=>path(d,i?bronze:oxide,i?.7:1.68,.74));
 const tune=Array.from({length:4},(_,i)=>path('M476 '+(279+i*7)+'C727 '+(309+i*7)+' 605 '+(594+i*9)+' 779 '+(492+i*5),bronze,.62,.67));
 const crest=await load('monogram.svg');
 function label([title,x,y,size,angle,t0,t1],t){
    const p=ss(t0,t1,t);if(!p)return;
    c.save();c.translate(x,y);c.rotate(angle);c.fillStyle=oxide;c.font=size+'px Hurricane';c.textAlign='center';
    const w=c.measureText(title).width+25;
    c.beginPath();c.moveTo(-w/2,-size);c.lineTo(-w/2+w*p+size*.4,-size);c.lineTo(-w/2+w*p-size*.08,size*.45);c.lineTo(-w/2,size*.45);c.clip();
    c.fillText(title,0,0);c.restore()
 }
 function finish(t){
    c.save();c.translate(250,0);
    c.save();
    c.globalAlpha=ss(.39,.84,t);c.beginPath();
    const pen=ss(.42,1.21,t);
    c.moveTo(-54,202); c.lineTo(-54+pen*118,202); c.lineTo(-67+pen*118,275); c.lineTo(-54,275);
    c.closePath();c.clip();c.drawImage(crest,-48,204,96,58.5);c.restore();
    c.textAlign='center';c.fillStyle=ink;c.font='500 51px Newsreader';c.globalAlpha=ss(.72,1.55,t);
    c.fillText('Dr. Sreevidya P',0,353);
    c.globalAlpha=ss(1.18,2.10,t);c.font='23px Anek';
    c.fillText('Associate Professor',0,447);
    c.fillText('FISAT, Kerala',0,476);
    c.restore();c.save();c.translate(52,-10);flourishes[0](ss(1.32,2.12,t));flourishes[1](ss(1.64,2.53,t));c.restore()
 }
 function scene(i,t){
    c.save();
    c.translate(D*i,0);
    if(i<5){
        for(const [n,x,y,a] of sprigs)if(n===i){
            const p=ss(n===2?2.27:1.63,n===2?2.85:2.26,t);
            if(p>0)blade(x,y,a,p*.79,green)
        }
        wire[i].forEach((draw,k)=>draw(k===0?ss(-.32,.37,t):k===1?ss(.42,1.93,t):ss(i===0?1.43:i===2?1.83:2.55,i===0?3:3.98,t)));
        if(i===4)tune.forEach((draw,k)=>draw(ss(.47+k*.06,1.87+k*.11,t)));
        for(const [n,x,y,r,phase,col] of dots)if(n===i){
           c.fillStyle=col;c.globalAlpha=.6*ss(1+phase*.11,1.7+phase*.18,t);
           c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
        }
        c.globalAlpha=1;
    }
    shots[i].forEach(a=>picture(a,t));
    titles[i].forEach(a=>label(a,t));
    if(i===5)finish(t);
    c.restore()
 }
 function camera(t){
    let x=-28;
    for(let i=0;i<6;i++){
        const end=starts[i+1],span=i===0?.45:.51;
        x+=56*ss(starts[i]-.12,end+.12,t);
        if(i<5){
            const f=clamp((t-end+.05+span)/(span*2)),s=f**3*(10+f*(-15+f*6));
            x+=(D-56)*s
        }
    }
    return x
 }
 window.frame=t=>{
    const center=camera(t);
    const zoom=1-.038*Math.pow(Math.sin(PI*center/D),2);
    c.drawImage(back.canvas,0,0);c.save();c.translate(W/2,H/2);c.scale(zoom,zoom);c.translate(-W/2-center,-H/2);
    for(let i=0;i<6;i++)if(Math.abs(i*D-center)<D+39)scene(i,t-starts[i]);
    c.restore();
    return c.canvas.toDataURL('image/jpeg',.972).split(',')[1]
 }
}
