// PlantCare AI: real-time browser leaf disease detection powered by ONNX Runtime Web & PlantVillage MobileNetV2.
(function(){
"use strict";
var MODEL_LOCAL="model/model.onnx";
var MODEL_B64="model/model_b64.js";
var MODEL_CDN="https://huggingface.co/onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX/resolve/main/onnx/model.onnx";
var ORT_LOCAL="lib/ort.wasm.min.js";
var ORT_WASM_B64="lib/wasm_b64.js";
var ORT_WASM_LOCAL=new URL("lib/",location.href).href;
var ORT_CDN="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.21.0/dist/ort.wasm.min.js";
var ORT_WASM_CDN="https://cdn.jsdelivr.net/npm/onnxruntime-web@1.21.0/dist/";
var SIZE=224;

// Ordered 0..37 to match config.json id2label of mobilenet_v2_1.0_224-plant-disease-identification-ONNX.
var D=[
["Apple","Apple scab","Fungal disease caused by Venturia inaequalis.","Olive-brown velvety spots on leaves that darken and curl; scabby fruit.","Rake and destroy fallen leaves; prune for airflow; choose resistant varieties.","Apply a labeled fungicide at green tip through petal fall."],
["Apple","Black rot","Fungal disease (Botryosphaeria obtusa) that also causes fruit rot and cankers.","Purple-edged brown leaf spots (frogeye); rotting fruit.","Remove mummified fruit and dead wood; keep trees pruned.","Prune cankers out; use fungicide in wet seasons."],
["Apple","Cedar apple rust","Fungal rust that alternates between apple and juniper.","Bright yellow-orange spots on leaves, later tube-like growths underneath.","Remove nearby junipers if possible; plant resistant types.","Fungicide from pink bud stage if rust is common locally."],
["Apple","Healthy","No disease signs in the leaf.","Even green color, no spots.","Keep up regular watering, feeding and pruning.","Scout weekly."],
["Blueberry","Healthy","No disease signs in the leaf.","Uniform green leaves without scorching or spotting.","Maintain acidic soil (pH 4.5-5.5), mulch, and consistent drip irrigation.","Scout weekly during bloom and fruit set."],
["Cherry","Powdery mildew","Fungal disease (Podosphaeria clandestina) thriving in warm days and humid nights.","White powdery fungal patches on young leaves, curling and distorted shoots.","Prune for open canopy airflow; avoid excess nitrogen fertilizer.","Apply labeled sulfur or biological fungicide at early sign; remove infected shoots."],
["Cherry","Healthy","No disease signs in the leaf.","Clean, glossy green foliage without powdery coating or shot-hole spots.","Ensure good drainage, full sun, and balanced pruning.","Scout weekly."],
["Corn","Gray leaf spot","Fungal disease (Cercospora zeae-maydis).","Narrow rectangular tan to gray lesions between veins.","Rotate with non-hosts; manage residue; choose tolerant hybrids.","Fungicide at early tassel in humid, high-risk fields."],
["Corn","Common rust","Fungal disease (Puccinia sorghi).","Small, powdery orange-brown pustules on both leaf surfaces.","Plant resistant hybrids; avoid late planting.","Fungicide only if infection is early and severe."],
["Corn","Northern leaf blight","Fungal disease (Exserohilum turcicum).","Long gray-green to tan cigar-shaped lesions.","Rotate crops; till residue; use resistant hybrids.","Fungicide at tasseling if lesions reach the ear leaf."],
["Corn","Healthy","No disease signs in the leaf.","Uniform green leaves.","Balanced fertility and drainage.","Scout regularly."],
["Grape","Black rot","Fungal disease (Guignardia bidwellii).","Tan leaf spots with dark borders; shriveled black berries.","Remove mummies; open the canopy; avoid overhead watering.","Protective fungicide from early shoot growth."],
["Grape","Esca (black measles)","Wood-decay fungal complex.","Yellow and brown 'tiger-stripe' leaf patterns; spotted berries.","Prune in dry weather and disinfect tools; protect wounds.","Remove badly affected vines; no reliable cure."],
["Grape","Leaf blight (Isariopsis)","Fungal leaf spot.","Dark brown irregular spots, leaf drop in severe cases.","Improve air flow; clear fallen leaves.","Fungicide if spreading."],
["Grape","Healthy","No disease signs in the leaf.","Smooth green leaves.","Regular canopy management.","Scout weekly."],
["Orange","Citrus greening (HLB)","Bacterial disease (Candidatus Liberibacter) spread by Asian citrus psyllids.","Asymmetric blotchy yellow mottling across leaf veins; lopsided bitter fruit.","Plant certified disease-free nursery trees; monitor and control psyllid vectors.","Remove confirmed infected trees promptly to protect neighboring citrus; consult local extension."],
["Peach","Bacterial spot","Bacterial disease (Xanthomonas arboricola pv. pruni) favored by warm, wind-driven rain.","Small water-soaked angular spots turning purple-brown and dropping out ('shot-hole').","Plant resistant cultivars; avoid sandy wind-exposed sites and overhead irrigation.","Dormant copper sprays and labeled bactericides during early spring wet weather."],
["Peach","Healthy","No disease signs in the leaf.","Smooth, bright green elongated leaves without shot-hole lesions.","Prune annually for open center airflow and thin fruit appropriately.","Scout weekly."],
["Pepper","Bacterial spot","Bacterial disease (Xanthomonas).","Small water-soaked spots that turn dark and scabby; yellowing and leaf drop.","Use clean seed; rotate; avoid working wet plants.","Copper sprays can slow spread; remove badly infected plants."],
["Pepper","Healthy","No disease signs in the leaf.","Firm, glossy green leaves.","Drip-water and mulch.","Scout weekly."],
["Potato","Early blight","Fungal disease (Alternaria solani).","Brown spots with concentric rings, yellow halo.","Rotate crops; space plants; avoid water stress.","Fungicide at first symptoms; remove infected debris."],
["Potato","Late blight","Oomycete (Phytophthora infestans) that spreads fast in cool, wet weather.","Water-soaked dark blotches, white mold underneath, rapid collapse.","Use certified seed; destroy volunteers and culls.","Act fast: protectant fungicide and remove infected plants."],
["Potato","Healthy","No disease signs in the leaf.","Even green foliage.","Hill soil; irrigate evenly.","Scout weekly."],
["Raspberry","Healthy","No disease signs in the leaf.","Deep green compound leaves with intact margins.","Trellis canes for airflow, prune spent floricanes, and water at soil level.","Scout regularly for mites and cane blight."],
["Soybean","Healthy","No disease signs in the leaf.","Uniform green trifoliate leaves without rust or mottling.","Rotate with corn or small grains and plant certified seed.","Scout periodically during pod fill."],
["Squash","Powdery mildew","Fungal disease (Podosphaeria xanthii) common in warm, dry-to-humid foliage canopies.","Talcum-like white powdery spots on upper and lower leaf surfaces leading to yellowing.","Plant resistant varieties; space vines for airflow and sun exposure.","Apply potassium bicarbonate, neem, or labeled sulfur/fungicide early before leaves yellow."],
["Strawberry","Leaf scorch","Fungal disease (Diplocarpon earlianum).","Many small purple spots that merge, leaf edges look scorched.","Renovate beds after harvest; use clean plants; space for airflow.","Remove infected leaves; fungicide if severe."],
["Strawberry","Healthy","No disease signs in the leaf.","Bright green, evenly colored leaves.","Mulch and drip irrigation.","Scout weekly."],
["Tomato","Bacterial spot","Bacterial disease (Xanthomonas).","Small dark greasy spots with yellow halos; fruit specks.","Clean seed; rotate; avoid overhead watering.","Copper-based sprays; remove infected plants."],
["Tomato","Early blight","Fungal disease (Alternaria solani).","Brown target-like spots on older leaves first.","Mulch, stake, rotate crops.","Remove lower infected leaves; fungicide if needed."],
["Tomato","Late blight","Oomycete (Phytophthora infestans).","Large greasy gray-green patches, white growth in humid weather.","Avoid wet foliage; destroy infected plants.","Protectant fungicide; act immediately."],
["Tomato","Leaf mold","Fungal disease (Passalora fulva), common in humid greenhouses.","Pale yellow spots on top, olive-gray mold beneath.","Ventilate; lower humidity.","Remove infected leaves; resistant varieties."],
["Tomato","Septoria leaf spot","Fungal disease (Septoria lycopersici).","Many small round spots with dark borders and gray centers.","Rotate; mulch; avoid splashing.","Remove lower leaves; fungicide if spreading."],
["Tomato","Spider mites","Tiny pests, not a pathogen, that thrive in hot, dry conditions.","Fine stippling, bronzing and webbing on leaves.","Keep plants watered; avoid dust.","Strong water spray; insecticidal soap or miticide."],
["Tomato","Target spot","Fungal disease (Corynespora cassiicola).","Brown spots with concentric rings and yellow halos.","Improve airflow; rotate crops.","Fungicide at first signs."],
["Tomato","Yellow leaf curl virus","Virus spread by whiteflies.","Upward-curled, yellow, stunted leaves.","Control whiteflies; use resistant varieties; use nets.","Remove infected plants; no cure."],
["Tomato","Mosaic virus","Viral disease spread by contact and tools.","Mottled light and dark green leaves, distorted growth.","Wash hands and tools; use clean seed.","Remove infected plants; no cure."],
["Tomato","Healthy","No disease signs in the leaf.","Uniform deep green leaves.","Consistent watering and feeding.","Scout weekly."]];

var $=function(i){return document.getElementById(i)},esc=function(s){var e=document.createElement("div");e.textContent=s;return e.innerHTML};
var session=null,inputName="pixel_values",outputName="logits",img=null,modelStatus="checking",modelMsg="Loading ONNX Runtime…",modelSource="";
var inferring=false,activeInfer=null,pendingAuto=false,camStream=null,camPaused=false,facingMode="environment",liveTimer=null,emaProbs=null;
var workCanvas=document.createElement("canvas");workCanvas.width=SIZE;workCanvas.height=SIZE;
var workCtx=workCanvas.getContext("2d",{willReadFrequently:true});
var tensorBuf=new Float32Array(3*SIZE*SIZE);

function allCrops(){return Array.from(new Set(D.map(function(d){return d[0]})))}

// routing
function route(){
 var h=(location.hash||"#home").slice(1);
 if(!$(h))h="home";
 if(h!=="detect"&&camStream)stopCamera(false);
 document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("on",v.id===h)});
 document.querySelectorAll("nav a").forEach(function(a){a.classList.toggle("on",a.getAttribute("href")==="#"+h)});
 if(h==="dashboard")dash();
 if(h==="library")lib();
}
addEventListener("hashchange",route);
addEventListener("pagehide",function(){if(camStream)stopCamera(false)});

