import { useState } from "react"
import { MdEdit, MdDelete, MdClose } from "react-icons/md"
import SideBarra from "../components/sideBarra"
import "../styles/cardapio.scss"

const produtosIniciais = [
  { id: 1, nome: "Coxinha de Frango", preco: 8, estoque: 6, disponivel: true },
  { id: 2, nome: "Risole de Queijo", preco: 7, estoque: 2, disponivel: false },
  { id: 3, nome: "Pão de Queijo", preco: 4, estoque: 9, disponivel: true },
  { id: 4, nome: "Mousse de Limão", preco: 8, estoque: 9, disponivel: true },
  { id: 5, nome: "Enroladinho Salsicha", preco: 8, estoque: 5, disponivel: true },
  { id: 6, nome: "Coca-Cola", preco: 5, estoque: 9, disponivel: true },
  { id: 7, nome: "Pepsi", preco: 5, estoque: 7, disponivel: true },
]

const produtoVazio = { id: null, nome: "", preco: "", estoque: "", disponivel: true }

const ESTOQUE_MAX = 10

const formatarPreco = (v) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

export default function Cardapio() {
  const [produtos, setProdutos] = useState(produtosIniciais)
  const [modo, setModo] = useState("editar") 
  const [form, setForm] = useState(produtosIniciais[2])

  const abrirEdicao = (produto) => {
    setModo("editar")
    setForm(produto)
  }

  const abrirNovo = () => {
    setModo("novo")
    setForm(produtoVazio)
  }

  const fecharPainel = () => {
    setModo(null)
    setForm(produtoVazio)
  }

  const toggleDisponivel = (id) =>
    setProdutos((lista) =>
      lista.map((p) => (p.id === id ? { ...p, disponivel: !p.disponivel } : p))
    )

  const excluir = (id) => {
    setProdutos((lista) => lista.filter((p) => p.id !== id))
    if (modo === "editar" && form.id === id) fecharPainel()
  }

  const salvar = () => {
    if (!form.nome.trim()) return 

    const produto = {
      ...form,
      preco: Number(form.preco) || 0,
      estoque: Number(form.estoque) || 0,
    }

    if (modo === "novo") {
      setProdutos((lista) => [...lista, { ...produto, id: Date.now() }])
    } else {
      setProdutos((lista) =>
        lista.map((p) => (p.id === produto.id ? produto : p))
      )
    }

    fecharPainel()
  }

  return (
    <section className="cardapio-container">
      <SideBarra />
      <div className="cardapio-body">
        <div className="cardapio-header">
          <div className="cardapio-title">
            <h1>Cardápio</h1>
            <p>
              {produtos.length} produtos ·{" "}
              {produtos.filter((p) => p.disponivel).length} disponíveis
            </p>
          </div>
          <button className="btn-novo" onClick={abrirNovo}>
            + Novo produto
          </button>
        </div>

        <div className="cardapio-space">
          {/* TABELA */}
          <div className="cardapio-produtos">
            <div className="tabela-linha tabela-cabecalho">
              <span>Produto</span>
              <span>Preço</span>
              <span>Estoque</span>
              <span>Disponível</span>
              <span>Ações</span>
            </div>

            {produtos.map((p) => (
              <div className="tabela-linha" key={p.id}>
                <span className="produto-nome">{p.nome}</span>
                <span className="produto-preco">{formatarPreco(p.preco)}</span>

                <div className="estoque">
                  <div className="estoque-barra">
                    <div
                      className="estoque-preenchimento"
                      style={{
                        width: `${Math.min((p.estoque / ESTOQUE_MAX) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <strong>{String(p.estoque).padStart(2, "0")}</strong>
                </div>

                <input
                  type="checkbox"
                  className="toggle"
                  checked={p.disponivel}
                  onChange={() => toggleDisponivel(p.id)}
                />

                <div className="acoes">
                  <button onClick={() => abrirEdicao(p)} aria-label="Editar">
                    <MdEdit />
                  </button>
                  <button onClick={() => excluir(p.id)} aria-label="Excluir">
                    <MdDelete />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cardapio-editar">
            {modo && (
              <>
                <div className="editar-topo">
                  <h2>{modo === "novo" ? "Novo produto" : "Editar produto"}</h2>
                  <button onClick={fecharPainel} aria-label="Fechar">
                    <MdClose />
                  </button>
                </div>

                <div className="editar-imagem" />

                <label>
                  Nome
                  <input
                    value={form.nome}
                    placeholder={modo === "novo" ? "Nome do produto" : ""}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  />
                </label>

                <div className="editar-linha">
                  <label>
                    Preço
                    <input
                      type="number"
                      step="0.01"
                      value={form.preco}
                      placeholder="0,00"
                      onChange={(e) =>
                        setForm({ ...form, preco: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    Estoque
                    <input
                      type="number"
                      value={form.estoque}
                      placeholder="0"
                      onChange={(e) =>
                        setForm({ ...form, estoque: e.target.value })
                      }
                    />
                  </label>
                </div>

                <div className="editar-botoes">
                  <button className="btn-cancelar" onClick={fecharPainel}>
                    Cancelar
                  </button>
                  <button className="btn-salvar" onClick={salvar}>
                    {modo === "novo" ? "Adicionar" : "Salvar"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}