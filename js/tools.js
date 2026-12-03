(function(){
  function v(id){var e=document.getElementById(id);if(!e){return 0;}var n=parseFloat(e.value);return isNaN(n)?0:n;}
  function fmt(n,d){return n.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});}
  function rate(){
    var s=document.getElementById('rate-block');if(!s){return 0;}
    var r=s.value==='custom'?v('rate-custom'):parseFloat(s.value);
    var ww=document.getElementById('add-ww');if(ww&&ww.checked){r+=8.86;}
    return r;
  }
  var sel=document.getElementById('rate-block');
  if(sel){sel.addEventListener('change',function(){var w=document.querySelector('[data-custom-wrap]');if(w){if(sel.value==='custom'){w.removeAttribute('hidden');}else{w.setAttribute('hidden','');}}});}
  var out=document.getElementById('out');
  function show(cls,html){if(out){out.className='tool-out '+cls;out.innerHTML=html;}}
  var call=' <a href="tel:+13035523896">Call (303) 552-3896</a>.';
  var run={
    meter:function(){
      var a=v('r1'),b=v('r2'),h=v('hrs')+v('mins')/60;
      if(!h||!a||!b){show('warn','Enter both readings and the time between them.');return;}
      var g=b-a;if(g<0){show('warn','The second reading should be higher than the first.');return;}
      if(g===0){show('ok','<strong>No water moved.</strong> No leak showed up during this test. A slow leak can still hide in a short test, so try overnight if the bill stays high.');return;}
      var gph=g/h,mo=gph*24*30.4,r=rate(),cost=mo/1000*r;
      show('bad','<strong>About '+fmt(gph,2)+' gallons per hour went through the meter.</strong> That is roughly '+fmt(mo,0)+' gallons a month, or about $'+fmt(cost,2)+' a month at the rate you picked (estimate only, check your own bill). Do the toilet dye test, then close the main and test again to see if the leak is inside or outside.'+call);
    },
    cost:function(){
      var drips=v('drips-input')*Math.max(v('fixture-count'),v('drips-input')?1:0);
      var dripGal=drips*60*24*30.4/15140;
      var toilet=v('toilet-gpd')*30.4,trick=v('trickle-gph')*24*30.4,irr=v('irrig-gph')*v('irrig-hrs')*4.35;
      var tot=dripGal+toilet+trick+irr;
      if(!tot){show('warn','Enter at least one leak.');return;}
      var r=rate(),cost=tot/1000*r;
      show(tot>3000?'bad':'warn','<strong>About '+fmt(tot,0)+' gallons a month.</strong> At the rate you picked that is about $'+fmt(cost,2)+' a month and $'+fmt(cost*12,2)+' a year (estimate only, check your own bill).<br>Drips '+fmt(dripGal,0)+' gal, toilet '+fmt(toilet,0)+' gal, steady leak '+fmt(trick,0)+' gal, irrigation '+fmt(irr,0)+' gal.'+(trick>0?' A steady leak with fixtures off is worth finding.'+call:''));
    },
    slab:function(){
      var s=0,n=0;document.querySelectorAll('.tool-checks input[data-w]').forEach(function(c){if(c.checked){s+=parseInt(c.getAttribute('data-w'),10);n++;}});
      if(!n){show('warn','Select at least one sign.');return;}
      if(s>=6){show('bad','<strong>Strong signs of a leak under the slab.</strong> Run the meter test now. If the meter moves or the floor is wet, close the main shutoff.'+call);}
      else if(s>=3){show('warn','<strong>Some signs point under the floor.</strong> Run the water meter test overnight to confirm before anything is opened.'+call);}
      else{show('ok','<strong>Weak signs so far.</strong> These have other common causes. Watch the meter and the bill for a few weeks.');}
    },
    tub:function(){
      var b=v('container-drop'),t=v('tub-drop');
      if(!t&&!b){show('warn','Enter both water drops in inches.');return;}
      var extra=t-b;
      if(extra<=0.125){show('ok','<strong>No leak shown.</strong> The tub lost about the same as the bucket, which is evaporation. Repeat the test if the level keeps falling.');return;}
      var msg='<strong>The tub lost '+fmt(extra,2)+' inches more than the bucket in a day.</strong> That extra is a leak.';
      var g=v('custom-gal'),d=v('tub-depth');
      if(g&&d){msg+=' At your tub size that is roughly '+fmt(g/d*extra,0)+' gallons a day.';}
      show('bad',msg+' Run the test again with the pump off to narrow it down.'+call);
    },
    freeze:function(){
      var e=document.getElementById('temp-input');if(!e||e.value===''){show('warn','Enter tonight\'s forecast low.');return;}
      var t=v('temp-input'),h=v('hours-input'),loc=parseInt(document.getElementById('pipe-loc').value,10),w=v('wind-input');
      var lvl=0;if(t<=20){lvl=2;}else if(t<32){lvl=h>=12?2:1;}
      if(loc===0){lvl=Math.max(0,lvl-1);}if(loc===2&&lvl>0&&w>=15){lvl=Math.min(3,lvl+1);}
      if(loc===2&&t<=20){lvl=3;}
      var m=['<strong>Low risk.</strong> Normal winter care is enough tonight.','<strong>Some risk.</strong> Open cabinet doors on outside walls and disconnect hoses.','<strong>High risk.</strong> Trickle a faucet on an outside wall, open cabinets and keep the heat on.','<strong>Very high risk.</strong> Exposed pipes in this cold freeze readily. Trickle faucets, open cabinets, and know where your main shutoff is.'];
      show(lvl>=2?'bad':lvl===1?'warn':'ok',m[lvl]+' If a pipe bursts, close the main shutoff first.'+call);
    }
  };
  document.querySelectorAll('[data-run]').forEach(function(b){b.addEventListener('click',function(){run[b.getAttribute('data-run')]();});});
})();