$("crops").innerHTML=allCrops().map(function(c){return'<span class="pill ok" style="margin:.2rem">'+esc(c)+"</span>"}).join("");

function setStatus(){
 var t,btn=$("go");
 if(modelStatus==="ready"){
  t='<span class="pill ok">Model ready</span> MobileNetV2 (38 classes · '+(modelSource==="local"?"local model":"Hugging Face ONNX")+") runs in real time inside your browser.";
  btn.textContent="Analyze leaf";
 }else if(modelStatus==="checking"){
  t='<span class="pill warn">Loading model</span> '+esc(modelMsg);
  btn.textContent="Loading model…";
 }else{
  t='<span class="pill bad">Model unavailable</span> '+esc(modelMsg);
  btn.textContent="Analyze leaf";
 }
 $("mstat").innerHTML=t;
 $("mstat2").innerHTML=t;
 btn.disabled=!(modelStatus==="ready"&&(img||camStream));
}

function loadScript(src){
 return new Promise(function(resolve,reject){
  var s=document.createElement("script");
  s.src=src;
  s.async=true;
  s.onload=function(){resolve()};
  s.onerror=function(){reject(new Error("Could not load "+src))};
  document.head.appendChild(s);
 });
}

function b64ToBytes(b64){
 var bin=atob(b64),len=bin.length,u8=new Uint8Array(len);
 for(var i=0;i<len;i++)u8[i]=bin.charCodeAt(i);
 return u8;
}

