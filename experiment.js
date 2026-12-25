// Standalone teaching experiment. Only the fixed arithmetic functions below run.
"use strict";
function experiment(edit = text => text) {
  const domain = Array.from({length:101}, (_,i)=>i);
  const {floor, ceil, min, max} = Math;
  // Each rule defines an oracle, six examples, two additional probes and six candidates.
  const rules = {
    F: ["Fee", x=>x<3?5*x:15, [0,1,2,3,4,8], [12,13], [
      ["Cap total", x=>min(15,5*x)],
      ["Branch at three", x=>x>=3?15:5*x],
      ["Cap at twenty", x=>min(20,5*x)],
      ["Flat fee", x=>15],
      ["Cap expires after twelve", x=>x>12?5*x:min(15,5*x)],
      ["Ten-item waiver", x=>x===10?0:min(15,5*x)]
    ]],
    S: ["Shipping", x=>x>=1&&x<=49?8:0, [0,1,25,49,50,51], [75,100], [
      ["Zero and cutoff", x=>!x||x>=50?0:8],
      ["Closed interval", x=>8*Number(x>=1&&x<=49)],
      ["Charge at fifty", x=>x&&x<=50?8:0],
      ["Charge empty order", x=>x<50?8:0],
      ["Freight above 75", x=>x>75||x>0&&x<50?8:0],
      ["Expired promotion", x=>x>0&&x<50&&(x<10||x>=20)?8:0]
    ]],
    P: ["Vehicles", x=>floor((x+5)/6), [0,1,6,7,8,12], [13,18], [
      ["Round up", x=>ceil(x/6)],
      ["Count partial load", x=>floor(x/6)+Number(x%6!==0)],
      ["Drop partial loads", x=>floor(x/6)],
      ["Extra at multiples", x=>floor(x/6)+1],
      ["Two-vehicle limit", x=>min(2,ceil(x/6))],
      ["Ignore five remaining", x=>x%6===5?floor(x/6):ceil(x/6)]
    ]],
    D: ["Discount", x=>floor((17*x+10)/20), [0,10,11,20,30,100], [4,9], [
      ["Round cents", x=>floor((85*x+50)/100)],
      ["Deduct with ties down", x=>x-floor((15*x+49)/100)],
      ["Always round down", x=>floor(85*x/100)],
      ["Round the deduction", x=>x-floor((15*x+50)/100)],
      ["Round five cents early", x=>floor((85*x+55)/100)],
      ["Minimum purchase", x=>x<10?x:floor((85*x+50)/100)]
    ]],
    O: ["Overtime", x=>x<=40?20*x:800+30*(x-40), [0,1,39,40,41,45], [49,60], [
      ["Split regular hours", x=>20*min(40,x)+30*max(0,x-40)],
      ["Add premium", x=>20*x+10*max(0,x-40)],
      ["Wrong premium", x=>20*x+5*max(0,x-40)],
      ["Reprice whole week", x=>x*(x>40?30:20)],
      ["Cap premium at eight hours", x=>20*x+10*min(8,max(0,x-40))],
      ["Stale pay band", x=>20*x+(x>=50&&x<60?5:10)*max(0,x-40)]
    ]]
  };
  // Small replacement mutation library. Vary a threshold or an arithmetic constant.
  const variants = {
    F:[10,20,25].map(k=>x=>min(k,5*x)),
    S:[48,49,51].map(k=>x=>x>0&&x<k?8:0),
    P:[5,7,8].map(k=>x=>ceil(x/k)),
    D:[40,45,55].map(k=>x=>floor((85*x+k)/100)),
    O:[8,9,11].map(k=>x=>20*x+k*max(0,x-40))
  };
  const rows=[], probes={};
  for (const [key,[rule,ref,b,extra,cases]] of Object.entries(rules)) {
    const c=b.concat(extra);
    const differs=(fn,x)=>fn(x)!==ref(x);
    const faulty=cases.map(pair=>pair[1]).filter(fn=>domain.some(x=>differs(fn,x)));
    function extend(removeOverlap) {
      const inputs=c.slice();
      for (const mutant of variants[key]) {
        if (removeOverlap && faulty.some(fn=>domain.every(x=>fn(x)===mutant(x)))) continue;
        if (inputs.some(x=>differs(mutant,x))) continue;
        const witness=domain.find(x=>differs(mutant,x));
        if (witness!==undefined) inputs.push(witness);
      }
      return inputs;
    }
    const d=extend(false), clean=extend(true);
    probes[key]={examples:b, extra, added:d.slice(8), filtered:clean.slice(8)};
    cases.forEach(([label,fn],i)=>{
      const id=key+(i+1), wrong=domain.filter(x=>differs(fn,x));
      const approved=fn.toString(), submitted=edit(approved);
      const fails=xs=>xs.some(x=>differs(fn,x));
      const reject=[approved!==submitted,fails(b),fails(c),fails(d),fails(clean),fails(domain)];
      const first=wrong.length?[wrong[0],ref(wrong[0]),fn(wrong[0])]:null;
      rows.push({id,rule,label,wrong:wrong.length,first,reject,
        fixedRejected:approved!==cases[0][1].toString()});
    });
  }
  const methods=['Same approved text','Six examples','Examples + two probes','Mutation-guided','Overlaps removed','All 101 inputs'];
  const totals=methods.map((method,i)=>({method,
    caught:rows.filter(r=>r.wrong&&r.reject[i]).length,
    blocked:rows.filter(r=>!r.wrong&&r.reject[i]).length}));
  return {rows,totals,probes};
}
if (typeof module!=='undefined' && module.exports) {
  module.exports=experiment;
  if (require.main===module) {
    const data=experiment();
    if(process.argv.includes('--json')) console.log(JSON.stringify(data,null,2));
    else {
      console.table(data.totals);
      console.table(data.rows.map(r=>({id:r.id,case:r.label,errors:r.wrong,
        rejects:r.reject.map((v,i)=>v?'ABCDRE'[i]:'-').join('')})));
      console.log('R = overlaps removed, E = exhaustive. Run node check.js to verify.');
    }
  }
}
