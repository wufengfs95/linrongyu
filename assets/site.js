(function(){
  var LINE_URL='https://line.me/R/ti/p/@259hoovo';

  /* 頁尾人次：數字存在容瑜自己的 Apps Script，不靠第三方計數服務。
     同一台裝置同一天只送一次 hit=1，之後重新整理都只是讀數字。
     用 <script> 取（JSONP）而不是 fetch，因為 Apps Script 的 GET 會轉址，fetch 會被 CORS 擋。*/
  (function(){
    var box=document.getElementById('footHits');
    var api=box&&box.dataset.api;
    if(!api||api.indexOf('http')!==0) return;
    var today=new Date().toLocaleDateString('sv-SE'), first='1';
    try{ if(localStorage.getItem('rt-hit')===today) first='0'; else localStorage.setItem('rt-hit',today); }catch(e){}
    var cb='rtHits'+Math.floor(performance.now()*1000);
    var s=document.createElement('script');
    var done=function(){ if(s.parentNode) s.parentNode.removeChild(s); try{ delete window[cb]; }catch(e){ window[cb]=void 0; } };
    window[cb]=function(d){
      if(d&&typeof d.total==='number'){
        document.getElementById('hitDay').textContent=d.day.toLocaleString('en-US');
        document.getElementById('hitAll').textContent=d.total.toLocaleString('en-US');
        box.hidden=false;                       // 拿不到數字就整段不顯示，不要掛著「—」
      }
      done();
    };
    s.src=api+'?hit='+first+'&callback='+cb;
    s.onerror=done;
    document.head.appendChild(s);
  })();

  // 數字欄位不跟著滑鼠滾輪變動（使用者要求：只能手動輸入，免得滾動頁面時誤改數字）
  document.addEventListener('wheel',function(e){
    var t=e.target;
    if(t&&t.tagName==='INPUT'&&t.type==='number'&&document.activeElement===t) t.blur();
  },{passive:true,capture:true});

  // 開 LINE：官方帳號可以預填訊息，手機直接打開聊天室、訊息已經打好
  // 一定要在點擊的當下就開，不能等複製完成才開，手機瀏覽器會擋掉「不是點擊當下」開的視窗
  function copyThenOpenLine(msg,toast){
    try{ navigator.clipboard.writeText(msg).catch(function(){}); }catch(err){} var u='https://line.me/R/oaMessage/'+encodeURIComponent('@259hoovo')+'/?'+encodeURIComponent(msg||''), ph=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform)); if(toast) toast.textContent=ph?'正在打開 LINE，訊息已經幫你打好，按送出就可以':'已複製內容，LINE 開啟後如果沒有自動帶入，貼上送出就好'; if(ph) location.href=u; else window.open(u,'_blank','noopener');
  }

  // 首頁預約表單
  var form=document.getElementById('bookForm');
  if(form){
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var val=function(id){return document.getElementById(id).value.trim()};
      var need=(form.querySelector('input[name=need]:checked')||{}).value||'';
      var msg='容瑜你好，我想預約諮詢：\n'+
        '・需求：'+need+'\n'+
        '・稱呼：'+(val('bk-name')||'（未填）')+'\n'+
        '・區域：'+val('bk-area')+'\n'+
        '・希望日期：'+(val('bk-date')||'都可以')+'\n'+
        '・聯絡時段：'+val('bk-time')+
        (val('bk-note')?'\n・備註：'+val('bk-note'):'');
      copyThenOpenLine(msg,document.getElementById('bk-toast'));
    });
  }

  // 買賣流程頁：切換買方／賣方
  var prBtns=[].slice.call(document.querySelectorAll('.pr-tabs button'));
  if(prBtns.length){
    prBtns.forEach(function(b){
      b.addEventListener('click',function(){
        var key=b.getAttribute('data-pr');
        prBtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
        document.querySelectorAll('.pr-pane').forEach(function(p){
          p.hidden = p.getAttribute('data-pane')!==key;
        });
      });
    });
  }

  // 回到最上面
  var toTop = document.createElement('button');
  toTop.type = 'button';
  toTop.className = 'to-top';
  toTop.setAttribute('aria-label', '回到最上面');
  toTop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">'
    + '<path d="M12 19V6"/><path d="M5.5 12.5 12 6l6.5 6.5"/></svg>';
  document.body.appendChild(toTop);
  var toTopSync = function () {
    var y = window.scrollY || document.documentElement.scrollTop || 0;
    if (y > 400) { toTop.classList.add('show'); } else { toTop.classList.remove('show'); }
  };
  window.addEventListener('scroll', toTopSync, { passive: true });
  toTopSync();
  toTop.addEventListener('click', function () {
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  });

  // 頁尾版權年份：起始 2026，之後每年自動變成 2026–今年
  var fy = document.getElementById('footYear');
  if (fy) {
    var startYear = 2026;
    var nowYear = new Date().getFullYear();
    fy.textContent = nowYear > startYear ? startYear + '–' + nowYear : String(startYear);
  }

  // 微信：QR 彈窗 + 複製微信號
  var wxM = document.getElementById('wxModal');
  if (wxM) {
    var wxOpen = function (e) { if (e) e.preventDefault(); wxM.hidden = false; document.body.style.overflow = 'hidden'; };
    var wxShut = function () { wxM.hidden = true; document.body.style.overflow = ''; };
    [].slice.call(document.querySelectorAll('[data-wx]')).forEach(function (a) {
      a.addEventListener('click', wxOpen);
    });
    wxM.addEventListener('click', function (e) { if (e.target === wxM) wxShut(); });
    var wxX = wxM.querySelector('.wx-x');
    if (wxX) wxX.addEventListener('click', wxShut);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !wxM.hidden) wxShut(); });
    var wxC = wxM.querySelector('.wx-copy'), wxI = document.getElementById('wxId');
    if (wxC && wxI) wxC.addEventListener('click', function () {
      var id = wxI.textContent.trim(), done = function () {
        var old = wxC.textContent; wxC.textContent = '已複製 ✓';
        setTimeout(function () { wxC.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(id).then(done, function () { });
      } else {
        var ta = document.createElement('textarea');
        ta.value = id; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { }
        document.body.removeChild(ta);
      }
    });
  }

  // 買方需求配對表單
  var bform=document.getElementById('buyerForm');
  if(bform){
    bform.addEventListener('submit',function(e){
      e.preventDefault();
      var val=function(id){var el=document.getElementById(id);return el?el.value.trim():''};
      // 只寫有填的，沒選的就不要出現在訊息裡，屋主看了才清楚
      var L=['容瑜你好，我想找房子：'];
      var rng=function(label,a,b,unit){
        var x=val(a), y=val(b);
        if(!x&&!y) return;
        L.push('・'+label+'：'+(x&&y?x+'～'+y+' '+unit:x?x+' '+unit+'以上':y+' '+unit+'以下'));
      };
      rng('總價','bbudget','bbudget2','萬');
      rng('坪數','bping','bping2','坪');
      rng('樓層','bfloor','bfloor2','樓');
      // 每一組條件（fieldset[data-q]）自己報自己的名字，之後加條件這裡不用改
      [].slice.call(bform.querySelectorAll('fieldset[data-q]')).forEach(function(fs){
        var v=[].slice.call(fs.querySelectorAll('input:checked'))
          .map(function(x){return x.value}).filter(Boolean);
        if(v.length) L.push('・'+fs.getAttribute('data-q')+'：'+v.join('、'));
      });
      if(val('bschool')) L.push('・指定學區：'+val('bschool'));
      L.push('・時程：'+val('bwhen'));
      L.push('・稱呼：'+(val('by-name')||'（未填）'));
      L.push('・方便聯絡：'+val('by-contact'));
      if(val('by-note')) L.push('・其他條件：'+val('by-note'));
      copyThenOpenLine(L.join('\n'),document.getElementById('by-toast'));
    });
  }

  // 物件頁「LINE 預約帶看」
  document.querySelectorAll('[data-line-msg]').forEach(function(btn){
    btn.addEventListener('click',function(e){
      e.preventDefault();
      copyThenOpenLine(btn.getAttribute('data-line-msg'),document.getElementById(btn.getAttribute('data-toast')));
    });
  });

  // 物件頁相簿：縮圖、左右箭頭、鍵盤左右鍵、手機左右滑
  var main=document.getElementById('galleryMain');
  var thumbs=[].slice.call(document.querySelectorAll('.thumbs button'));
  if(main&&thumbs.length){
    var cur=0, link=document.getElementById('galleryLink'), idx=document.getElementById('galleryIndex');
    var cleanOn=false;
    var btn=document.getElementById('declutterBtn'), note=document.getElementById('declutterNote');
    var show=function(i){
      cur=(i+thumbs.length)%thumbs.length;
      var b=thumbs[cur];
      var clean=b.getAttribute('data-clean');
      main.src=(cleanOn&&clean)?clean:b.getAttribute('data-src');
      var sm=document.getElementById('gallerySmall');   // 手機看 720px 小圖
      if(sm) sm.srcset=(cleanOn&&clean)?b.getAttribute('data-clean-s'):(b.querySelector('img').dataset.orig||b.querySelector('img').getAttribute('src'));
      if(note){
        var miss=cleanOn&&!clean;
        note.hidden=!miss;
        if(miss) note.textContent='這張照片還沒有清空版本，顯示原圖';
      }
      main.alt=b.querySelector('img').alt;
      main.classList.toggle('contain',b.getAttribute('data-fit')==='contain');
      if(link) link.href=main.getAttribute('src');
      if(idx) idx.textContent=cur+1;
      thumbs.forEach(function(x,j){x.setAttribute('aria-current',j===cur?'true':'false')});
      var row=b.parentNode;
      row.scrollTo({left:b.offsetLeft-row.clientWidth/2+b.clientWidth/2,behavior:'smooth'});
    };
    thumbs.forEach(function(b,i){b.addEventListener('click',function(){show(i)})});
    if(btn){
      btn.addEventListener('click',function(){
        cleanOn=!cleanOn;
        btn.setAttribute('aria-pressed',cleanOn?'true':'false');
        btn.textContent=cleanOn?'關閉一鍵清空 ×':'一鍵清空';
        thumbs.forEach(function(x){
          var im=x.querySelector('img'), cs=x.getAttribute('data-clean-s');
          if(!im) return;
          if(!im.dataset.orig) im.dataset.orig=im.getAttribute('src');
          im.src=(cleanOn&&cs)?cs:im.dataset.orig;
        });
        show(cur);
      });
    }
    var prev=document.querySelector('.gal-nav.prev'), next=document.querySelector('.gal-nav.next');
    if(prev) prev.addEventListener('click',function(){show(cur-1)});
    if(next) next.addEventListener('click',function(){show(cur+1)});
    document.addEventListener('keydown',function(e){
      if(/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')) return;
      if(e.key==='ArrowLeft') show(cur-1);
      if(e.key==='ArrowRight') show(cur+1);
    });
    var box=main.closest('.gal-main'), x0=null;
    box.addEventListener('touchstart',function(e){x0=e.touches[0].clientX},{passive:true});
    box.addEventListener('touchend',function(e){
      if(x0===null) return;
      var dx=e.changedTouches[0].clientX-x0; x0=null;
      if(Math.abs(dx)>40) show(dx<0?cur+1:cur-1);
    });
  }

  // 分享：手機用系統分享，電腦複製網址
  document.querySelectorAll('[data-share-url]').forEach(function(b){
    var label=b.textContent;
    b.addEventListener('click',function(){
      var url=b.getAttribute('data-share-url');
      if(navigator.share){navigator.share({title:b.getAttribute('data-share-title')||document.title,url:url}).catch(function(){});return;}
      var done=function(){b.textContent='已複製網址';setTimeout(function(){b.textContent=label},2000)};
      try{navigator.clipboard.writeText(url).then(done,function(){b.textContent=url})}catch(err){b.textContent=url}
    });
  });

  // 改版首頁：工具依「買房、賣房、學區」篩選
  var tabs=[].slice.call(document.querySelectorAll('.v2-tabs button'));
  tabs.forEach(function(b){
    b.addEventListener('click',function(){
      var tag=b.getAttribute('data-tag');
      tabs.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
      document.querySelectorAll('.v2-tool').forEach(function(card){
        card.hidden=!!tag && (card.getAttribute('data-tags')||'').split(' ').indexOf(tag)<0;
      });
    });
  });

  // 免費工具頁：依分類篩選（版面比照物件列表）
  var tgrid=document.getElementById('toolGrid');
  if(tgrid){
    var tcount=document.getElementById('toolCount');
    var tbtns=[].slice.call(document.querySelectorAll('.tool-filter .fbtn'));
    var gtabs=[].slice.call(document.querySelectorAll('.tgtabs .tgt'));
    var secs=[].slice.call(tgrid.querySelectorAll('.tgroup'));
    var tag='', gnow=(secs[0]||{dataset:{}}).dataset.g||'';

    var apply=function(){
      var total=0;
      // 先決定每張卡在目前分類下顯不顯示，再算每個分頁剩幾個
      secs.forEach(function(sec){
        var n=0;
        sec.querySelectorAll('.v2-tool').forEach(function(c){
          var ok=!tag||(c.getAttribute('data-tags')||'').split(' ').indexOf(tag)>=0;
          c.hidden=!ok; if(ok) n++;
        });
        sec.dataset.n=n; total+=n;
      });
      // 分頁按鈕：沒工具的整顆收起來
      var avail=[];
      gtabs.forEach(function(b){
        var sec=secs.filter(function(s){return s.dataset.g===b.dataset.gt})[0];
        var n=sec?+sec.dataset.n:0;
        b.hidden=!n;
        var num=b.querySelector('.tgt-n'); if(num) num.textContent=n;
        if(n) avail.push(b.dataset.gt);
      });
      if(avail.indexOf(gnow)<0) gnow=avail[0]||'';
      gtabs.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.gt===gnow?'true':'false')});
      secs.forEach(function(sec){ sec.hidden = sec.dataset.g!==gnow || !+sec.dataset.n; });
      if(tcount) tcount.textContent=total?'共 '+total+' 個工具':'這個分類目前沒有工具';
    };

    tbtns.forEach(function(b){
      b.addEventListener('click',function(){
        tag=b.getAttribute('data-tag')||'';
        tbtns.forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
        apply();
      });
    });
    gtabs.forEach(function(b){
      b.addEventListener('click',function(){ gnow=b.dataset.gt; apply(); });
    });
    apply();
  }

  // 物件列表篩選
  var grid=document.getElementById('listingGrid');
  if(grid){
    var state={area:'',type:'',price:'',excl:''};
    var count=document.getElementById('listingCount');
    var inRange=function(price,range){
      if(!range) return true;
      var p=range.split('-');
      return price>=parseFloat(p[0]||0)&&(p[1]===''||price<parseFloat(p[1]));
    };
    // 分頁：一頁 12 間（兩欄、三欄都排得滿）
    var PER=12, page=1, pager=document.getElementById('listingPager');
    var render=function(scroll){
      var list=[].slice.call(grid.querySelectorAll('.card-l')).filter(function(c){return c.dataset.ok!=='0';});
      var pages=Math.max(1,Math.ceil(list.length/PER)); if(page>pages) page=pages;
      grid.querySelectorAll('.card-l').forEach(function(c){c.hidden=true;});
      list.slice((page-1)*PER,page*PER).forEach(function(c){c.hidden=false;});
      if(pager){
        var h='';
        if(pages>1){
          h+='<button type="button" data-p="'+(page-1)+'"'+(page<2?' disabled':'')+'>‹ 上一頁</button>';
          for(var i=1;i<=pages;i++) h+='<button type="button" data-p="'+i+'"'+(i===page?' aria-current="page"':'')+'>'+i+'</button>';
          h+='<button type="button" data-p="'+(page+1)+'"'+(page>=pages?' disabled':'')+'>下一頁 ›</button>';
        }
        pager.innerHTML=h;
      }
      if(scroll&&count) count.scrollIntoView({behavior:'smooth',block:'start'});
    };
    if(pager) pager.addEventListener('click',function(e){
      var b=e.target.closest('button[data-p]'); if(!b||b.disabled) return;
      page=parseInt(b.dataset.p,10); render(true);
    });
    var apply=function(){
      var n=0;
      grid.querySelectorAll('.card-l').forEach(function(c){
        var ok=(!state.area||c.dataset.area===state.area)&&(!state.type||c.dataset.type===state.type)&&(!state.excl||c.dataset.excl===state.excl)&&inRange(parseFloat(c.dataset.price),state.price);
        c.dataset.ok=ok?'1':'0'; if(ok) n++;
      });
      if(count) count.textContent=n?'共 '+n+' 間':'沒有符合的物件，換個條件看看，或直接加 LINE 問我';
      page=1; render(false);
    };
    document.querySelectorAll('.fbtn').forEach(function(b){
      b.addEventListener('click',function(){
        var key=b.dataset.key;
        state[key]=b.dataset.val;
        document.querySelectorAll('.fbtn[data-key="'+key+'"]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});
        apply();
      });
    });

    // 排序：沒有該項數值的（例如土地沒有建坪）一律排在最後，不管升冪降冪
    var cards=[].slice.call(grid.querySelectorAll('.card-l'));
    cards.forEach(function(c,i){ c.dataset.order=i; });
    var sortSel=document.getElementById('listingSort');
    if(sortSel){
      var num=function(c,k){ var v=parseFloat(c.dataset[k]); return isFinite(v)?v:0; };
      sortSel.addEventListener('change',function(){
        var v=sortSel.value, arr=cards.slice();
        if(v){
          var p=v.split('-'), key=p[0], dir=p[1]==='desc'?-1:1;
          arr.sort(function(a,b){
            if(key==='posted'){
              var pa=a.dataset.posted||'', pb=b.dataset.posted||'';
              return pa===pb ? num(a,'order')-num(b,'order') : (pa<pb?-1:1)*dir;
            }
            var va=num(a,key), vb=num(b,key);
            if(!va&&!vb) return num(a,'order')-num(b,'order');
            if(!va) return 1;            // 沒有數值的沉到最後
            if(!vb) return -1;
            return va===vb ? num(a,'order')-num(b,'order') : (va-vb)*dir;
          });
        } else {
          arr.sort(function(a,b){ return num(a,'order')-num(b,'order'); });
        }
        arr.forEach(function(c){ grid.appendChild(c); });
        page=1; render(false);
      });
    }
    apply();   // 一打開就先分頁
  }
})();