function loadRuntime(){
 if(location.protocol==="file:"){
  var p=window.ort?Promise.resolve():loadScript(ORT_LOCAL).catch(function(){return loadScript(ORT_CDN)});
  return p.then(function(){
   ort.env.wasm.numThreads=1;
   ort.env.wasm.proxy=false;
   return loadScript(ORT_WASM_B64).then(function(){
    var mjs=window.__PC_WASM_MJS__,b64=window.__PC_WASM_B64__;
    window.__PC_WASM_MJS__=null;window.__PC_WASM_B64__=null;
    if(!mjs||!b64)throw 0;
    var wasmBlob=new Blob([b64ToBytes(b64)],{type:"application/wasm"});
    var mjsBlob=new Blob([mjs],{type:"application/javascript"});
    ort.env.wasm.wasmPaths={mjs:URL.createObjectURL(mjsBlob),wasm:URL.createObjectURL(wasmBlob)};
    return true;
   }).catch(function(){
    ort.env.wasm.wasmPaths=ORT_WASM_CDN;
    return false;
   });
  });
 }
 var pHttp=window.ort?Promise.resolve():loadScript(ORT_LOCAL).catch(function(){return loadScript(ORT_CDN)});
 return fetch(ORT_WASM_LOCAL+"ort-wasm-simd-threaded.mjs",{method:"HEAD"}).then(function(r){
  var ct=r.headers.get("content-type")||"";
  if(!r.ok||!/javascript|ecmascript/i.test(ct))throw 0;
  return pHttp.then(function(){
   ort.env.wasm.wasmPaths=ORT_WASM_LOCAL;
   ort.env.wasm.numThreads=1;
   ort.env.wasm.proxy=false;
   return true;
  });
 }).catch(function(){
  return (window.ort?Promise.resolve():loadScript(ORT_CDN)).then(function(){
   ort.env.wasm.wasmPaths=ORT_WASM_CDN;
   ort.env.wasm.numThreads=1;
   ort.env.wasm.proxy=false;
   return false;
  });
 });
}

function fetchModelBuffer(url,label){
 return fetch(url).then(function(res){
  if(!res.ok)throw new Error("HTTP "+res.status+" fetching "+label);
  var total=parseInt(res.headers.get("content-length")||"0",10);
  if(!res.body||!res.body.getReader||!total)return res.arrayBuffer();
  var reader=res.body.getReader(),chunks=[],loaded=0;
  function pump(){
   return reader.read().then(function(step){
    if(step.done){
     var out=new Uint8Array(loaded),offset=0;
     for(var i=0;i<chunks.length;i++){out.set(chunks[i],offset);offset+=chunks[i].length}
     return out.buffer;
    }
    chunks.push(step.value);
    loaded+=step.value.byteLength;
    var pct=Math.min(99,Math.round((loaded/total)*100));
    modelMsg="Downloading "+label+" model… "+pct+"%";
    setStatus();
    return pump();
   });
  }
  return pump();
 });
}

