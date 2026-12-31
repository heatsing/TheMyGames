// Only Draw boards persist. Preserve the surface seed and the full precision
// of the pen marks without storing any generated textures or canvases.
export function packDraft({seed,field,marked}) {
  if (!field.etch || !marked) return null
  const data=new Uint8Array(field.level.buffer,field.level.byteOffset,field.level.byteLength)
  let bytes=''
  for (let i=0;i<data.length;i+=4096) bytes+=String.fromCharCode(...data.subarray(i,i+4096))
  return {seed,ink:btoa(bytes)}
}

export function readDraft(data,length) {
  if (!data || !Number.isInteger(data.seed) || data.seed<0 || data.seed>0xffffffff ||
      typeof data.ink!=='string' || data.ink.length!==4*Math.ceil(4*length/3)) return null
  try {
    const bytes=atob(data.ink)
    if (bytes.length!==length*4) return null
    const level=new Float32Array(Uint8Array.from(bytes,c=>c.charCodeAt(0)).buffer)
    for (const value of level) if (!(value>=0 && value<1)) return null
    return {seed:data.seed,level}
  } catch { return null }
}
