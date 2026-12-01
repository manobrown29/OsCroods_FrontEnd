import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import SideBarra from "../components/sideBarra"
import "../styles/visaoGeral.scss"

const API_URL = "https://hotcroods.onrender.com"
const ESTOQUE_MINIMO = 5
const ATUALIZAR_A_CADA = 30000
const STATUS_FINALIZADOS = ["ENTREGUE", "FINALIZADO", "CANCELADO"]

const DIAS = ["DOMINGO", "SEGUNDA", "TERCA", "QUARTA", "QUINTA", "SEXTA", "SABADO"]
const DIAS_EN = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"]
const ROTULOS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"]
const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0]

const moeda = (v) =>
  Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const formatarId = (id) => `#${String(id).padStart(3, "0")}`

function lerDia(valor) {
  if (typeof valor === "number") return valor % 7

  if (typeof valor !== "string" || !valor.trim()) return null
  if (/^\d+$/.test(valor.trim())) return Number(valor) % 7

  const nome = valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toUpperCase()
    .trim()
    .split(/[-_ ]/)[0]

  const indice = DIAS.indexOf(nome) !== -1 ? DIAS.indexOf(nome) : DIAS_EN.indexOf(nome)
  return indice !== -1 ? indice : null
}

async function buscar(caminho) {
  const resposta = await fetch(`${API_URL}${caminho}`)
  if (!resposta.ok) throw new Error(`Erro em ${caminho}`)
  return resposta.json()
}

function montarPedidos(pedidos, produtos, usuarios) {
  const precoPorNome = new Map(produtos.map((p) => [p.nome, Number(p.valor)]))
  const nomePorId = new Map(usuarios.map((u) => [u.id, u.nome]))

  return pedidos.map((p) => {
    const itens = p.produtos ?? []
    const usuarioId = p.usuarioID ?? p.usuarioId

    return {
      id: p.id,
      cliente: nomePorId.get(usuarioId) ?? `Usuário ${usuarioId}`,
      itens: itens
        .map((i) => (Number(i.quantidade) > 1 ? `${i.quantidade}x ${i.nome}` : i.nome))
        .join(", "),
      total: itens.reduce(
        (soma, i) => soma + (precoPorNome.get(i.nome) ?? 0) * Number(i.quantidade),
        0
      ),
      dia: lerDia(p.dia),
      status: p.status ?? null,
    }
  })
}

function agruparPorDia(pedidos) {
  const totais = {}
  pedidos.forEach((p) => {
    if (p.dia === null) return
    totais[p.dia] = (totais[p.dia] ?? 0) + p.total
  })

  return ORDEM_SEMANA.map((d) => ({ dia: d, rotulo: ROTULOS[d], valor: totais[d] ?? 0 }))
}

export default function VisaoGeral() {
  const [produtos, setProdutos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")

  useEffect(() => {
    let ativo = true

    async function carregar() {
      try {
        const [listaPedidos, listaProdutos, listaUsuarios] = await Promise.all([
          buscar("/pedido"),
          buscar("/produto"),
          buscar("/usuario"),
        ])
        if (!ativo) return
        setProdutos(listaProdutos)
        setPedidos(montarPedidos(listaPedidos, listaProdutos, listaUsuarios))
        setErro("")
      } catch {
        if (ativo) setErro("Não foi possível carregar os dados do servidor")
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregar()
    const timer = setInterval(carregar, ATUALIZAR_A_CADA)
    return () => {
      ativo = false
      clearInterval(timer)
    }
  }, [])

  const hoje = new Date().getDay()
  const temDia = pedidos.some((p) => p.dia !== null)
  const pedidosHoje = temDia ? pedidos.filter((p) => p.dia === hoje) : pedidos

  const vendasHoje = pedidosHoje.reduce((soma, p) => soma + p.total, 0)
  const qtdPedidos = pedidosHoje.length
  const ticketMedio = qtdPedidos ? vendasHoje / qtdPedidos : 0

  const emAndamento = pedidosHoje
    .filter((p) => !STATUS_FINALIZADOS.includes(p.status))
    .sort((a, b) => a.id - b.id)

  const vendasPorDia = temDia ? agruparPorDia(pedidos) : []
  const maiorValor = Math.max(1, ...vendasPorDia.map((v) => v.valor))

  const alertas = produtos
    .filter((p) => Number(p.quantidade) <= ESTOQUE_MINIMO)
    .sort((a, b) => a.quantidade - b.quantidade)

  const valorCard = (texto) => (carregando ? "—" : texto)

  return (
    <section className="geral-container">
      <SideBarra />

      <div className="geral-body">
        <h1 className="geral-titulo">Visão geral</h1>

        {erro && <p className="erro">{erro}</p>}

        <div className="geral-resumo">
          <div className="geral-card-resumo">
            <span>{temDia || carregando ? "Vendas de Hoje" : "Vendas"}</span>
            <strong>{valorCard(moeda(vendasHoje))}</strong>
          </div>
          <div className="geral-card-resumo">
            <span>Pedidos</span>
            <strong>{valorCard(qtdPedidos)}</strong>
          </div>
          <div className="geral-card-resumo">
            <span>Ticket Médio</span>
            <strong>{valorCard(moeda(ticketMedio))}</strong>
          </div>
          <div className="geral-card-resumo fila">
            <span>Na fila</span>
            <strong>{valorCard(emAndamento.length)}</strong>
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

            {carregando && <p className="tabela-aviso">Carregando pedidos...</p>}
            {!carregando && emAndamento.length === 0 && (
              <p className="tabela-aviso">Nenhum pedido em andamento.</p>
            )}

            {emAndamento.map((p) => (
              <div className="pedidos-linha" key={p.id}>
                <span>{formatarId(p.id)}</span>
                <span>{p.cliente}</span>
                <span className="pedido-itens" title={p.itens}>
                  {p.itens}
                </span>
                <span>{moeda(p.total)}</span>
              </div>
            ))}
          </div>

          <div className="geral-coluna">
            <div className="geral-card geral-vendas">
              <h2>Vendas por dia</h2>

              {carregando && <p className="tabela-aviso">Carregando...</p>}
              {!carregando && !temDia && (
                <p className="tabela-aviso">Os pedidos ainda não têm o dia registrado na API.</p>
              )}

              {vendasPorDia.length > 0 && (
                <div className="grafico">
                  {vendasPorDia.map((v) => (
                    <div className="grafico-coluna" key={v.dia} title={moeda(v.valor)}>
                      <div className="grafico-area">
                        <div
                          className={`grafico-barra ${
                            v.valor > 0 && v.valor === maiorValor ? "destaque" : ""
                          }`}
                          style={{ height: `${(v.valor / maiorValor) * 100}%` }}
                        />
                      </div>
                      <span>{v.rotulo}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="geral-card geral-alertas">
              <h2>Alertas de estoque</h2>

              {carregando && <p className="tabela-aviso">Carregando...</p>}
              {!carregando && !erro && alertas.length === 0 && (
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