function createSessionFromUrl(url,label,srcTag){
 return fetchModelBuffer(url,label).then(function(buf){
  modelMsg="Initializing neural network…";
  setStatus();
  return ort.InferenceSession.create(new Uint8Array(buf),{executionProviders:["wasm"]}).then(function(s){
   modelSource=srcTag;
   return s;
  });
 });
}

function loadModel(){
 modelStatus="checking";
 modelMsg="Loading ONNX Runtime Web…";
 setStatus();
 loadRuntime().then(function(){
  if(location.protocol==="file:"){
   modelMsg="Loading local PlantVillage model…";
   setStatus();
   return loadScript(MODEL_B64).then(function(){
    var b64=window.__PC_MODEL_B64__;
    window.__PC_MODEL_B64__=null;
    if(!b64)throw 0;
    modelMsg="Initializing neural network…";
    setStatus();
    return ort.InferenceSession.create(b64ToBytes(b64),{executionProviders:["wasm"]}).then(function(s){
     modelSource="local";
     return s;
    });
   }).catch(function(){
    modelMsg="Local bundle unavailable; fetching trained ONNX model…";
    setStatus();
    return createSessionFromUrl(MODEL_CDN,"PlantVillage ONNX","cdn");
   });
  }
  return createSessionFromUrl(MODEL_LOCAL,"local","local").catch(function(){
   modelMsg="Local model unavailable; fetching trained ONNX model…";
   setStatus();
   ort.env.wasm.wasmPaths=ORT_WASM_CDN;
   return createSessionFromUrl(MODEL_CDN,"PlantVillage ONNX","cdn");
  });
 }).then(function(s){
  session=s;
  if(s.inputNames&&s.inputNames.length)inputName=s.inputNames[0];
  if(s.outputNames&&s.outputNames.length)outputName=s.outputNames[0];
  var warm=new ort.Tensor("float32",new Float32Array(3*SIZE*SIZE),[1,3,SIZE,SIZE]);
  var feeds={};feeds[inputName]=warm;
  return session.run(feeds);
 }).then(function(){
  modelStatus="ready";
  setStatus();
  if(pendingAuto&&img&&$("autoAnalyze").checked){
   pendingAuto=false;
   analyzeImage(img,true);
  }else if(camStream&&!camPaused&&$("autoAnalyze").checked){
   scheduleLiveLoop();
  }
 }).catch(function(err){
  modelStatus="off";
  modelMsg=(err&&err.message?err.message:"Failed to initialize the ONNX model.")+" Ensure internet access is available on file:// or serve this folder over localhost.";
  setStatus();
  if(img&&pendingAuto){
   pendingAuto=false;
   $("res").innerHTML='<p class="bad">'+esc(modelMsg)+"</p>";
  }
 });
}

function extractTensor(source,cropSquare){
 var sw=source.videoWidth||source.naturalWidth||source.width;
 var sh=source.videoHeight||source.naturalHeight||source.height;
 if(!sw||!sh)return null;
 workCtx.clearRect(0,0,SIZE,SIZE);
 if(cropSquare){
  var side=Math.min(sw,sh)*0.8;
  var sx=(sw-side)/2,sy=(sh-side)/2;
  workCtx.drawImage(source,sx,sy,side,side,0,0,SIZE,SIZE);
 }else{
  workCtx.drawImage(source,0,0,sw,sh,0,0,SIZE,SIZE);
 }
 var rgba=workCtx.getImageData(0,0,SIZE,SIZE).data;
 var hw=SIZE*SIZE;
 for(var i=0;i<hw;i++){
  var p=i*4;
  tensorBuf[i]=(rgba[p]/255-0.5)/0.5;
  tensorBuf[hw+i]=(rgba[p+1]/255-0.5)/0.5;
  tensorBuf[2*hw+i]=(rgba[p+2]/255-0.5)/0.5;
 }
 return new ort.Tensor("float32",tensorBuf,[1,3,SIZE,SIZE]);
}

function softmax(logits){
 var max=-Infinity,i,sum=0,out=new Array(logits.length);
 for(i=0;i<logits.length;i++)if(logits[i]>max)max=logits[i];
 for(i=0;i<logits.length;i++){out[i]=Math.exp(logits[i]-max);sum+=out[i]}
 for(i=0;i<logits.length;i++)out[i]/=sum;
 return out;
}

function topIndices(probs,k){
 return probs.map(function(p,i){return{i:i,p:p}}).sort(function(a,b){return b.p-a.p}).slice(0,k);
}

function runInference(source,opts){
 if(!session)return Promise.resolve(null);
 if(inferring){
  if(opts&&opts.wait&&activeInfer){
   return activeInfer.catch(function(){}).then(function(){return runInference(source,opts)});
  }
  return Promise.resolve(null);
 }
 var tensor=extractTensor(source,Boolean(opts&&opts.cropSquare));
 if(!tensor)return Promise.resolve(null);
 inferring=true;
 var t0=performance.now();
 var feeds={};feeds[inputName]=tensor;
 activeInfer=session.run(feeds).then(function(out){
  var dt=Math.max(1,Math.round(performance.now()-t0));
  var logits=out[outputName].data;
  var probs=softmax(logits);
  if(opts&&opts.smooth){
   if(!emaProbs||emaProbs.length!==probs.length){
    emaProbs=probs.slice();
   }else{
    var alpha=0.6,s=0;
    for(var i=0;i<probs.length;i++){emaProbs[i]=alpha*probs[i]+(1-alpha)*emaProbs[i];s+=emaProbs[i]}
    for(var j=0;j<probs.length;j++)emaProbs[j]/=s;
   }
   probs=emaProbs;
  }
  return{probs:probs,top:topIndices(probs,3),ms:dt};
 }).finally(function(){
  inferring=false;
  activeInfer=null;
 });
 return activeInfer;
}

