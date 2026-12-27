# Dijkstra em Python

Um grafo dirigido com cinco vértices mostra por que uma ligação direta nem sempre é a opção mais barata. De 0 até 4, a aresta direta custa 10. A rota **0 → 3 → 2 → 4** custa 6.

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
