const { test } = require("node:test");
const assert = require("node:assert/strict");
const { run, spec, csv, select } = require("./rotas.js");

test("cenário inicial e exportação do recorte", () => {
  const data=run();
  assert.equal(Object.keys(data.metrics).length,6);
  assert.ok(data.rows.some(row=>typeof row[spec.measure]==="number"));
  const original=structuredClone(data.rows);
  const sorted=select(data.rows,"",0,-1);
  assert.deepEqual(data.rows,original);
  assert.equal(sorted.length,original.length);
  assert.ok(csv(data.cols,sorted).startsWith("\uFEFF"));
  assert.match(csv(["A"],[["=teste"]]), /'=teste/);
  assert.deepEqual(select([["Árvore"],["Lago"]],"arvo"),[["Árvore"]]);
  assert.throws(()=>run(""));
});
test("rota do exemplo e desvio",()=>{
  assert.equal(run().metrics["Custo ao destino"],6);
  const r=run(undefined,{stop:"2"});
  assert.equal(r.metrics["Custo ao destino"],10);
  assert.equal(r.rows.find(x=>x[0]==="4")[3],4);
});
test("peso zero, direção, arestas paralelas e isolamento",()=>{
  const edges="0;1;4\n0;1;0\n1;0;0\n1;4;2\n3";
  assert.equal(run(edges).metrics["Custo ao destino"],2);
  assert.equal(run(edges,{origin:"4",to:"0"}).metrics["Custo ao destino"],"—");
  assert.equal(run(edges,{origin:"4",to:"0",type:"Ida e volta"}).metrics["Custo ao destino"],2);
  assert.throws(()=>run("0;4;-1"));
});