function topKRows(top){
 return top.map(function(item){
  var d=D[item.i],pct=Math.round(item.p*1000)/10;
  return'<div class="topk-row"><span>'+esc(d[0]+": "+d[1])+"</span><b>"+pct+'%</b><div class="bar"><i style="width:'+pct+'%"></i></div></div>';
 }).join("");
}

function topKHtml(top){
 return'<div class="topk"><div class="topk-title">Top 3 real-time class scores</div>'+topKRows(top)+"</div>";
}

function renderResult(res,imgSrc,opts){
 var best=res.top[0],d=D[best.i],h=d[1]==="Healthy",pct=Math.round(best.p*1000)/10;
 var isLive=Boolean(opts&&opts.live),saved=Boolean(opts&&opts.saved);
 var warnText=pct<15?"Very low confidence ("+pct+"%). Make sure a single leaf fills the frame in even light.":pct<60?"Low confidence. Hold steady or retake the photo in even light with one leaf filling the frame.":"";
 if(isLive){
  var box=$("liveWrap");
  if(!box){
   $("res").setAttribute("aria-live","off");
   $("res").innerHTML='<div id="liveWrap"><h3 id="liveTitle"></h3><div class="meta-row"><span class="pill" id="liveHealth"></span><span class="pill ok" id="liveLatency"></span></div><p>Model confidence: <b id="livePct"></b></p><div class="bar"><i id="liveBar"></i></div><p class="warn" id="liveWarn" hidden></p><div class="topk"><div class="topk-title">Top 3 real-time class scores</div><div id="liveTopRows"></div></div><p id="liveDesc"></p><p><b>Symptoms:</b> <span id="liveSym"></span></p><p><b>Prevention:</b> <span id="livePrev"></span></p><p><b>Management:</b> <span id="liveMgmt"></span></p><small style="color:var(--mut)">Live MobileNetV2 stream — press Capture &amp; save to store a scan.</small></div>';
  }
  $("liveTitle").textContent=d[0]+": "+d[1];
  var hp=$("liveHealth");hp.textContent=h?"Healthy":"Diseased";hp.className="pill "+(h?"ok":"bad");
  $("liveLatency").textContent="Live · "+res.ms+" ms";
  $("livePct").textContent=pct+"%";
  $("liveBar").style.width=pct+"%";
  var lw=$("liveWarn");
  if(warnText){lw.textContent=warnText;lw.hidden=false}else{lw.hidden=true}
  $("liveTopRows").innerHTML=topKRows(res.top);
  $("liveDesc").textContent=d[2];
  $("liveSym").textContent=d[3];
  $("livePrev").textContent=d[4];
  $("liveMgmt").textContent=d[5];
  return;
 }
 $("res").setAttribute("aria-live","polite");
 var warnHtml=warnText?'<p class="warn">'+esc(warnText)+"</p>":"";
 var imgHtml=imgSrc?'<img alt="Analyzed leaf" src="'+imgSrc+'">':"";
 var modeBadge='<span class="pill ok">CNN · '+res.ms+" ms</span>";
 var savedBadge=saved?'<span class="pill ok">Saved to dashboard</span>':"";
 var html=imgHtml+"<h3>"+esc(d[0])+": "+esc(d[1])+'</h3><div class="meta-row"><span class="pill '+(h?"ok":"bad")+'">'+(h?"Healthy":"Diseased")+"</span> "+modeBadge+" "+savedBadge+"</div><p>Model confidence: <b>"+pct+'%</b></p><div class="bar"><i style="width:'+pct+'%"></i></div>'+warnHtml+topKHtml(res.top)+"<p>"+esc(d[2])+"</p><p><b>Symptoms:</b> "+esc(d[3])+"</p><p><b>Prevention:</b> "+esc(d[4])+"</p><p><b>Management:</b> "+esc(d[5])+'</p><small style="color:var(--mut)">Real-time MobileNetV2 CNN output — not a replacement for lab confirmation.</small>';
 $("res").innerHTML=html;
}

function saveHistory(source,cropSquare,best){
 var d=D[best.i],h=d[1]==="Healthy",pct=Math.round(best.p*1000)/10;
 var t=document.createElement("canvas");t.width=t.height=96;
 var ctx=t.getContext("2d");
 var sw=source.videoWidth||source.naturalWidth||source.width;
 var sh=source.videoHeight||source.naturalHeight||source.height;
 if(cropSquare&&sw&&sh){
  var side=Math.min(sw,sh)*0.8;
  ctx.drawImage(source,(sw-side)/2,(sh-side)/2,side,side,0,0,96,96);
 }else{
  ctx.drawImage(source,0,0,96,96);
 }
 var H=hist();
 H.unshift({c:d[0],d:d[1],h:h,p:pct,t:Date.now(),im:t.toDataURL("image/jpeg",.65)});
 try{localStorage.setItem("pc_hist",JSON.stringify(H.slice(0,40)))}catch(e){}
}

