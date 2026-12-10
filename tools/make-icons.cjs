/* Genera los iconos (luna menta sobre azul noche). Uso: npm run icons */
const fs=require('fs'),zlib=require('zlib');
const crc=b=>{let c=~0;for(const x of b){c^=x;for(let i=0;i<8;i++)c=(c>>>1)^(0xedb88320&-(c&1))}return(~c)>>>0};
const chunk=(t,d)=>{const body=Buffer.concat([Buffer.from(t),d]),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(d.length);sum.writeUInt32BE(crc(body));return Buffer.concat([len,body,sum])};
const BG=[8,13,24],FG=[110,231,183];
function png(size){const rows=[];
 for(let y=0;y<size;y++){const row=Buffer.alloc(1+size*3);
  for(let x=0;x<size;x++){let hit=0;
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){const u=(x+(i+.5)/4)/size,v=(y+(j+.5)/4)/size;
    if(Math.hypot(u-.48,v-.52)<.27&&Math.hypot(u-.62,v-.40)>.23)hit++}
   for(let k=0;k<3;k++)row[1+x*3+k]=Math.round(BG[k]+(FG[k]-BG[k])*hit/16)}
  rows.push(row)}
 const ih=Buffer.alloc(13);ih.writeUInt32BE(size,0);ih.writeUInt32BE(size,4);ih[8]=8;ih[9]=2;
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(Buffer.concat(rows))),chunk('IEND',Buffer.alloc(0))])}
for(const[f,s]of[['icon-192',192],['icon-512',512],['apple-touch-icon',180]])fs.writeFileSync(__dirname+'/../icons/'+f+'.png',png(s));
