// Núcleo independente para uso local no navegador ou Node.js.
"use strict";
const laboratorio = (() => {
  const spec = {
    "id": "rotas",
    "example": "0;1;5\n0;3;2\n0;4;10\n1;2;4\n3;2;1\n2;4;3\n4;2;4\n5",
    "params": [
      [
        "origin",
        "Origem",
        "0"
      ],
      [
        "to",
        "Destino",
        "4"
      ],
      [
        "stop",
        "Bloquear vértice",
        ""
      ],
      [
        "type",
        "Sentido",
        "Dirigido",
        [
          "Dirigido",
          "Ida e volta"
        ]
      ],
      [
        "budget",
        "Custo máximo",
        8,
        0,
        100000000.0,
        0.01
      ]
    ],
    "measure": 1,
    "max": 200000
  };
  function check(ok, message) {
    if (!ok) throw new Error(message);
  }
  const round = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const fold = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  function number(x, min=-1e9, max=1e9, integer=false) {
    const text=String(x).trim().replace(",",".");
    const n=Number(text);
    check(/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text) && n>=min && n<=max && (!integer || Number.isInteger(n)),
      "Informe "+(integer?"um inteiro":"um número")+" de "+min+" a "+max+".");
    return n;
  }
  function lines(input, limit=500) {
    const rows=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    check(rows.length && rows.length<=limit, "Informe de 1 a "+limit+" linhas não vazias.");
    return rows;
  }
  function fields(line,n,i) {
    const parts=line.split(";").map(x=>x.trim());
    check(parts.length===n && parts.every(Boolean),"Confira os "+n+" campos da linha "+(i+1)+".");
    return parts;
  }

  function compute(input, p) {
    const edges=new Map();
    function vertex(v) { check(v&&v.length<=60,"Use nomes de 1 a 60 caracteres."); if(!edges.has(v)) edges.set(v,new Map()); }
    function edge(a,b,c) { edges.get(a).set(b,Math.min(c,edges.get(a).get(b)??Infinity)); }
    lines(input).forEach((line,i)=>{
      if(!line.includes(";")) return vertex(line);
      const [a,b,s]=fields(line,3,i);
      check(/^\d+([.,]\d{1,2})?$/.test(s),"Peso inválido na ligação "+(i+1)+".");
      const c=Math.round(number(s,0,1e6)*100);
      vertex(a);vertex(b);edge(a,b,c);
      if(p.type==="Ida e volta") edge(b,a,c);
    });
    check(edges.size<=200,"Use até 200 vértices.");
    check(edges.has(p.origin)&&edges.has(p.to),"Informe origem e destino existentes.");
    check(!p.stop||edges.has(p.stop)&&p.stop!==p.origin,"Bloqueie um vértice existente diferente da origem.");
    function dijkstra(stop) {
      const dist=new Map([[p.origin,0]]), prev=new Map(), visited=new Map();
      while(true) {
        let node, best=Infinity;
        for(const [v,d] of dist) if(!visited.has(v)&&d<best) {node=v;best=d;}
        if(node===undefined) break;
        visited.set(node,visited.size+1);
        for(const [next,w] of edges.get(node)) {
          if(next===stop||visited.has(next)) continue;
          if(best+w<(dist.get(next)??Infinity)) {dist.set(next,best+w);prev.set(next,node);}
        }
      }
      return {dist,prev,visited};
    }
    const original=dijkstra(""), now=p.stop?dijkstra(p.stop):original;
    function route(v) {
      const path=[];
      while(v!==undefined) {path.unshift(v);v=now.prev.get(v);}
      return path;
    }
    const rows=[...edges.keys()].map(v=>{
      const before=original.dist.get(v), curr=now.dist.get(v);
      const path=curr===undefined?[]:route(v);
      return [v,curr===undefined?"—":curr/100,before===undefined?"—":before/100,curr===undefined?"—":(curr-before)/100,
        path.length?path.length-1:"—",now.visited.get(v)??"—",v===p.stop?"Bloqueado":!path.length?"Inacessível":
        curr<=Math.round(p.budget*100)?"Cabe":"Excede",path.join(" → ")||"—"];
    });
    const dest=rows.find(x=>x[0]===p.to);
    return {metrics:{"Custo ao destino":dest[1],"Saltos":dest[4],"Vértices":edges.size,"Alcançáveis":now.dist.size,
      "Perdidos":original.dist.size-now.dist.size,"Dentro do limite":rows.filter(x=>x[6]==="Cabe").length},
      cols:["Destino","Custo","Original","Aumento","Saltos","Visita","Estado","Caminho"],rows,
      note:"Destino "+p.to+" · "+dest[6]+". "+dest[7]+". As contagens incluem a origem com custo zero."};
  }

  function run(input=spec.example, options={}) {
    check(typeof input==="string" && input.trim().length>0 && input.length<=spec.max,
      "Informe dados de entrada dentro do limite indicado.");
    const p={};
    for (const [key,label,value,lo,hi,step] of spec.params) {
      const raw=options[key] ?? value;
      if (Array.isArray(lo)) {
        check(lo.includes(raw),"Escolha uma opção para "+label+".");
        p[key]=raw;
      } else if (typeof value==="number") {
        p[key]=number(raw,lo,hi,step===1);
      } else {
        p[key]=String(raw).trim();
        check(p[key].length<=100,"Reduza o campo "+label+".");
      }
    }
    const output=compute(input.trim(),p);
    check(output.rows.length && output.rows.length<=5000,"A análise deve produzir de 1 a 5000 linhas.");
    check(output.rows.every(row=>row.length===output.cols.length),"A tabela tem dimensões inconsistentes.");
    check([...Object.values(output.metrics), ...output.rows.flat()].every(v=>typeof v!=="number" || Number.isFinite(v)),
      "Os valores ultrapassaram a precisão disponível.");
    return output;
  }
  function csv(cols,rows) {
    const cell=v=>{
      let s=String(v);
      if(typeof v==="string" && /^[\s\uFEFF]*[=+@-]/u.test(s)) s="'"+s;
      return '"'+s.replaceAll('"','""')+'"';
    };
    return "\uFEFF"+[cols,...rows].map(row=>row.map(cell).join(";")).join("\r\n");
  }
  function select(rows,term="",column=-1,direction=1) {
    const wanted=fold(term.trim());
    const filtered=rows.filter(row=>row.some(value=>fold(value).includes(wanted)));
    if(column>=0) filtered.sort((a,b)=>direction * (typeof a[column]==="number" && typeof b[column]==="number"
      ? a[column]-b[column] : String(a[column]).localeCompare(String(b[column]),"pt-BR",{numeric:true})));
    return filtered;
  }
  return {spec,run,csv,select};
})();
if (typeof module !== "undefined") module.exports=laboratorio;