function analyzeImage(imageEl,saveToHist){
 if(modelStatus!=="ready"){pendingAuto=true;return}
 $("res").innerHTML='<div class="spin" role="status" aria-label="Analyzing"></div>';
 setTimeout(function(){
  runInference(imageEl,{cropSquare:false,smooth:false,wait:true}).then(function(res){
   if(!res)return;
   renderResult(res,imageEl.src,{live:false,saved:saveToHist});
   if(saveToHist)saveHistory(imageEl,false,res.top[0]);
  }).catch(function(){
   $("res").innerHTML='<p class="bad">The model could not analyze this image. Try another photo.</p>';
  });
 },16);
}

function isImageFile(f){
 if(!f)return false;
 if(f.type&&/^image\//i.test(f.type))return true;
 return Boolean(f.name&&/\.(png|jpe?g|webp|gif|bmp|avif|jfif|svg)$/i.test(f.name));
}

// upload, drop, paste
function pick(f){
 if(!isImageFile(f)){
  if(f)$("res").innerHTML='<p class="warn">Please choose an image file (JPG, PNG, or WebP).</p>';
  return;
 }
 if(camStream)stopCamera(false);
 var r=new FileReader();
 r.onload=function(){
  var i=new Image();
  i.onload=function(){
   img=i;
   $("prev").innerHTML='<img alt="Uploaded leaf preview" src="'+r.result+'">';
   setStatus();
   if($("autoAnalyze").checked){
    if(modelStatus==="ready")analyzeImage(i,true);
    else if(modelStatus==="checking"){
     pendingAuto=true;
     $("res").innerHTML='<div class="spin" role="status" aria-label="Loading model"></div><p style="color:var(--mut);text-align:center">Image loaded — '+esc(modelMsg)+" Analysis will start automatically.</p>";
    }else{
     $("res").innerHTML='<p class="bad">'+esc(modelMsg)+"</p>";
    }
   }else{
    $("res").innerHTML='<p style="color:var(--mut)">Image loaded. Press <b>Analyze leaf</b> to run detection.</p>';
   }
  };
  i.onerror=function(){
   $("res").innerHTML='<p class="bad">Could not decode that image format in this browser. Try JPG or PNG.</p>';
  };
  i.src=r.result;
 };
 r.readAsDataURL(f);
}

$("drop").onclick=function(){$("file").click()};
$("drop").onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();$("file").click()}};
$("file").onchange=$("cam").onchange=function(e){if(e.target.files&&e.target.files[0])pick(e.target.files[0]);e.target.value=""};
["dragover","dragleave","drop"].forEach(function(ev){
 $("drop").addEventListener(ev,function(e){
  e.preventDefault();
  $("drop").classList.toggle("over",ev==="dragover");
  if(ev==="drop"){
   if(e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0])pick(e.dataTransfer.files[0]);
   else $("res").innerHTML='<p class="warn">Drop an image file from your device, or tap to choose one.</p>';
  }
 });
});

document.addEventListener("paste",function(e){
 var items=e.clipboardData&&e.clipboardData.items;
 if(!items)return;
 for(var i=0;i<items.length;i++){
  if(items[i].type&&items[i].type.indexOf("image/")===0){
   var file=items[i].getAsFile();
   if(file){
    if(location.hash!=="#detect")location.hash="#detect";
    pick(file);
    break;
   }
  }
 }
});

// live camera real-time streaming
function setCamHud(text,paused){
 var hud=$("camHud");
 hud.classList.toggle("paused",Boolean(paused));
 hud.innerHTML='<span class="dot"></span><span>'+esc(text)+"</span>";
}

function scheduleLiveLoop(){
 if(liveTimer){clearTimeout(liveTimer);liveTimer=null}
 if(!camStream||camPaused||!$("autoAnalyze").checked||modelStatus!=="ready")return;
 var v=$("camVideo");
 if(v.readyState>=2&&!inferring){
  runInference(v,{cropSquare:true,smooth:true}).then(function(res){
   if(!camStream||camPaused||!res)return;
   var fps=Math.min(30,Math.round(1000/Math.max(res.ms+80,33)));
   var best=D[res.top[0].i],pct=Math.round(res.top[0].p*1000)/10;
   setCamHud("Live · "+res.ms+" ms · ~"+fps+" FPS — "+best[0]+": "+best[1]+" ("+pct+"%)",false);
   renderResult(res,null,{live:true});
  }).catch(function(){}).finally(function(){
   if(camStream&&!camPaused&&$("autoAnalyze").checked){
    liveTimer=setTimeout(function(){requestAnimationFrame(scheduleLiveLoop)},80);
   }
  });
 }else{
  liveTimer=setTimeout(function(){requestAnimationFrame(scheduleLiveLoop)},120);
 }
}

