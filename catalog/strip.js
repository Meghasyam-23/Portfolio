'use strict';
// Keep the hit targets and captions in HTML. The homepage pulls back from
// the hero in perspective. The loop keeps constant horizontal travel.
function projectStrip(canvas,loop=false){
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:false});
  if(!gl)return null;
  const program=gl.createProgram();
  for(const [type,src] of [
    [gl.VERTEX_SHADER,`
    attribute vec2 uv;
    uniform vec4 box;
    uniform vec2 crop,focus;
    uniform float bend;
    uniform bool loopMode;
    varying vec2 st;
    varying float shade;
    void main(){
      vec2 xy=2.*(box.xy+(uv-.5)*box.zw)-1.;
      st=uv*crop+(1.-crop)*focus;
      if(loopMode){
        gl_Position=vec4(xy.x,-xy.y*(1.+bend*xy.x*xy.x),0.,1.);
        shade=1.;
        return;
      }
      float depth=.34*bend*(1.-cos(1.22*xy.x));
      float w=1.-depth;
      float y=xy.y-(box.y*2.-1.)*depth;
      gl_Position=vec4(xy.x*(1.-depth*.68),-y,0.,w);
      shade=1.-smoothstep(.36,1.28,abs(xy.x))*.42*bend;
    }`],
    [gl.FRAGMENT_SHADER,`
    varying vec2 st;
    varying float shade;
    uniform sampler2D picture;
    uniform float brightness;
    void main(){gl_FragColor=vec4(texture2D(picture,st).rgb*shade*brightness,1.);}
    `]
  ]){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,'precision highp float;\n'+src);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc=k=>gl.getUniformLocation(program,k);
  gl.uniform1i(loc('loopMode'),loop?1:0);
  const box=loc('box'),crop=loc('crop'),focus=loc('focus'),bend=loc('bend'),brightness=loc('brightness');
  const strip=[];
  for(let i=0;i<=96;i++)strip.push(i/96,0,i/96,1);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(strip),gl.STATIC_DRAW);
  const attr=gl.getAttribLocation(program,'uv');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
  const textures=new Map();
  // The original stays full resolution in the hero. Bound GPU memory during the pullback.
  const maxSide=Math.min(3072,gl.getParameter(gl.MAX_TEXTURE_SIZE));
  function bind(media){
    const video=media instanceof HTMLVideoElement;
    const w=video?media.videoWidth:media.naturalWidth,h=video?media.videoHeight:media.naturalHeight;
    if(!w||!h||(video?media.readyState<2:!media.complete))return 0;
    if(!textures.has(media)){
      const id=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,id);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      textures.set(media,{id,stamp:-1});
    }
    const tex=textures.get(media);
    gl.bindTexture(gl.TEXTURE_2D,tex.id);
    const stamp=video?media.currentTime:0;
    if(tex.stamp!==stamp){
      let source=media;
      const svg=!video&&/\.svg$/i.test(media.src);
      if(!video&&(svg||Math.max(w,h)>maxSide)){
        const scale=Math.min(svg?1600/w:1,maxSide/Math.max(w,h));
        source=document.createElement('canvas');
        source.width=Math.max(1,Math.round(w*scale));
        source.height=Math.max(1,Math.round(h*scale));
        const ctx=source.getContext('2d');
        ctx.imageSmoothingQuality='high';
        ctx.drawImage(media,0,0,source.width,source.height);
      }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
      tex.stamp=stamp;
    }
    return w/h;
  }
  return (frames,curve,w,h)=>{
    if(loop){
      // Keep only the visible covers on the GPU, even for a large archive.
      for(const [image,tex] of textures){
        if(frames.some(f=>f.media===image))continue;
        gl.deleteTexture(tex.id);
        textures.delete(image);
      }
    }
    const ratio=Math.min(2,devicePixelRatio,2600/Math.max(w,h));
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(bend,curve);
    for(const f of frames){
      const aspect=bind(f.media);
      if(!aspect)return false;
      const target=(w*f.width)/(h*f.height);
      gl.uniform4f(box,f.x,f.y,f.width,f.height);
      // Preserve the height of the vector posters. CLAMP_TO_EDGE extends
      // their solid margins into the sides of wide frames.
      const poster=loop&&f.media.classList.contains('poster');
      const cropHeight=poster?1:Math.min(1,aspect/target);
      gl.uniform2f(crop,cropHeight*target/aspect,cropHeight);
      gl.uniform2f(focus,f.focus[0],f.focus[1]);
      gl.uniform1f(brightness,f.dim);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,strip.length/2);
    }
    return true;
  };
}

