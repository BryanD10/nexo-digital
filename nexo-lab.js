(() => {
 const root=document.getElementById('nexo-lab'), canvas=root.querySelector('canvas'), run=root.querySelector('.lab-run'), status=root.querySelector('.lab-status'), steps=[...root.querySelectorAll('.lab-steps>div')], buttons=[...root.querySelectorAll('[data-mode]')];
 if(!window.THREE){const loading=root.querySelector('.lab-loading');loading.hidden=false;loading.textContent='La escena interactiva no está disponible. Puedes probar el sistema completo en el enlace inferior.';status.textContent='La vista 3D no pudo cargarse.';run.disabled=true;return;}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const presets={
 store:{button:'Simular una venta',description:'Una compra conecta tu tienda, inventario y ventas.',steps:['Pedido recibido','Stock reservado','Venta registrada'],messages:['Compra recibida: 2 productos por $48.','Inventario actualizado: 2 unidades reservadas.','Venta registrada: $48. Equipo avisado.'],object:'TIENDA ONLINE',result:'VENTAS / USD',value:'$48',initial:'$0'},
 food:{button:'Enviar una comanda',description:'Una mesa conecta al mesero, la cocina y la caja.',steps:['Mesa atendida','Comanda en cocina','Cuenta actualizada'],messages:['Mesa 04: dos comensales, dos platos.','La cocina recibe los platos en orden.','Cuenta de la mesa: $28. Lista para seguimiento.'],object:'SALÓN / MESA 04',result:'CUENTA / USD',value:'$28',initial:'$0'},
 garage:{button:'Recibir un vehículo',description:'Un ingreso conecta diagnóstico, repuestos y entrega.',steps:['Vehículo ingresado','Repuesto reservado','Entrega programada'],messages:['Vehículo recibido: cambio de aceite solicitado.','Filtro y aceite reservados para la orden.','Orden programada para las 16:30. Cliente informado.'],object:'TALLER / ORDEN 08',result:'ENTREGA ESTIMADA',value:'16:30',initial:'--:--'}
 };
 let mode='store',busy=false,phase=-1,started=0,completed=false,scene,camera,renderer,world,business,output,hub,packet,beacon,screenTexture,resultPlane,ready=false;
 let targetX=0,targetY=0,frame=0,visible=true;
 let elapsedTime=0,previousTime=null;
 const startOperation=()=>{elapsedTime=0;previousTime=null;};
 const save=()=>{};
 function sync(){const p=presets[mode];root.querySelector('.lab-demo-link').href=({store:'business-demo.html#overview',food:'demo-restaurante.html',garage:'demo-taller.html'})[mode];buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));root.querySelector('.lab-description').textContent=p.description;run.innerHTML=(busy?'Conectando las piezas…':completed?'Repetir recorrido':p.button)+' <span>↗</span>';run.disabled=busy||!ready;steps.forEach((s,i)=>{s.querySelector('b').textContent=p.steps[i];s.className=busy&&phase===i?'is-active':((!busy&&completed)||(busy&&phase>i))?'is-done':'';s.querySelector('span').textContent=(!busy&&completed)||(busy&&phase>i)?'✓':String(i+1).padStart(2,'0');});}
 function label(text,w=512,h=128,color='#a4bdc9',font=32){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.clearRect(0,0,w,h);x.fillStyle=color;x.font='500 '+font+'px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,w/2,h/2);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;}
 function mesh(geo,mat,x,y,z,parent=world){const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
 function box(w,h,d,x,y,z,mat,parent=world){return mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);}
 function cylinder(r,h,x,y,z,mat,parent=world){return mesh(new THREE.CylinderGeometry(r,r,h,48),mat,x,y,z,parent);}
 function textPlane(text,w,h,x,y,z,parent,color){const texture=label(text,512,128,color||'#a4bdc9');const p=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,side:THREE.DoubleSide}),x,y,z,parent);return p;}
 let metal,teal,orange,white,dark,rubber;
 function screen(value){const c=document.createElement('canvas');c.width=512;c.height=360;const x=c.getContext('2d');x.fillStyle='#12232d';x.fillRect(0,0,512,360);x.fillStyle='#809cae';x.font='500 20px Arial';x.fillText(presets[mode].result,32,44);x.fillStyle='#e3f7f5';x.font='500 64px Arial';x.fillText(value,32,124);x.fillStyle='#284451';for(let i=0;i<3;i++)x.fillRect(30,175+i*60,450,1);x.strokeStyle='#6ce1dc';x.lineWidth=4;x.beginPath();x.moveTo(32,300);[60,100,150,200,260,330,400,480].forEach((v,i)=>x.lineTo(v,completed?285-i*17:295-i*3));x.stroke();x.fillStyle='#f3a375';x.beginPath();x.arc(480,completed?166:274,6,0,Math.PI*2);x.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(resultPlane.material.map)resultPlane.material.map.dispose();resultPlane.material.map=t;resultPlane.material.needsUpdate=true;}
 function disposeGroup(g){while(g.children.length){const o=g.children[0];g.remove(o);o.traverse(a=>{a.geometry?.dispose();if(a.material?.map){a.material.map.dispose();a.material.dispose();}});}}
 function buildBusiness(){
  disposeGroup(business);const p=presets[mode];
  cylinder(1.4,.17,0,.05,0,metal,business);
  const edge=mesh(new THREE.TorusGeometry(1.38,.018,8,80),teal,0,.15,0,business);edge.rotation.x=Math.PI/2;
  if(mode==='store'){
   box(1.8,1.55,.12,0,.94,-.4,metal,business);box(1.65,.05,.65,0,.5,-.16,white,business);box(1.65,.05,.65,0,1.05,-.16,white,business);
   for(let r=0;r<2;r++)for(let i=0;i<3;i++){box(.32,.35,.32,-.56+i*.56,.71+r*.55,-.16,(i+r)%2?orange:teal,business);box(.07,.36,.33,-.56+i*.56,.71+r*.55,-.16,white,business);}
   box(1.15,.52,.5,.1,.41,.73,metal,business);box(1.25,.06,.57,.1,.7,.73,white,business);box(.35,.29,.04,.4,.88,.68,dark,business);
   for(let i=0;i<6;i++)box(.33,.15,.75,-.83+i*.33,1.8,-.1,i%2?white:orange,business);
   box(2,.08,.75,0,1.91,-.1,metal,business);
  }else if(mode==='food'){
   cylinder(.7,.1,0,.88,0,white,business);cylinder(.09,.65,0,.51,0,metal,business);cylinder(.38,.06,0,.18,0,metal,business);
   [-1,1].forEach(side=>{box(.42,.1,.44,side*.96,.48,0,orange,business);box(.09,.5,.44,side*1.14,.78,0,orange,business);[-.14,.14].forEach(z=>box(.055,.35,.055,side*.96,.27,z,metal,business));});
   [-.32,.32].forEach(x=>{cylinder(.21,.025,x,.95,0,metal,business);cylinder(.17,.02,x,.97,0,white,business);cylinder(.065,.17,x,1.05,-.25,teal,business);});
   box(.45,.55,.035,0,1.13,-.48,metal,business);textPlane('04',.36,.18,0,1.15,-.455,business,'#f5b589');
  }else{
   box(1.12,.32,1.9,0,.59,0,teal,business);box(.94,.4,.95,0,.9,-.13,teal,business);box(.82,.24,.035,0,.95,.365,dark,business);
   [-.59,.59].forEach(x=>[-.58,.58].forEach(z=>{const tire=cylinder(.23,.15,x,.43,z,rubber,business);tire.rotation.z=Math.PI/2;const rim=cylinder(.12,.16,x,.43,z,metal,business);rim.rotation.z=Math.PI/2;}));
   [-.32,.32].forEach(x=>box(.22,.07,.035,x,.63,.97,white,business));
   [-1.05,1.05].forEach(x=>{box(.14,1.65,.17,x,.98,-.45,orange,business);box(.65,.09,.15,x*.7,.3,0,metal,business);});
  }
  textPlane(p.object,2.5,.42,0,.19,1.6,business);
  completed=false;screen(p.initial);
 }
 function init(){
  if(!window.THREE)throw Error('library');
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.setClearColor(0x000000,0);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.4;
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(35,1,.1,100);world=new THREE.Group();scene.add(world);
  metal=new THREE.MeshStandardMaterial({color:0x29414e,metalness:.7,roughness:.36});teal=new THREE.MeshStandardMaterial({color:0x4fc7c8,metalness:.5,roughness:.25});orange=new THREE.MeshStandardMaterial({color:0xf39962,metalness:.35,roughness:.3});white=new THREE.MeshStandardMaterial({color:0xd6e2dd,roughness:.44});dark=new THREE.MeshStandardMaterial({color:0x10222d,metalness:.6,roughness:.21});rubber=new THREE.MeshStandardMaterial({color:0x111a21,roughness:.9});
  scene.add(new THREE.HemisphereLight(0xc4eaf5,0x283033,2.4));const light=new THREE.DirectionalLight(0xffdfbb,5);light.position.set(-3,8,6);light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.camera.left=-8;light.shadow.camera.right=8;light.shadow.camera.top=8;light.shadow.camera.bottom=-8;light.shadow.normalBias=.03;scene.add(light);const rim=new THREE.PointLight(0x31bfcf,35,18);rim.position.set(-5,4,-2);scene.add(rim);const glow=new THREE.PointLight(0xff8e49,25,14);glow.position.set(4,3,0);scene.add(glow);
  box(9,.18,5,0,-.24,0,metal);box(8.94,.025,4.94,0,-.135,0,dark);
  const grid=new THREE.GridHelper(8.5,25,0x34515e,0x253944);grid.position.y=-.11;grid.scale.z=.53;world.add(grid);
  business=new THREE.Group();business.position.set(-2.7,0,.3);world.add(business);
  hub=new THREE.Group();hub.position.set(0,0,0);world.add(hub);cylinder(.85,.18,0,.05,0,metal,hub);cylinder(.64,.42,0,.33,0,dark,hub);cylinder(.65,.035,0,.55,0,teal,hub);
  const core=box(.85,.85,.85,0,1.2,0,metal,hub);core.rotation.y=Math.PI/4;
  textPlane('ND',.7,.36,0,1.25,.62,hub,'#b2ffff');textPlane('NEXO / CORE',2,.34,0,.17,1.3,hub);
  beacon=mesh(new THREE.TorusGeometry(.8,.025,8,70),new THREE.MeshStandardMaterial({color:0x76ebde,emissive:0x329c90,emissiveIntensity:1.5}),0,.72,0,hub);beacon.rotation.x=Math.PI/2;
  output=new THREE.Group();output.position.set(2.75,0,.2);world.add(output);cylinder(1.22,.15,0,.04,0,metal,output);box(.12,.7,.12,0,.48,0,metal,output);box(1.1,.06,.65,0,.14,0,metal,output);
  box(2.05,1.42,.14,0,1.35,0,metal,output);resultPlane=mesh(new THREE.PlaneGeometry(1.92,1.3),new THREE.MeshBasicMaterial({color:0xffffff}),0,1.35,.076,output);textPlane('TODO A LA VISTA',2.5,.38,0,.18,1.3,output);
  const points=[new THREE.Vector3(-2,.19,.9),new THREE.Vector3(-1.5,.19,.9),new THREE.Vector3(-1,.19,.2),new THREE.Vector3(0,.19,.2),new THREE.Vector3(1,.19,.2),new THREE.Vector3(1.6,.19,.9),new THREE.Vector3(2,.19,.9)];
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),new THREE.LineBasicMaterial({color:0x54b7b9}));world.add(line);
  packet=mesh(new THREE.IcosahedronGeometry(.105,1),new THREE.MeshStandardMaterial({color:0xffc28c,emissive:0xff863a,emissiveIntensity:2}),-2,.3,.9);packet.visible=false;
  ready=true;const wasComplete=completed;buildBusiness();completed=wasComplete;if(completed)screen(presets[mode].value);sync();root.querySelector('.lab-loading').hidden=true;
  resize();new ResizeObserver(resize).observe(root.querySelector('.lab-stage'));
 }
 function wake(){if(!frame&&ready&&visible&&!document.hidden)frame=requestAnimationFrame(loop);}
 function resize(){if(!ready)return;const b=canvas.parentElement.getBoundingClientRect();renderer.setSize(b.width,b.height,false);camera.aspect=b.width/b.height;camera.position.set(7.8,8.4,12.7);camera.lookAt(0,.25,0);camera.zoom=Math.min(1.15,b.width/b.height/1.48);camera.updateProjectionMatrix();wake();}
 function loop(now){
  frame=0;if(!visible||document.hidden){previousTime=null;return;}
  world.rotation.y+=(targetX-world.rotation.y)*.045;world.rotation.x+=(targetY-world.rotation.x)*.045;
  if(busy){
   if(previousTime!==null)elapsedTime+=Math.min(100,now-previousTime);previousTime=now;
   const elapsed=elapsedTime;const next=Math.min(2,Math.floor(elapsed/1800));
   if(next!==phase){phase=next;sync();status.textContent=presets[mode].messages[phase];if(phase===2){completed=true;screen(presets[mode].value);}}
   const u=Math.min(1,elapsed/5400);packet.visible=true;packet.position.set(-2.6+u*5.2,.32+Math.sin(u*Math.PI)*.25,.6);packet.rotation.y=now*.004;
   beacon.scale.setScalar(1+Math.sin(elapsed*.006)*.08);
   if(elapsed>=5400){busy=false;completed=true;packet.visible=false;beacon.scale.setScalar(1);sync();save();}
  }
  renderer.render(scene,camera);
  if(busy||Math.abs(targetX-world.rotation.y)>.0001||Math.abs(targetY-world.rotation.x)>.0001)frame=requestAnimationFrame(loop);
 }
 buttons.forEach(b=>b.addEventListener('click',()=>{if(mode===b.dataset.mode)return;mode=b.dataset.mode;busy=false;completed=false;phase=-1;if(ready){packet.visible=false;beacon.scale.setScalar(1);buildBusiness();}status.textContent='Escenario listo. Activa una operación para ver el recorrido.';sync();wake();save();}));
 run.addEventListener('click',()=>{if(!ready||busy)return;busy=true;completed=false;phase=-1;started=performance.now();startOperation();screen(presets[mode].initial);if(reduced){busy=false;completed=true;screen(presets[mode].value);status.textContent=presets[mode].messages.join(' ');save();}sync();wake();});
 canvas.addEventListener('pointermove',e=>{if(reduced||e.pointerType==='touch')return;const b=canvas.getBoundingClientRect();targetX=((e.clientX-b.left)/b.width-.5)*.2;targetY=((e.clientY-b.top)/b.height-.5)*.06;wake();});
 canvas.addEventListener('pointerleave',()=>{targetX=0;targetY=0;wake();});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;previousTime=null;wake();}).observe(canvas);
 document.addEventListener('visibilitychange',()=>{previousTime=null;wake();});
 sync();try{init();}catch(e){root.querySelector('.lab-loading').textContent='No se pudo iniciar la vista 3D. Vuelve a abrir esta preview.';status.textContent='Puedes explorar el demo completo desde el enlace inferior.';}
})();
