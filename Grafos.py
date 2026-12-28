"""Menor caminho em grafos dirigidos, com pesos finitos não negativos."""
from collections import defaultdict
from heapq import heappop, heappush
from itertools import count
from math import inf, isfinite


class MinHeap:
    """A ordem de inserção desempata prioridades iguais."""

    def __init__(self):
        self._queue = []
        self._order = count()

    def insert(self, item, prioridade):
        heappush(self._queue, (prioridade, next(self._order), item))

    def remove(self):
        return heappop(self._queue)[-1]

    def get_length(self):
        return len(self._queue)


class Graph:
    def __init__(self):
        self.graph = defaultdict(list)
        self.vertices = {}

    def addaresta(self, origem, destino, custo):
        if not isfinite(custo) or custo < 0:
            raise ValueError("O custo deve ser finito e não negativo.")
        self.graph[origem].append((destino, custo))
        self.vertices[origem] = origem
        self.vertices[destino] = destino

    def adicionar_vertice(self, vertice):
        """Registra também vértices sem conexões."""
        self.vertices[vertice] = vertice

    def _buscar(self, origem, bloqueados, parar):
        if origem not in self.vertices or any(v not in self.vertices for v in bloqueados):
            raise ValueError("Vértice desconhecido.")
        if origem in bloqueados:
            raise ValueError("A origem está bloqueada.")
        if parar and parar[0] not in self.vertices:
            raise ValueError("Vértice desconhecido.")
        dist = {origem: 0}
        anterior = {}
        pendentes = MinHeap()
        pendentes.insert((origem, 0), 0)
        while pendentes.get_length():
            atual, custo = pendentes.remove()
            if custo != dist[atual]:
                continue
            if parar and atual == parar[0]:
                break
            for vizinho, peso in self.graph.get(atual, ()):
                if vizinho in bloqueados:
                    continue
                novo = custo + peso
                if novo < dist.get(vizinho, inf):
                    dist[vizinho] = novo
                    anterior[vizinho] = atual
                    pendentes.insert((vizinho, novo), novo)
        return dist, anterior

    def distancias(self, origem, bloqueados=()):
        """Um único percurso devolve custos para todos, inclusive isolados."""
        dist, _ = self._buscar(origem, set(bloqueados), ())
        return {v: dist.get(v, inf) for v in self.vertices}

    def caminho(self, origem, destino, bloqueados=()):
        """Devolve (custo, rota). Sem conexão, devolve (inf, [])."""
        dist, anterior = self._buscar(origem, set(bloqueados), (destino,))
        if destino not in dist:
            return inf, []
        rota = [destino]
        while rota[-1] != origem:
            rota.append(anterior[rota[-1]])
        return dist[destino], rota[::-1]

    def dijkstra(self, origem, destino):
        return self.caminho(origem, destino)[0]


def exemplo():
    grafo = Graph()
    for aresta in [(0, 1, 1), (0, 3, 3), (0, 4, 10), (1, 2, 5),
                   (2, 4, 1), (3, 2, 2), (3, 4, 6)]:
        grafo.addaresta(*aresta)
    return grafo


if __name__ == "__main__":
    try:
        inicio = int(input("Origem (0 a 4): "))
        fim = int(input("Destino (0 a 4): "))
        valor, rota = exemplo().caminho(inicio, fim)
        if rota:
            print("Custo:", valor)
            print("Rota:", " → ".join(map(str, rota)))
        else:
            print("Não há caminho entre os vértices.")
    except ValueError as erro:
        raise SystemExit(str(erro))
