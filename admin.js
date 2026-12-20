(function(){
  var msg=document.getElementById('msg');
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var cfg=window.JG_CONFIG||{};
  if(!cfg.SUPABASE_URL||!cfg.SUPABASE_ANON_KEY||!window.supabase){msg.textContent='A Supabase-kapcsolat még nincs beállítva (config.js).';return;}
  var sb=window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY);
  function row(t,cells){var tr=document.createElement('tr');tr.innerHTML=cells.map(function(c){return '<td>'+c+'</td>';}).join('');t.appendChild(tr);return tr;}
  async function load(){
    var u=await sb.auth.getUser();
    if(!u.data||!u.data.user){msg.innerHTML='Jelentkezz be: <a href="auth.html">belépés</a>';return;}
    var s=await sb.from('shops').select('id,name,slug,plan,verified_at').order('created_at');
    var st=document.getElementById('shops'),sel=document.getElementById('tshop'),names={};
    (s.data||[]).forEach(function(x){names[x.id]=x.name;row(st,[esc(x.name),esc(x.slug),esc(x.plan),x.verified_at?'<span class="ok">igen</span>':'<span class="no">nem</span>']);var o=document.createElement('option');o.value=x.id;o.textContent=x.name;sel.appendChild(o);});
    var r=await sb.from('reviews').select('id,shop_id,rating,body,order_ref').order('created_at',{ascending:false});
    var rt=document.getElementById('revs');
    (r.data||[]).forEach(function(x){var tr=row(rt,[esc(names[x.shop_id]||''),x.rating,esc(x.body),esc(x.order_ref),'<button data-id="'+esc(x.id)+'">Törlés</button>']);
      tr.querySelector('button').onclick=async function(){if(!confirm('Biztosan törlöd?'))return;var d=await sb.from('reviews').delete().eq('id',x.id);if(d.error){msg.textContent='Hiba: '+d.error.message;}else tr.remove();};});
    var t=await sb.from('templates').select('doc_type,lang,version,published_at').order('doc_type');
    var tt=document.getElementById('tpls');
    (t.data||[]).forEach(function(x){row(tt,[esc(x.doc_type),esc(x.lang),x.version,esc(x.published_at)]);});
  }
  document.getElementById('mk').onclick=async function(){
    var shop=document.getElementById('tshop').value,oref=document.getElementById('oref').value.trim();
    if(!shop||!oref){msg.textContent='Válassz boltot és adj meg rendelésszámot.';return;}
    var mk=document.getElementById('mk');mk.disabled=true;
    var q=await sb.from('review_tokens').insert({shop_id:shop,order_ref:oref}).select('token').single();
    mk.disabled=false;
    if(q.error){msg.textContent='Hiba: '+q.error.message;return;}
    var link=location.href.replace(/admin\.html.*$/,'')+'review.html?t='+q.data.token;
    var tl=document.getElementById('tlink');
    tl.innerHTML='<a href="'+esc(link)+'">'+esc(link)+'</a> <button type="button" id="cp">Link másolása</button>';
    document.getElementById('cp').onclick=function(){if(navigator.clipboard){navigator.clipboard.writeText(link).then(function(){msg.textContent='Link a vágólapra másolva.';},function(){msg.textContent='A másolás nem sikerült, jelöld ki kézzel.';});}else{msg.textContent='Jelöld ki a linket kézzel.';}};
  };
  document.getElementById('oref').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();document.getElementById('mk').click();}});
  load();
})();
