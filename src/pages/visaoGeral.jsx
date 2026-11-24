import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import SideBarra from "../components/sideBarra"
import "../styles/visaoGeral.scss"

const API_URL = "https://hotcroods.onrender.com"
const ESTOQUE_MINIMO = 5

const pedidos = [
  { id: "#001", cliente: "João Pedro", itens: "Mousse de Limão, coxinha de frango", total: 14 },
  { id: "#002", cliente: "Lucas", itens: "Coca-Cola", total: 5 },
  { id: "#003", cliente: "Leonardo", itens: "Esfirra de carne, Coca-Cola", total: 15 },
  { id: "#004", cliente: "Fabricio", itens: "Pepsi", total: 8 },
]

const vendasPorHora = [
  { hora: "7h", valor: 30 },
  { hora: "8h", valor: 55 },
  { hora: "9h", valor: 100 },
  { hora: "10h", valor: 60 },
  { hora: "11h", valor: 40 },
  { hora: "12h", valor: 72 },
]

const moeda = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export default function VisaoGeral() {
  const maiorValor = Math.max(...vendasPorHora.map((v) => v.valor))

  const [alertas, setAlertas] = useState([])
  const [carregandoAlertas, setCarregandoAlertas] = useState(true)
  const [erroAlertas, setErroAlertas] = useState("")

  // GET /produto: pega só os produtos com estoque <= 5
  useEffect(() => {
    async function carregarAlertas() {
      try {
        const resposta = await fetch(`${API_URL}/produto`)
        const produtos = await resposta.json()

        const baixos = produtos
          .filter((p) => Number(p.quantidade) <= ESTOQUE_MINIMO)
          .sort((a, b) => a.quantidade - b.quantidade)

        setAlertas(baixos)
      } catch {
        setErroAlertas("Não foi possível carregar o estoque")
      } finally {
        setCarregandoAlertas(false)
      }
    }

    carregarAlertas()
  }, [])

  return (
    <section className="geral-container">
      <SideBarra />

      <div className="geral-body">
        <h1 className="geral-titulo">Visão geral</h1>
        <div className="geral-resumo">
          <div className="geral-card-resumo">
            <span>Vendas de Hoje</span>
            <strong>R$ 2.154,36</strong>
          </div>
          <div className="geral-card-resumo">
            <span>Pedidos</span>
            <strong>142</strong>
          </div>
          <div className="geral-card-resumo">
            <span>Ticket Médio</span>
            <strong>R$ 14,80</strong>
          </div>
          <div className="geral-card-resumo fila">
            <span>Na fila</span>
            <strong>4</strong>
          </div>
        </div>

        <div className="geral-conteudo">
          <div className="geral-card geral-pedidos">
            <h2>Pedidos em andamento</h2>

            <div className="pedidos-linha pedidos-cabecalho">
              <span>ID do pedido</span>
              <span>Cliente</span>
              <span>Itens</span>
              <span>Total</span>
            </div>

            {pedidos.map((p) => (
              <div className="pedidos-linha" key={p.id}>
                <span>{p.id}</span>
                <span>{p.cliente}</span>
                <span className="pedido-itens">{p.itens}</span>
                <span>{moeda(p.total)}</span>
              </div>
            ))}
          </div>

          {/* COLUNA DIREITA */}
          <div className="geral-coluna">
            <div className="geral-card geral-vendas">
              <h2>Vendas por hora</h2>

              <div className="grafico">
                {vendasPorHora.map((v) => (
                  <div className="grafico-coluna" key={v.hora}>
                    <div className="grafico-area">
                      <div
                        className={`grafico-barra ${v.valor === maiorValor ? "destaque" : ""}`}
                        style={{ height: `${(v.valor / maiorValor) * 100}%` }}
                      />
                    </div>
                    <span>{v.hora}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="geral-card geral-alertas">
              <h2>Alertas de estoque</h2>

              {carregandoAlertas && <p className="tabela-aviso">Carregando...</p>}
              {erroAlertas && <p className="erro">{erroAlertas}</p>}
              {!carregandoAlertas && !erroAlertas && alertas.length === 0 && (
                <p className="tabela-aviso">Nenhum produto com estoque baixo.</p>
              )}

              <ul>
                {alertas.map((a) => (
                  <li key={a.id}>
                    <span>{a.nome}</span>
                    <span className="badge">{a.quantidade} un.</span>
                  </li>
                ))}
              </ul>

              <Link to="/cardapio" className="btn-estoque">
                Ver estoque completo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}