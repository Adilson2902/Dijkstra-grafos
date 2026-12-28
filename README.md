# Dijkstra em Python

Um grafo dirigido com cinco vértices mostra por que uma ligação direta nem sempre é a opção mais barata. De 0 até 4, a aresta direta custa 10. A rota **0 → 3 → 2 → 4** custa 6.

## Simular bloqueios em Python

Use `exemplo().distancias(0)` para obter todos os custos em uma única busca. A chamada `exemplo().caminho(0, 4, bloqueados=[3])` produz o desvio de custo 7 via 1 e 2 sem modificar o grafo. Destinos bloqueados ou isolados têm custo infinito. É possível incluir pontos isolados com `adicionar_vertice`. Bloquear a origem ou informar um vértice desconhecido gera `ValueError`.

## Executar

O exemplo usa apenas a biblioteca padrão do Python 3.

```sh
python3 Grafos.py
python3 -m unittest -v
```

Experimente a origem 0 e o destino 4. Em seguida, inverta os vértices. Como as arestas têm direção, não há caminho de volta.

## Usar como módulo

```python
from Grafos import Graph

g = Graph()
g.addaresta("A", "B", 2)
g.addaresta("B", "C", 3)
print(g.caminho("A", "C"))  # (5, ['A', 'B', 'C'])
print(g.dijkstra("A", "C"))  # 5
```

A fila de prioridade visita o menor custo conhecido e descarta entradas desatualizadas. O mapa de predecessores reconstrói uma rota mínima. Vértices desconhecidos e pesos negativos ou não finitos geram `ValueError`. Para um destino conhecido mas inacessível, o custo é infinito e a rota é vazia.

Os [testes](test_grafos.py) incluem ciclos com peso zero, rotas sem retorno e caminhos alternativos.

## Rotas de menor custo

Calcule a rota de uma origem a todos os destinos. Bloqueie um vértice e veja quais viagens ficam mais caras ou impossíveis.

Baixe o repositório e abra [o painel local](rotas/index.html) no navegador. O exemplo já vem preenchido. Uma ligação por linha, como 0;3;2 para origem, destino e custo. Para registrar um vértice isolado, use apenas o nome. Use **Fixar referência**, altere os parâmetros e clique em **Analisar** para comparar os indicadores.

Até 500 ligações e 200 vértices. Custos não negativos com até duas casas decimais. A rota exibida corresponde à primeira encontrada no empate. O bloqueio preserva a análise original para comparação. A análise roda localmente e não altera a aplicação. Use dados fictícios. O CSV respeita a busca e a ordenação. O JSON inclui toda a entrada e os parâmetros.

Para testar o cálculo com Node.js 18 ou superior, execute `node --test rotas/rotas.test.cjs`.
