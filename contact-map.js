/* The contact page's map: the picture's own dark look, drawn live so it can be dragged and zoomed.
   Tiles: OpenFreeMap, free for business sites and with no key. If the map cannot load, the picture stays. */
const box=document.querySelector('.pg-map');
const HOME=[34.802742,32.0121879]; /* the business's own Google listing */
const vendor=name=>new URL('./vendor/'+name,import.meta.url).href;
const load=(tag,props)=>new Promise((done,fail)=>document.head.append(Object.assign(document.createElement(tag),props,{onload:done,onerror:fail})));

const name=['coalesce',['get','name:he'],['get','name']];
const grow=(...stops)=>['interpolate',['exponential',1.6],['zoom'],...stops];
const is=(...kinds)=>['match',['get','class'],kinds,true,false];
const near={type:'Polygon',coordinates:[[[34.79,32],[34.815,32],[34.815,32.025],[34.79,32.025],[34.79,32]]]};
const ours=['all',['==',name,'הבנאי'],['within',near]];
const line=(id,filter,color,width,extra={})=>({id,type:'line',source:'map','source-layer':'transportation',filter,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':color,'line-width':width},...extra});
const area=(id,layer,color,filter)=>({id,type:'fill',source:'map','source-layer':layer,...(filter?{filter}:{}),paint:{'fill-color':color}});
const label=(id,layer,extra,layout,paint)=>({id,type:'symbol',source:'map','source-layer':layer,...extra,layout:{'text-field':name,'text-font':['Noto Sans Regular'],...layout},paint:{'text-color':'#93a5b1','text-halo-color':'#14212c','text-halo-width':1.6,...paint}});
const style={
 version:8,
 glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
 sources:{map:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
 layers:[
  {id:'ground',type:'background',paint:{'background-color':'#14212c'}},
  area('green','landcover','#14292d',is('grass','wood','farmland')),
  area('pitch','landuse','#162d31',is('pitch','cemetery')),
  area('water','water','#0b1721'),
  {...area('buildings','building','#1b2a36'),minzoom:13},
  line('rail',is('rail','transit'),'#2b3c49',grow(11,.6,18,3)),
  line('path',is('path','track'),'#22323e',grow(14,.4,18,3),{minzoom:14}),
  line('service',is('service'),'#23333f',grow(13,.4,15.4,2.2,18,10),{minzoom:13}),
  line('minor',is('minor'),'#2d3f4c',grow(11,.4,15.4,5.6,18,24),{minzoom:11}),
  line('main',is('tertiary','secondary','primary'),'#364c5e',grow(8,.5,15.4,8.6,18,32)),
  line('fast',is('trunk','motorway'),'#4a6a82',grow(5,.6,12,2.4,15.4,13,18,42)),
  {id:'ours',type:'line',source:'map','source-layer':'transportation_name',minzoom:13,filter:ours,layout:{'line-cap':'round','line-join':'round'},paint:{'line-color':'#30a6d8','line-width':grow(13,2,15.4,6.5,18,24)}},
  label('numbers','housenumber',{minzoom:17},{'text-field':['get','housenumber'],'text-size':11},{'text-color':'#6f8492'}),
  label('streets','transportation_name',{minzoom:13,filter:['all',is('minor','service','tertiary','secondary','primary','trunk','motorway'),['!',ours]]},{'symbol-placement':'line','symbol-spacing':320,'text-size':['interpolate',['linear'],['zoom'],13,10,15.4,13,18,16]}),
  label('ours-name','transportation_name',{minzoom:13,filter:ours},{'symbol-placement':'line','symbol-spacing':420,'text-font':['Noto Sans Bold'],'text-size':['interpolate',['linear'],['zoom'],13,12,15.4,16,18,20]},{'text-color':'#fff'}),
  label('areas','place',{minzoom:11,maxzoom:15,filter:is('suburb','neighbourhood','quarter')},{'text-size':12,'text-max-width':7},{'text-color':'#7f94a2'}),
  label('towns','place',{maxzoom:15,filter:is('city','town','village')},{'text-size':['interpolate',['linear'],['zoom'],7,['match',['get','class'],'city',13,10],14,['match',['get','class'],'city',24,16]],'text-max-width':7},{'text-color':'#dbe6ec'}),
 ]};

/* Where the pin sits: beside the address card, and on phones above it. */
const padding=()=>{
 const w=box.clientWidth,h=box.clientHeight;
 return matchMedia('(max-width:640px)').matches?{top:0,left:0,right:0,bottom:h-300}:{top:h>600?0:600-h,left:0,bottom:0,right:Math.round(w*(1-2*.323171))};
};

async function start(){
 await Promise.all([load('link',{rel:'stylesheet',href:vendor('maplibre-gl-5.24.2.css')}),load('script',{src:vendor('maplibre-gl-5.24.2.js')})]);
 const gl=window.maplibregl;
 gl.setRTLTextPlugin(vendor('mapbox-gl-rtl-text-0.2.3.js'),false).catch(()=>{});
 const canvas=document.createElement('div');canvas.className='pg-map-live';box.querySelector('img').after(canvas);
 const map=new gl.Map({container:canvas,style,center:HOME,zoom:15.37,minZoom:7,maxZoom:19,attributionControl:false,
  dragRotate:false,pitchWithRotate:false,touchPitch:false,cooperativeGestures:true,
  locale:{'Map.Title':'מפה: תמנון הופ, הבנאי 23 חולון','Marker.Title':'תמנון הופ, הבנאי 23 חולון','CooperativeGesturesHandler.WindowsHelpText':'להגדלה בגלגלת לחצו גם על Ctrl','CooperativeGesturesHandler.MacHelpText':'להגדלה בגלגלת לחצו גם על ⌘','CooperativeGesturesHandler.MobileHelpText':'הזיזו את המפה בשתי אצבעות'}});
 map.touchZoomRotate.disableRotation();map.keyboard.disableRotation();
 map.jumpTo({center:HOME,padding:padding()});
 let moved=false;map.on('movestart',e=>{if(e.originalEvent)moved=true});
 map.on('resize',()=>{map.setPadding(padding());if(!moved)map.jumpTo({center:HOME})});
 map.once('load',()=>{
  /* The map also reports "load" when its tiles never arrived: keep the picture then. */
  if(!map.querySourceFeatures('map',{sourceLayer:'transportation'}).length){map.remove();canvas.remove();return}
  const spot=document.createElement('div');spot.append(box.querySelector('.pg-pin'));
  new gl.Marker({element:spot}).setLngLat(HOME).addTo(map);
  box.querySelector('.pg-credit').innerHTML='<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a> Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';
  const zoom=box.querySelector('.pg-zooms'),[more,less]=zoom.children;
  const sync=()=>{more.disabled=map.getZoom()>=map.getMaxZoom()-.01;less.disabled=map.getZoom()<=map.getMinZoom()+.01};
  more.onclick=()=>{moved=true;map.zoomIn()};less.onclick=()=>{moved=true;map.zoomOut()};
  map.on('zoomend',sync);sync();
  zoom.hidden=false;box.classList.add('is-live');
 });
}
if(box)new IntersectionObserver(([entry],watch)=>{if(entry.isIntersecting){watch.disconnect();start().catch(()=>box.querySelector('.pg-map-live')?.remove())}},{rootMargin:'600px'}).observe(box);
