/* ===== ĐỌC / GHI EXCEL (.xlsx) – tự viết, không dùng thư viện, không cần mạng ===== */
const Zip = (()=>{
  const T=new Uint32Array(256).map((_,n)=>{ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; return c>>>0; });
  const crc=b=>{ let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=T[(c^b[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
  async function read(buf){
    const dv=new DataView(buf), u8=new Uint8Array(buf); let e=-1;
    for(let i=buf.byteLength-22;i>=Math.max(0,buf.byteLength-65557);i--) if(dv.getUint32(i,true)===0x06054b50){ e=i; break; }
    if(e<0) throw Error('Đây không phải tệp Excel .xlsx.');
    const n=dv.getUint16(e+10,true); let p=dv.getUint32(e+16,true); const out={};
    for(let i=0;i<n;i++){
      const method=dv.getUint16(p+10,true), cs=dv.getUint32(p+20,true), nl=dv.getUint16(p+28,true), xl=dv.getUint16(p+30,true), cl=dv.getUint16(p+32,true), off=dv.getUint32(p+42,true);
      const name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
      out[name]={method,start:off+30+dv.getUint16(off+26,true)+dv.getUint16(off+28,true),cs};
      p+=46+nl+xl+cl;
    }
    return async name=>{
      const f=out[name]; if(!f) return null;
      const raw=u8.subarray(f.start,f.start+f.cs);
      if(f.method===0) return new TextDecoder().decode(raw);
      return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    };
  }
  function write(files){
    const enc=new TextEncoder(), parts=[], cen=[]; let off=0;
    for(const [name,txt] of Object.entries(files)){
      const nb=enc.encode(name), d=enc.encode(txt), c=crc(d);
      const h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);
      h.setUint32(14,c,true);h.setUint32(18,d.length,true);h.setUint32(22,d.length,true);h.setUint16(26,nb.length,true);
      parts.push(h.buffer,nb,d);
      const z=new DataView(new ArrayBuffer(46));
      z.setUint32(0,0x02014b50,true);z.setUint16(4,20,true);z.setUint16(6,20,true);z.setUint16(8,0x800,true);z.setUint16(14,0x21,true);
      z.setUint32(16,c,true);z.setUint32(20,d.length,true);z.setUint32(24,d.length,true);z.setUint16(28,nb.length,true);z.setUint32(42,off,true);
      cen.push(z.buffer,nb); off+=30+nb.length+d.length;
    }
    const cs=cen.reduce((a,b)=>a+b.byteLength,0), e=new DataView(new ArrayBuffer(22)), n=Object.keys(files).length;
    e.setUint32(0,0x06054b50,true);e.setUint16(8,n,true);e.setUint16(10,n,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
    return new Blob([...parts,...cen,e.buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  return {read,write};
})();
const colNum = s => [...s].reduce((a,c)=>a*26+c.charCodeAt(0)-64,0);
const colName = n => { let s=''; while(n){ s=String.fromCharCode(65+(n-1)%26)+s; n=Math.floor((n-1)/26); } return s; };