function stopCamera(resetRes){
 if(liveTimer){clearTimeout(liveTimer);liveTimer=null}
 if(camStream){
  camStream.getTracks().forEach(function(t){t.stop()});
  camStream=null;
 }
 var v=$("camVideo");
 if(v)v.srcObject=null;
 camPaused=false;
 emaProbs=null;
 $("camWrap").hidden=true;
 $("drop").hidden=false;
 $("camb").textContent="Use live camera";
 $("camPause").hidden=true;
 $("camPause").textContent="Pause live";
 $("camSnap").hidden=true;
 $("camFlip").hidden=true;
 if(resetRes&&!img){
  $("res").innerHTML='<p style="color:var(--mut)">Camera stopped. Upload a leaf image or restart the live camera.</p>';
 }
 setStatus();
}

function startCamera(){
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){
  $("res").innerHTML='<p class="warn">Live webcam streaming is not supported in this browser context. Using device camera photo picker instead.</p>';
  $("cam").click();
  return;
 }
 if(camStream)stopCamera(false);
 setCamHud("Requesting camera…",false);
 navigator.mediaDevices.getUserMedia({
  video:{facingMode:{ideal:facingMode},width:{ideal:1280},height:{ideal:720}},
  audio:false
 }).then(function(stream){
  camStream=stream;
  camPaused=false;
  emaProbs=null;
  var v=$("camVideo");
  v.srcObject=stream;
  $("drop").hidden=true;
  $("camWrap").hidden=false;
  $("camb").textContent="Stop camera";
  $("camPause").hidden=false;
  $("camPause").textContent="Pause live";
  $("camSnap").hidden=false;
  setStatus();
  if(navigator.mediaDevices.enumerateDevices){
   navigator.mediaDevices.enumerateDevices().then(function(devs){
    var cams=devs.filter(function(d){return d.kind==="videoinput"});
    $("camFlip").hidden=cams.length<2;
   }).catch(function(){});
  }
  return v.play().then(function(){
   if(modelStatus==="ready"){
    if($("autoAnalyze").checked){
     setCamHud("Live real-time analysis active",false);
     scheduleLiveLoop();
    }else{
     setCamHud("Camera ready — press Analyze leaf or Capture",true);
    }
   }else{
    setCamHud("Camera active — waiting for model…",true);
   }
  });
 }).catch(function(err){
  stopCamera(false);
  var msg=err&&err.name==="NotAllowedError"
   ?"Camera permission was denied. Allow camera access in browser settings or upload a leaf photo."
   :err&&err.name==="NotFoundError"
   ?"No camera was detected on this device. Opening photo picker instead."
   :"Could not start live camera ("+(err&&err.message?err.message:"unavailable")+"). You can still upload or paste a leaf photo.";
  $("res").innerHTML='<p class="warn">'+esc(msg)+"</p>";
  if(err&&err.name==="NotFoundError")$("cam").click();
 });
}

$("camb").onclick=function(){
 if(camStream)stopCamera(true);
 else startCamera();
};

$("camPause").onclick=function(){
 if(!camStream)return;
 camPaused=!camPaused;
 $("camPause").textContent=camPaused?"Resume live":"Pause live";
 if(camPaused){
  if(liveTimer){clearTimeout(liveTimer);liveTimer=null}
  $("camVideo").pause();
  setCamHud("Live analysis paused",true);
 }else{
  emaProbs=null;
  $("camVideo").play().catch(function(){});
  setCamHud("Live real-time analysis active",false);
  scheduleLiveLoop();
 }
};

$("camFlip").onclick=function(){
 facingMode=facingMode==="environment"?"user":"environment";
 startCamera();
};

$("camSnap").onclick=function(){
 if(!camStream||modelStatus!=="ready")return;
 var v=$("camVideo");
 if(v.readyState<2)return;
 if(liveTimer){clearTimeout(liveTimer);liveTimer=null}
 camPaused=true;
 $("camPause").textContent="Resume live";
 v.pause();
 setCamHud("Captured snapshot — press Resume live to continue",true);
 var snap=document.createElement("canvas");
 var sw=v.videoWidth||640,sh=v.videoHeight||480,side=Math.min(sw,sh)*0.8;
 snap.width=480;snap.height=480;
 snap.getContext("2d").drawImage(v,(sw-side)/2,(sh-side)/2,side,side,0,0,480,480);
 var dataUrl=snap.toDataURL("image/jpeg",.9);
 runInference(snap,{cropSquare:false,smooth:false,wait:true}).then(function(res){
  if(!res)return;
  renderResult(res,dataUrl,{live:false,saved:true});
  saveHistory(snap,false,res.top[0]);
 });
};

$("autoAnalyze").onchange=function(){
 if(camStream&&!camPaused){
  if($("autoAnalyze").checked){
   setCamHud("Live real-time analysis active",false);
   scheduleLiveLoop();
  }else{
   if(liveTimer){clearTimeout(liveTimer);liveTimer=null}
   setCamHud("Auto-analyze paused — press Analyze leaf or Capture",true);
  }
 }else if(img&&$("autoAnalyze").checked&&modelStatus==="ready"){
  analyzeImage(img,true);
 }
};

