import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { MdKeyboardArrowDown } from "react-icons/md"
import { toast } from "react-toastify"
import SideBarra from "../components/sideBarra"
import "../styles/visaoGeral.scss"

const API_URL = "https://hotcroods.onrender.com"
const ESTOQUE_MINIMO = 5
const ATUALIZAR_A_CADA = 30000
const HORA_ABERTURA = 7
const MAX_BARRAS = 8
const STATUS_FINALIZADOS = ["ENTREGUE", "FINALIZADO", "CANCELADO"]

const moeda = (v) =>
  Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

const formatarId = (id) => `#${String(id).padStart(3, "0")}`

function lerData(valor) {
  let partes
  if (Array.isArray(valor)) {
    partes = valor
  } else if (typeof valor === "string") {
    const [data, hora = ""] = valor.split("T")
    partes = [...data.split("-"), ...hora.slice(0, 8).split(":").filter(Boolean)].map(Number)
  } else {
    return null
  }

  const [ano, mes, dia, h = 0, m = 0, s = 0] = partes
  return new Date(ano, mes - 1, dia, h, m, s)
}

const ehHoje = (data) => {
  const hoje = new Date()
  return (
    data.getFullYear() === hoje.getFullYear() &&
    data.getMonth() === hoje.getMonth() &&
    data.getDate() === hoje.getDate()
  )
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
      itens: itens.map((i) => i.nome).join(", "),
      detalhes: itens.map((i) => ({
        nome: i.nome,
        quantidade: Number(i.quantidade),
        subtotal: (precoPorNome.get(i.nome) ?? 0) * Number(i.quantidade),
      })),
      quantidade: itens.reduce((soma, i) => soma + Number(i.quantidade), 0),
      total: itens.reduce(
        (soma, i) => soma + (precoPorNome.get(i.nome) ?? 0) * Number(i.quantidade),
        0
      ),
      data: lerData(p.dataPedido),
      status: p.status ?? null,
    }
  })
}

function agruparPorHora(pedidos) {
  const totais = {}
  pedidos.forEach((p) => {
    const hora = p.data.getHours()
    totais[hora] = (totais[hora] ?? 0) + p.total
  })

  const horasComVenda = Object.keys(totais).map(Number)
  const inicio = Math.min(HORA_ABERTURA, ...horasComVenda)
  const fim = Math.max(inicio + 5, new Date().getHours(), ...horasComVenda)

  const barras = []
  for (let h = inicio; h <= fim; h++) {
    barras.push({ hora: `${h}h`, valor: totais[h] ?? 0 })
  }
  return barras.slice(-MAX_BARRAS)
}

export default function VisaoGeral() {
  const [produtos, setProdutos] = useState([])
  const [pedidos, setPedidos] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [abertos, setAbertos] = useState([])

  const alternarPedido = (id) =>
    setAbertos((lista) =>
      lista.includes(id) ? lista.filter((item) => item !== id) : [...lista, id]
    )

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
        if (!ativo) return
        setErro("Não foi possível carregar os dados do servidor")
        toast.error("Não foi possível carregar os dados do servidor", { toastId: "erro-dados" })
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

  const pedidosHoje = pedidos.filter((p) => p.data && ehHoje(p.data))

  const vendasHoje = pedidosHoje.reduce((soma, p) => soma + p.total, 0)
  const qtdPedidos = pedidosHoje.length
  const ticketMedio = qtdPedidos ? vendasHoje / qtdPedidos : 0

  const emAndamento = pedidosHoje
    .filter((p) => !STATUS_FINALIZADOS.includes(p.status))
    .sort((a, b) => a.id - b.id)

  const vendasPorHora = agruparPorHora(pedidosHoje)
  const maiorValor = Math.max(1, ...vendasPorHora.map((v) => v.valor))

  const alertas = produtos
    .filter((p) => Number(p.quantidade) <= ESTOQUE_MINIMO)
    .sort((a, b) => a.quantidade - b.quantidade)

  const valorCard = (texto) => (carregando ? "—" : texto)

  return (
    <section className="geral-container">
      <SideBarra />

      <div className="geral-body">
        <h1 className="geral-titulo">Visão geral</h1>

        <div className="geral-resumo">
          <div className="geral-card-resumo">
            <span>Vendas de Hoje</span>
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
              <span>Quantidade</span>
              <span>Total</span>
            </div>

            {carregando && <p className="tabela-aviso">Carregando pedidos...</p>}
            {!carregando && emAndamento.length === 0 && (
              <p className="tabela-aviso">Nenhum pedido em andamento.</p>
            )}

            {emAndamento.map((p) => {
              const variosItens = p.detalhes.length > 1
              const aberto = abertos.includes(p.id)

              return (
                <div key={p.id}>
                  <div
                    className={`pedidos-linha ${variosItens ? "expansivel" : ""} ${aberto ? "aberto" : ""}`}
                    onClick={variosItens ? () => alternarPedido(p.id) : undefined}
                  >
                    <span>{formatarId(p.id)}</span>
                    <span>{p.cliente}</span>
                    {variosItens ? (
                      <span className="pedido-itens pedido-dropdown">
                        {p.detalhes.length} itens
                        <MdKeyboardArrowDown className="seta" />
                      </span>
                    ) : (
                      <span className="pedido-itens" title={p.itens}>
                        {p.itens}
                      </span>
                    )}
                    <span>{p.quantidade}</span>
                    <span>{moeda(p.total)}</span>
                  </div>

                  {variosItens && aberto && (
                    <div className="pedido-detalhes">
                      {p.detalhes.map((item) => (
                        <div className="pedidos-linha pedido-subitem" key={item.nome}>
                          <span />
                          <span />
                          <span className="pedido-itens" title={item.nome}>
                            {item.nome}
                          </span>
                          <span>{item.quantidade}</span>
                          <span>{moeda(item.subtotal)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          <div className="geral-coluna">
            <div className="geral-card geral-vendas">
              <h2>Vendas por hora</h2>

              {carregando ? (
                <p className="tabela-aviso">Carregando...</p>
              ) : (
                <div className="grafico">
                  {vendasPorHora.map((v) => (
                    <div className="grafico-coluna" key={v.hora} title={moeda(v.valor)}>
                      <div className="grafico-area">
                        <div
                          className={`grafico-barra ${
                            v.valor > 0 && v.valor === maiorValor ? "destaque" : ""
                          }`}
                          style={{ height: `${(v.valor / maiorValor) * 100}%` }}
                        />
                      </div>
                      <span>{v.hora}</span>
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