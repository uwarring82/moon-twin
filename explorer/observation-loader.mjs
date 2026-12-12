// Execute and retain one exact adapter response. Fetching the source again later
// could identify a new deployment rather than the code that normalized the data.
export async function loadObservationAdapter() {
  const url=new URL('./observations.mjs',import.meta.url),controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),15000);
  let bytes;
  try {
    const response=await fetch(url,{signal:controller.signal,cache:'no-store'});
    if(!response.ok) throw new Error('Observation adapter HTTP '+response.status);
    const reader=response.body.getReader(),parts=[];let size=0;
    try {
      while(true) {
        const {done,value}=await reader.read();if(done) break;
        size+=value.length;
        if(size>250000) {await reader.cancel();throw new Error('Observation adapter exceeds size limit');}
        parts.push(value);
      }
    } finally {reader.releaseLock();}
    bytes=new Uint8Array(size);let offset=0;
    for(const part of parts) {bytes.set(part,offset);offset+=part.length;}
  } finally {clearTimeout(timer);}
  const blob=URL.createObjectURL(new Blob([bytes],{type:'text/javascript'}));
  try {return {adapter:await import(blob),source:{bytes,url:url.href}};}
  finally {URL.revokeObjectURL(blob);}
}
