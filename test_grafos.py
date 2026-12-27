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
