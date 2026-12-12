(function(){
  var parts=location.pathname.split("/").filter(Boolean);
  var locale=(parts.length?parts[0]:"en").toLowerCase();
  var labels={
    en:{menu:"Menu",close:"Close",products:"Products",oem:"OEM / ODM",factory:"Factory",home:"Home",resources:"Knowledge Center",contact:"Contact",email:"Email inquiry"},
    ja:{menu:"メニュー",close:"閉じる",products:"製品",oem:"OEM / ODM",factory:"工場",home:"ホーム",resources:"知識センター",contact:"お問い合わせ",email:"メールで問い合わせ"},
    ko:{menu:"메뉴",close:"닫기",products:"제품",oem:"OEM / ODM",factory:"공장",home:"홈",resources:"지식 센터",contact:"문의하기",email:"이메일 문의"},
    es:{menu:"Menú",close:"Cerrar",products:"Productos",oem:"OEM / ODM",factory:"Fábrica",home:"Inicio",resources:"Centro de conocimiento",contact:"Contacto",email:"Consulta por email"},
    pt:{menu:"Menu",close:"Fechar",products:"Produtos",oem:"OEM / ODM",factory:"Fábrica",home:"Início",resources:"Centro de conhecimento",contact:"Contacto",email:"Consulta por e-mail"},
    de:{menu:"Menü",close:"Schließen",products:"Produkte",oem:"OEM / ODM",factory:"Fabrik",home:"Startseite",resources:"Wissenszentrum",contact:"Kontakt",email:"E-Mail-Anfrage"},
    ru:{menu:"Меню",close:"Закрыть",products:"Продукты",oem:"OEM / ODM",factory:"Фабрика",home:"Главная",resources:"База знаний",contact:"Контакты",email:"Запрос по email"},
    ar:{menu:"القائمة",close:"إغلاق",products:"المنتجات",oem:"OEM / ODM",factory:"المصنع",home:"الرئيسية",resources:"مركز المعرفة",contact:"اتصل بنا",email:"استفسار بالبريد"},
    "zh-cn":{menu:"菜单",close:"关闭",products:"产品",oem:"OEM / ODM",factory:"工厂",home:"首页",resources:"知识中心",contact:"联系我们",email:"邮件咨询"},
    "zh-tw":{menu:"選單",close:"關閉",products:"產品",oem:"OEM / ODM",factory:"工廠",home:"首頁",resources:"知識中心",contact:"聯絡我們",email:"電子郵件諮詢"}
  };
  var t=labels[locale]||labels.en;
  var header=document.querySelector(".topbar");
  var old=document.querySelector(".mobile-menu-toggle");
  if(old)old.remove();
  var nav=header&&header.querySelector(".desktop-nav");
  if(header&&nav){
    var navItems=[
      {label:t.products,href:"/"+locale+"/products/"},
      {label:t.oem,href:"/"+locale+"/oem-odm/"},
      {label:t.factory,href:"/"+locale+"/factory/"},
      {label:t.resources,href:"/"+locale+"/resources/"}
    ];
    var resourcesAnchor=nav.querySelector('a[href="#resources"],a[data-i18n="navResources"]');
    if(resourcesAnchor)resourcesAnchor.href="/"+locale+"/resources/";
    nav.querySelectorAll('a[href*="#contact"]').forEach(function(a){a.remove();});
    navItems.forEach(function(item){
      var link=nav.querySelector('a[href="'+item.href+'"]');
      if(!link){link=document.createElement("a");link.href=item.href;}
      link.textContent=item.label;
      nav.appendChild(link);
    });
    navItems.forEach(function(item){
      var link=nav.querySelector('a[href="'+item.href+'"]');
      if(link)nav.appendChild(link);
    });
  }
  if(header&&nav){
    var toggle=document.createElement("button");
    toggle.type="button";toggle.className="mobile-menu-toggle";
    toggle.setAttribute("aria-label",t.menu);toggle.setAttribute("aria-expanded","false");
    toggle.innerHTML='<span class="menu-lines" aria-hidden="true"><i></i><i></i><i></i></span>';
    var shade=document.createElement("div");shade.className="mobile-menu-shade";
    var drawer=document.createElement("nav");drawer.className="mobile-menu-drawer";drawer.setAttribute("aria-label",t.menu);
    var top=document.createElement("div");top.className="mobile-drawer-top";
    var heading=document.createElement("strong");heading.textContent=t.menu;
    var close=document.createElement("button");close.type="button";close.className="mobile-drawer-close";close.setAttribute("aria-label",t.close);close.textContent="×";
    top.append(heading,close);drawer.appendChild(top);
    var links=[
      [t.home,"/"+locale+"/"],
      [t.products,"/"+locale+"/products/"],
      [t.oem,"/"+locale+"/oem-odm/"],
      [t.factory,"/"+locale+"/factory/"],[t.resources,"/"+locale+"/resources/"],[t.contact,"/"+locale+"/#contact"]
    ];
    links.forEach(function(item){var a=document.createElement("a");a.href=item[1];a.textContent=item[0];drawer.appendChild(a);});
    function setOpen(open){drawer.classList.toggle("is-open",open);shade.classList.toggle("is-open",open);toggle.setAttribute("aria-expanded",String(open));document.body.classList.toggle("mobile-menu-active",open);}
    toggle.addEventListener("click",function(){setOpen(!drawer.classList.contains("is-open"));});
    close.addEventListener("click",function(){setOpen(false);});
    shade.addEventListener("click",function(){setOpen(false);});
    drawer.querySelectorAll("a").forEach(function(a){a.addEventListener("click",function(){setOpen(false);});});
    header.appendChild(toggle);document.body.append(shade,drawer);
  }
  var email=document.createElement("a");
  email.className="floating-email";
  email.href=location.pathname==="/"+locale+"/"?"#contact":"/"+locale+"/#contact";
  email.setAttribute("aria-label",t.email);email.setAttribute("title",t.email);
  email.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm9 8.1L3.4 7.2v9.7h17.2V7.2L12 13.1Zm0-2.4L19.5 7h-15L12 10.7Z"/></svg><span>'+t.email+'</span>';
  document.body.appendChild(email);
  if(locale==="zh-cn"||locale==="zh-tw"){
    var footer=document.querySelector("footer");
    if(footer){
      var walker=document.createTreeWalker(footer,NodeFilter.SHOW_TEXT);
      var node;
      while((node=walker.nextNode())){
        node.nodeValue=node.nodeValue.replace(/义乌市飞浦星日用品有限公司/g,"").replace(/義烏市飛浦星日用品有限公司/g,"");
      }
    }
  }

  var footer=document.querySelector("footer");
  if(footer&&!footer.querySelector(".footer-social-links")){
    var social=document.createElement("div");
    social.className="footer-social-links";
    var youtube=document.createElement("a");
    youtube.className="footer-youtube-link";
    youtube.href="https://www.youtube.com/@ElectricFoodWasteDisposers";
    youtube.target="_blank";
    youtube.rel="noopener noreferrer";
    youtube.setAttribute("aria-label","YouTube — Electric Food Waste Dryers");
    youtube.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z"/></svg><span>YouTube</span>';
    social.appendChild(youtube);
    var footerBottom=footer.querySelector(".footer-bottom");
    if(footerBottom)footer.insertBefore(social,footerBottom);
    else footer.appendChild(social);
  }


  var footer=document.querySelector("footer");
  if(footer){
    var footerContacts=footer.querySelector(".footer-contact-links");
    if(!footerContacts){
      footerContacts=document.createElement("div");
      footerContacts.className="footer-contact-links";
      footer.appendChild(footerContacts);
    }
    var contactLabels={
      en:["Inquiry form","WhatsApp","Email: zhongyuwang786@gmail.com","Privacy","Terms","Cookie policy"],
      ja:["お問い合わせフォーム","WhatsApp","メール: zhongyuwang786@gmail.com","プライバシー","利用規約","Cookieポリシー"],
      ko:["문의 양식","WhatsApp","이메일: zhongyuwang786@gmail.com","개인정보 처리방침","이용약관","쿠키 정책"],
      es:["Formulario de consulta","WhatsApp","Correo: zhongyuwang786@gmail.com","Privacidad","Términos","Política de cookies"],
      pt:["Formulário de consulta","WhatsApp","E-mail: zhongyuwang786@gmail.com","Privacidade","Termos","Política de cookies"],
      de:["Anfrageformular","WhatsApp","E-Mail: zhongyuwang786@gmail.com","Datenschutz","Nutzungsbedingungen","Cookie-Richtlinie"],
      ru:["Форма запроса","WhatsApp","Эл. почта: zhongyuwang786@gmail.com","Конфиденциальность","Условия","Политика cookies"],
      ar:["نموذج الاستفسار","WhatsApp","البريد الإلكتروني: zhongyuwang786@gmail.com","الخصوصية","الشروط","سياسة ملفات تعريف الارتباط"],
      "zh-cn":["询盘表单","WhatsApp","联系邮箱：zhongyuwang786@gmail.com","隐私政策","使用条款","Cookie 政策"],
      "zh-tw":["詢價表單","WhatsApp","聯絡信箱：zhongyuwang786@gmail.com","隱私權政策","使用條款","Cookie 政策"]
    };
    var labelsForFooter=contactLabels[locale]||contactLabels.en;
    footerContacts.innerHTML='<a href="/'+locale+'/#contact">'+labelsForFooter[0]+'</a> · <a href="https://wa.me/8615820479535" target="_blank" rel="noopener noreferrer">'+labelsForFooter[1]+'</a> · <a href="mailto:zhongyuwang786@gmail.com">'+labelsForFooter[2]+'</a>';
    var bottom=footer.querySelector(".footer-bottom");
    if(!bottom){bottom=document.createElement("div");bottom.className="footer-bottom";footer.appendChild(bottom);}
    bottom.innerHTML='<span>© 2026 Electric Food Waste Dryers</span><span><a href="/'+locale+'/privacy/">'+labelsForFooter[3]+'</a> · <a href="/'+locale+'/terms/">'+labelsForFooter[4]+'</a> · <a href="/'+locale+'/cookies/">'+labelsForFooter[5]+'</a></span>';
    var walker=document.createTreeWalker(footer,NodeFilter.SHOW_TEXT);
    var node;
    while((node=walker.nextNode())){
      node.nodeValue=node.nodeValue.replace(/义乌市飞浦星日用品有限公司/g,"").replace(/義烏市飛浦星日用品有限公司/g,"");
    }
  }

})();