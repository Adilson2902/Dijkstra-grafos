import math
import unittest
from Grafos import Graph, exemplo


class TestCaminhos(unittest.TestCase):
    def test_melhora_o_caminho_direto(self):
        self.assertEqual(exemplo().caminho(0, 4), (6, [0, 3, 2, 4]))

    def test_sem_retorno(self):
        self.assertEqual(exemplo().caminho(4, 0), (math.inf, []))

    def test_mesmo_vertice(self):
        self.assertEqual(exemplo().caminho(2, 2), (0, [2]))

    def test_ciclo_de_custo_zero(self):
        g = Graph()
        g.addaresta("A", "B", 0)
        g.addaresta("B", "A", 0)
        g.addaresta("B", "C", 5)
        self.assertEqual(g.dijkstra("A", "C"), 5)

    def test_peso_invalido(self):
        for peso in [-1, math.inf, math.nan]:
            with self.assertRaises(ValueError):
                Graph().addaresta(0, 1, peso)

    def test_vertice_invalido(self):
        with self.assertRaises(ValueError):
            exemplo().dijkstra(0, 8)

    def test_desvio_sem_alterar_grafo(self):
        g = exemplo()
        g.adicionar_vertice(5)
        self.assertEqual(g.distancias(0), {0:0, 1:1, 2:5, 3:3, 4:6, 5:math.inf})
        self.assertEqual(g.caminho(0, 4, [3]), (7, [0, 1, 2, 4]))
        self.assertEqual(g.caminho(0, 4, [4]), (math.inf, []))
        self.assertEqual(g.caminho(0, 4)[0], 6)
        for vetados in [[0], [999]]:
            with self.assertRaises(ValueError):
                g.distancias(0, vetados)

    def test_todos_os_destinos(self):
        g = exemplo()
        g.addaresta(0, None, 1)
        for origem in g.vertices:
            custos = g.distancias(origem)
            for destino in g.vertices:
                self.assertEqual(custos[destino], g.dijkstra(origem, destino))
