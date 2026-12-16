const $ = id => document.getElementById(id);
let pending;
async function api(data){
 const response=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data)});
 const result=await response.json();
 if(!response.ok && !result.row) throw Error(result.error || 'حدث خطأ');
 return result;
}
function message(text){$('msg').textContent=text;}
function showSearch(){$('login').hidden=true;$('search').hidden=false;}
function render(rows){
 $('results').replaceChildren();
 if(!rows.length){message('لا توجد نتائج مطابقة');return;}
 for(const card of rows){
  const article=document.createElement('article');
  for(const [title,key] of [['الاسم','name'],['الرقم القومي','national'],['رقم الكارت','serial'],['الكلية','faculty'],['رقم العضوية','student'],['رقم الهاتف','phone']]){
   const paragraph=document.createElement('p');const strong=document.createElement('b');strong.textContent=title+' : ';paragraph.append(strong,document.createTextNode(String(card[key]??'—')));article.append(paragraph);
  }
  if(card.delivered_at){
   const paragraph=document.createElement('p');paragraph.textContent='سبق التسليم بواسطة '+card.delivered_by+' بتاريخ '+new Date(card.delivered_at).toLocaleString('ar-EG',{timeZone:'Africa/Cairo'});article.append(paragraph);
  } else {
   const button=document.createElement('button');button.textContent='تسجيل تسليم الكارت';button.onclick=()=>{pending=card.id;$('confirm').showModal()};article.append(button);
  }
  $('results').append(article);
 }
}
$('lf').onsubmit=async event=>{
 event.preventDefault();
 try{await api({action:'login',username:$('user').value,password:$('pass').value});$('pass').value='';message('');showSearch();}
 catch(error){message(error.message);}
};
function validate(){
 const kind=$('type').value;
 $('value').maxLength=kind==='serial'?4:kind==='national'?14:9;
 $('value').pattern=kind==='serial'?'[0-9]{1,4}':kind==='national'?'[0-9]{14}':'[0-9]{9}';
 $('value').value='';
}
$('type').onchange=validate;validate();
$('sf').onsubmit=async event=>{
 event.preventDefault();message('');$('results').replaceChildren();
 try{const result=await api({action:'search',type:$('type').value,value:$('value').value});render(result.rows);if(result.more)message('يوجد أكثر من 100 نتيجة. استخدم الرقم القومي أو رقم العضوية.');}
 catch(error){message(error.message);}
};
$('no').onclick=()=>$('confirm').close();
$('yes').onclick=async()=>{
 $('yes').disabled=true;
 try{const result=await api({action:'deliver',id:pending});$('confirm').close();render([result.row]);message(result.error||'تم تسجيل التسليم بنجاح');}
 catch(error){$('confirm').close();message(error.message);}
 finally{$('yes').disabled=false;}
};
$('logout').onclick=async()=>{try{await api({action:'logout'});location.reload();}catch(error){message(error.message)}};
