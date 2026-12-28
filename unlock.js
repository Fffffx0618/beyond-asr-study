'use strict';
document.getElementById('unlock').onsubmit=async function(ev){
 ev.preventDefault();
 const p=document.getElementById('pwd'), b=this.querySelector('button'), msg=document.getElementById('msg');
 b.disabled=true;msg.textContent='正在打开报告…';
 let loaded=false;
 try{
  const res=await fetch('report.bin',{cache:'no-store'});
  if(!res.ok)throw Error('download');
  const data=new Uint8Array(await res.arrayBuffer());
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(p.value.trim()),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:data.slice(0,16),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['decrypt']);
  loaded=true;
  const result=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(16,28)},key,data.subarray(28));
  p.value='';
  const html=new TextDecoder().decode(result);
  document.open();document.write(html);document.close();
 }catch(e){b.disabled=false;msg.textContent=loaded?'密码错误或文件不完整，请重试。':'报告下载失败，请检查网络后重试。';p.select()}
};