$("go").onclick=function(){
 if(modelStatus!=="ready")return;
 if(camStream){
  var v=$("camVideo");
  if(v.readyState<2)return;
  if(liveTimer){clearTimeout(liveTimer);liveTimer=null}
  if(!camPaused){
   camPaused=true;
   $("camPause").textContent="Resume live";
   v.pause();
   setCamHud("Single-frame analysis — press Resume live to continue",true);
  }
  runInference(v,{cropSquare:true,smooth:false,wait:true}).then(function(res){
   if(res)renderResult(res,null,{live:false,saved:false});
  });
  return;
 }
 if(img)analyzeImage(img,true);
};

function hist(){try{return JSON.parse(localStorage.getItem("pc_hist")||"[]")}catch(e){return[]}}

// library
var crops=["All crops"].concat(allCrops());
$("cf").innerHTML=crops.map(function(c){return"<option>"+esc(c)+"</option>"}).join("");
function lib(){
 var q=$("q").value.toLowerCase(),c=$("cf").value;
 $("lib").innerHTML=D.filter(function(d){
  return d[1]!=="Healthy"&&(c==="All crops"||d[0]===c)&&(d[0]+" "+d[1]+" "+d[2]).toLowerCase().indexOf(q)>-1;
 }).map(function(d){
  return'<article class="card"><h3>'+esc(d[1])+'</h3><span class="pill ok">'+esc(d[0])+"</span><p>"+esc(d[2])+"</p><p><b>Symptoms:</b> "+esc(d[3])+"</p><p><b>Prevention:</b> "+esc(d[4])+"</p><p><b>Management:</b> "+esc(d[5])+"</p></article>";
 }).join("")||"<p>No matching diseases. Try a different search.</p>";
}
$("q").oninput=lib;$("cf").onchange=lib;

// dashboard
function dash(){
 var H=hist(),q=$("hq").value.toLowerCase(),f=$("hf").value,hl=H.filter(function(x){return x.h}).length;
 $("stats").innerHTML=[["Total scans",H.length],["Healthy",hl],["Diseased",H.length-hl]].map(function(s){
  return'<div class="card"><h3>'+s[0]+'</h3><div style="font:800 2.4rem Fraunces,serif">'+s[1]+"</div></div>";
 }).join("");
 var L=H.filter(function(x){return(x.c+" "+x.d).toLowerCase().indexOf(q)>-1&&(!f||(f==="Healthy")===x.h)});
 $("hist").innerHTML=L.map(function(x){
  return'<div class="card"><img alt="Scanned leaf" src="'+x.im+'" width="96" height="96" style="border-radius:10px"><h3>'+esc(x.c)+": "+esc(x.d)+'</h3><span class="pill '+(x.h?"ok":"bad")+'">'+(x.h?"Healthy":"Diseased")+"</span> "+(typeof x.p==="number"?x.p+"%":x.p)+"<br><small>"+new Date(x.t).toLocaleString()+"</small></div>";
 }).join("")||'<p>No scans yet. <a href="#detect">Analyze your first leaf</a>.</p>';
}
$("hq").oninput=dash;$("hf").onchange=dash;$("clr").onclick=function(){try{localStorage.removeItem("pc_hist")}catch(e){}dash()};

// AgriBot: keyword lookup over the library, no generated claims
function ask(){
 var v=$("ci").value.trim();if(!v)return;$("ci").value="";
 var c=$("chat");c.innerHTML+='<div class="m u">'+esc(v)+"</div>";
 var w=v.toLowerCase(),hit=D.filter(function(d){
  if(d[1]==="Healthy")return false;
  var full=d[1].toLowerCase(),base=full.replace(/\s*\([^)]*\)/g,"").trim();
  return w.indexOf(full)>-1||w.indexOf(base)>-1||(w.indexOf(d[0].toLowerCase())>-1&&/disease|problem|spot|symptom|blight|rust|rot|mildew|virus|mite|scab|greening|scorch|esca|care|hlb/.test(w));
 }).slice(0,3),a;
 if(hit.length)a=hit.map(function(d){return"<b>"+esc(d[0]+": "+d[1])+"</b>. "+esc(d[2])+" Symptoms: "+esc(d[3])+" Prevention: "+esc(d[4])+" Management: "+esc(d[5])}).join("<br><br>")+"<br><br><small>General guidance only. Symptoms overlap between diseases, so confirm with a local expert before treating.</small>";
 else if(/water|irrigat/.test(w))a="Water at the soil line in the morning and avoid wetting leaves, since wet foliage favors most fungal and bacterial diseases.";
 else if(/prevent|avoid/.test(w))a="Core prevention: use clean seed, rotate crops, space plants for airflow, remove infected debris, and sanitize tools.";
 else a="I can only answer from the disease library: try a disease name (late blight, apple scab, powdery mildew) or a crop with the word symptoms.";
 c.innerHTML+='<div class="m">'+a+"</div>";c.scrollTop=c.scrollHeight;
}
$("cs").onclick=ask;$("ci").onkeydown=function(e){if(e.key==="Enter")ask()};

route();lib();setStatus();loadModel();
})();
