import { Link, useNavigate } from "react-router-dom"
import "../styles/notFound.scss"
import logo from "../assets/logoFundoBranco.png"

const operacoes = [
    { nome: "Create", resultado: "não" },
    { nome: "Read", resultado: "não" },
    { nome: "Update", resultado: "não" },
    { nome: "Delete", resultado: "pelo jeito, sim" },
]

export default function NotFound() {
    const navigate = useNavigate()
    const logado = localStorage.getItem("usuario") !== null

    return (
        <main className="nf">
            <div className="nf-parede">
                <img src={logo} alt="Cantina Crud's" className="nf-logo" />

                <h1 className="nf-neon" aria-label="Erro 404">404</h1>

                <p className="nf-titulo">Esse pedido não está no cardápio.</p>
                <p className="nf-texto">
                    O endereço que você abriu não existe ou foi removido.
                </p>

                <div className="nf-comanda" aria-hidden="true">
                    <div className="nf-comanda-topo">
                        <strong>Cantina Crud's</strong>
                        <span>Comanda nº 404</span>
                    </div>

                    <div className="nf-comanda-linha">
                        <span>1 página</span>
                        <span className="nf-pontilhado" />
                        <span>esgotada</span>
                    </div>

                    <ul className="nf-crud">
                        {operacoes.map((op) => (
                            <li key={op.nome}>
                                <span>{op.nome}</span>
                                <span>{op.resultado}</span>
                            </li>
                        ))}
                    </ul>

                    <p className="nf-comanda-rodape">Confira o endereço ou volte ao início.</p>

                    <span className="nf-carimbo">Esgotado</span>
                </div>

                <div className="nf-acoes">
                    <Link
                        to={logado ? "/visaoGeral" : "/"}
                        replace
                        className="nf-botao nf-botao-principal"
                    >
                        {logado ? "Ir para a visão geral" : "Ir para o login"}
                    </Link>
                    <button className="nf-botao nf-botao-secundario" onClick={() => navigate(-1)}>
                        Voltar à página anterior
                    </button>
                </div>
            </div>

            <div className="nf-piso" aria-hidden="true" />
        </main>
    )
}