import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import "../styles/esquecerSenha.scss"
import logo from "../assets/logo.png"

const API_URL = "https://hotcroods.onrender.com"

export default function EsquecerSenha() {
    const [email, setEmail] = useState("")
    const [novaSenha, setNovaSenha] = useState("")
    const [erro, setErro] = useState("")
    const [errosCampos, setErrosCampos] = useState({})
    const navigate = useNavigate()

    async function handleSubmit(e) {
        e.preventDefault()
        setErro("")
        setErrosCampos({})

        try {
            const resposta = await fetch(`${API_URL}/usuario/esqueceu-senha`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, novaSenha }),
            })

            if (resposta.ok) {
                alert("Senha alterada! Faça login com a nova senha.")
                navigate("/")
                return
            }

            const dados = await resposta.json()

            if (resposta.status === 400) {
                setErrosCampos(dados)
            } else {
                setErro(dados.erro || "Não foi possível alterar a senha")
            }
        } catch {
            setErro("Não foi possível conectar ao servidor")
        }
    }

    return (
        <div className="container">
            <div className="login-section">
                <img src={logo} alt="" />
                <h1>Esqueceu Senha</h1>
                <p>Esqueceu a senha? Digite seu e-mail abaixo.</p>

                <form id="loginForm" onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label htmlFor="email">Email:</label>
                        <input type="email" id="email" placeholder="Digite seu email"
                            value={email} onChange={(e) => setEmail(e.target.value)} />
                        {errosCampos.email && <span className="erro">{errosCampos.email}</span>}
                    </div>

                    <div className="input-group">
                        <div className="esqueceuSenha">
                            <label htmlFor="password">Nova Senha:</label>
                        </div>
                        <input type="password" id="password" placeholder="Digite sua nova senha"
                            value={novaSenha} onChange={(e) => setNovaSenha(e.target.value)} />
                        {errosCampos.novaSenha && <span className="erro">{errosCampos.novaSenha}</span>}
                    </div>

                    {erro && <p className="erro">{erro}</p>}

                    <button type="submit" className="login">
                        Alterar senha
                    </button>

                    <p>Não tem uma conta?
                        <Link to="/cadastro" className="Cadastrese">Cadastre-se</Link>
                    </p>
                </form>
            </div>
            <div className="image-section"></div>
        </div>
    )
}
 