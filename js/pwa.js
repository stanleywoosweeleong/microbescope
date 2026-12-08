/* Offline support: register the service worker, say when the app is saved, offer updates. */
(function(){
  if(!('serviceWorker' in navigator))return;
  if(location.protocol!=='https:'&&location.hostname!=='localhost'&&location.hostname!=='127.0.0.1')return;
  var MSG=['Saved on this device. Works offline.','A new version is available.','Update'];
  function toast(i,onBtn){var t=document.getElementById('pwa-toast');if(!t){t=document.createElement('div');t.id='pwa-toast';t.setAttribute('role','status');document.body.appendChild(t)}
    t.textContent='';var s=document.createElement('span');s.textContent=MSG[i];t.appendChild(s);
    if(onBtn){var b=document.createElement('button');b.type='button';b.textContent=MSG[2];b.onclick=onBtn;t.appendChild(b)}
    var x=document.createElement('button');x.type='button';x.className='x';x.setAttribute('aria-label','Close');x.textContent='×';x.onclick=function(){t.hidden=true};t.appendChild(x);
    t.hidden=false;if(!onBtn)setTimeout(function(){t.hidden=true},4500)}
  var wantReload=false;
  navigator.serviceWorker.addEventListener('controllerchange',function(){if(wantReload){wantReload=false;location.reload()}});
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js',{scope:'./'}).then(function(reg){
      var firstInstall=!navigator.serviceWorker.controller,seen=[];
      function offer(w){toast(1,function(){wantReload=true;w.postMessage('skipWaiting')})}
      function track(w){if(!w||seen.indexOf(w)>=0)return;seen.push(w);w.addEventListener('statechange',function(){
        if(w.state==='installed'&&navigator.serviceWorker.controller&&!firstInstall)offer(w);
        if(w.state==='activated'&&firstInstall){firstInstall=false;toast(0)}})}
      if(reg.waiting&&navigator.serviceWorker.controller)offer(reg.waiting);
      track(reg.installing);
      reg.addEventListener('updatefound',function(){track(reg.installing)});
      setInterval(function(){reg.update().catch(function(){})},3600000);
      function sendFonts(){var c=navigator.serviceWorker.controller;if(!c||!performance.getEntriesByType)return;
        var urls=performance.getEntriesByType('resource').map(function(e){return e.name}).filter(function(u){return /^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u)});
        if(urls.length)c.postMessage({type:'cacheFonts',urls:urls})}
      if(navigator.serviceWorker.controller)setTimeout(sendFonts,3000);
      navigator.serviceWorker.addEventListener('controllerchange',function(){setTimeout(sendFonts,1000)});
    }).catch(function(){});
  });
})();
