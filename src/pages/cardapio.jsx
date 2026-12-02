import { useEffect, useState } from "react"
import { MdEdit, MdDelete, MdClose } from "react-icons/md"
import { toast } from "react-toastify"
import SideBarra from "../components/sideBarra"
import "../styles/cardapio.scss"

const API_URL = "https://hotcroods.onrender.com"

const produtoVazio = {
  id: null,
  nome: "",
  valor: "",
  quantidade: "",
  categoriaProduto: "SALGADO",
  url: "",
  disponivel: true,
}

const ESTOQUE_MAX = 100

const formatarPreco = (v) =>
  Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })

// produto sem estoque nunca pode ficar disponível
const semEstoque = (p) => Number(p.quantidade) <= 0

// monta o corpo no formato do ProdutoRequestDTO
const confirmar = (mensagem) =>
  new Promise((resolve) => {
    toast(
      ({ closeToast }) => (
        <div className="toast-confirmar">
          <p>{mensagem}</p>
          <div className="toast-confirmar-botoes">
            <button
              onClick={() => {
                resolve(false)
                closeToast()
              }}
            >
              Cancelar
            </button>
            <button
              className="perigo"
              onClick={() => {
                resolve(true)
                closeToast()
              }}
            >
              Excluir
            </button>
          </div>
        </div>
      ),
      {
        autoClose: false,
        closeOnClick: false,
        draggable: false,
        closeButton: false,
        theme: "light",
        onClose: () => resolve(false),
      }
    )
  })

const paraRequest = (p) => ({
  nome: p.nome,
  valor: Number(p.valor),
  quantidade: Number(p.quantidade),
  categoriaProduto: p.categoriaProduto,
  url: p.url,
  disponivel: semEstoque(p) ? false : p.disponivel,
})

export default function Cardapio() {
  const [produtos, setProdutos] = useState([])
  const [modo, setModo] = useState(null)
  const [form, setForm] = useState(produtoVazio)
  const [carregando, setCarregando] = useState(true)
  const [errosCampos, setErrosCampos] = useState({})
  const [imagemErro, setImagemErro] = useState(false)

  // GET /produto: carrega a lista ao abrir a página
  async function carregarProdutos() {
    setCarregando(true)
    try {
      const resposta = await fetch(`${API_URL}/produto`)
      const dados = await resposta.json()
      setProdutos(dados)
    } catch {
      toast.error("Não foi possível carregar os produtos")
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarProdutos()
  }, [])

  const abrirEdicao = (produto) => {
    setModo("editar")
    setForm({ ...produto, url: produto.url || "" })
    setErrosCampos({})
    setImagemErro(false)  
  }

  const abrirNovo = () => {
    setModo("novo")
    setForm(produtoVazio)
    setErrosCampos({})
    setImagemErro(false)
  }

  const fecharPainel = () => {
    setModo(null)
    setForm(produtoVazio)
    setErrosCampos({})
    setImagemErro(false)
  }

  // PUT /produto/{id}: só inverte o "disponivel" e manda o produto inteiro
  async function toggleDisponivel(produto) {
    if (semEstoque(produto)) return
    const atualizado = { ...produto, disponivel: !produto.disponivel }
    try {
      const resposta = await fetch(`${API_URL}/produto/${produto.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paraRequest(atualizado)),
      })
      if (resposta.ok) {
        const salvo = await resposta.json()
        setProdutos((lista) => lista.map((p) => (p.id === salvo.id ? salvo : p)))
        toast.info(`${salvo.nome} ${salvo.disponivel ? "disponível" : "indisponível"}`)
      } else {
        toast.error("Não foi possível atualizar a disponibilidade")
      }
    } catch {
      toast.error("Não foi possível conectar ao servidor")
    }
  }

  // DELETE /produto/{id}
  async function excluir(id) {
    const nome = produtos.find((p) => p.id === id)?.nome ?? "este produto"
    if (!(await confirmar(`Deseja excluir ${nome}?`))) return
    try {
      const resposta = await fetch(`${API_URL}/produto/${id}`, { method: "DELETE" })
      if (resposta.ok) {
        setProdutos((lista) => lista.filter((p) => p.id !== id))
        if (modo === "editar" && form.id === id) fecharPainel()
        toast.success(`${nome} excluído`)
      } else {
        toast.error("Não foi possível excluir o produto")
      }
    } catch {
      toast.error("Não foi possível conectar ao servidor")
    }
  }

  // POST /produto (novo) ou PUT /produto/{id} (editar)
  async function salvar() {
    setErrosCampos({})
    const novo = modo === "novo"
    const url = novo ? `${API_URL}/produto` : `${API_URL}/produto/${form.id}`

    try {
      const resposta = await fetch(url, {
        method: novo ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(paraRequest(form)),
      })
      const dados = await resposta.json()

      if (resposta.ok) {
        setProdutos((lista) =>
          novo ? [...lista, dados] : lista.map((p) => (p.id === dados.id ? dados : p))
        )
        fecharPainel()
        toast.success(novo ? `${dados.nome} adicionado ao cardápio` : `${dados.nome} atualizado`)
      } else if (resposta.status === 400) {
        setErrosCampos(dados)
        toast.warn("Confira os campos destacados")
      } else {
        toast.error(dados.erro || "Não foi possível salvar o produto")
      }
    } catch {
      toast.error("Não foi possível conectar ao servidor")
    }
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
              {produtos.filter((p) => p.disponivel && !semEstoque(p)).length} disponíveis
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

            {carregando && <p className="tabela-aviso">Carregando produtos...</p>}
            {!carregando && produtos.length === 0 && (
              <p className="tabela-aviso">Nenhum produto cadastrado.</p>
            )}

            {produtos.map((p) => (
              <div className="tabela-linha" key={p.id}>
                <span className="produto-nome">{p.nome}</span>
                <span className="produto-preco">{formatarPreco(p.valor)}</span>

                <div className="estoque">
                  <div className="estoque-barra">
                    <div
                      className="estoque-preenchimento"
                      style={{
                        width: `${Math.min((p.quantidade / ESTOQUE_MAX) * 100, 100)}%`,
                      }}
                    />
                  </div>
                  <strong>{String(p.quantidade).padStart(2, "0")}</strong>
                </div>

                <input
                  type="checkbox"
                  className="toggle"
                  checked={!!p.disponivel && !semEstoque(p)}
                  disabled={semEstoque(p)}
                  title={semEstoque(p) ? "Sem estoque" : ""}
                  onChange={() => toggleDisponivel(p)}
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

          {modo && (
            <div className="cardapio-editar">
              <div className="editar-topo">
                <h2>{modo === "novo" ? "Novo produto" : "Editar produto"}</h2>
                <button onClick={fecharPainel} aria-label="Fechar">
                  <MdClose />
                </button>
              </div>

              <div className="editar-imagem">
                {form.url && !imagemErro ? (
                  <img
                    src={form.url}
                    alt={form.nome || "Imagem do produto"}
                    onError={() => setImagemErro(true)}
                  />
                ) : (
                  <span>{form.url ? "Imagem não encontrada" : "Sem imagem"}</span>
                )}
              </div>

              <label>
                Nome
                <input
                  value={form.nome}
                  placeholder={modo === "novo" ? "Nome do produto" : ""}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                />
                {errosCampos.nome && <span className="erro">{errosCampos.nome}</span>}
              </label>

              <div className="editar-linha">
                <label>
                  Preço
                  <input
                    type="number"
                    step="0.01"
                    value={form.valor}
                    placeholder="0,00"
                    onChange={(e) => setForm({ ...form, valor: e.target.value })}
                  />
                  {errosCampos.valor && <span className="erro">{errosCampos.valor}</span>}
                </label>
                <label>
                  Estoque
                  <input
                    type="number"
                    value={form.quantidade}
                    placeholder="0"
                    onChange={(e) => setForm({ ...form, quantidade: e.target.value })}
                  />
                  {errosCampos.quantidade && (
                    <span className="erro">{errosCampos.quantidade}</span>
                  )}
                </label>
              </div>

              <label>
                Categoria
                <select
                  value={form.categoriaProduto}
                  onChange={(e) => setForm({ ...form, categoriaProduto: e.target.value })}
                >
                  <option value="SALGADO">Salgado</option>
                  <option value="DOCE">Doce</option>
                  <option value="BEBIDA">Bebida</option>
                </select>
                {errosCampos.categoriaProduto && (
                  <span className="erro">{errosCampos.categoriaProduto}</span>
                )}
              </label>

              <label>
                URL da imagem
                <input
                  value={form.url}
                  placeholder="https://..."
                  onChange={(e) => {
                    setForm({ ...form, url: e.target.value })
                    setImagemErro(false)
                  }}
                />
              </label>

              <div className="editar-botoes">
                <button className="btn-cancelar" onClick={fecharPainel}>
                  Cancelar
                </button>
                <button className="btn-salvar" onClick={salvar}>
                  {modo === "novo" ? "Adicionar" : "Salvar"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}