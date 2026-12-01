import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from "../pages/index"
import Cadastro from "../pages/cadastro"
import Visaogeral from "../pages/visaoGeral"
import EsquecerSenha from "../pages/esquecerSenha"
import Cardapio from "../pages/cardapio"
import NotFound from "../pages/notFound"

const estaLogado = () => localStorage.getItem("usuario") !== null

function RotaPrivada({ children }) {
    return estaLogado() ? children : <Navigate to="/" replace />
}

function RotaPublica({ children }) {
    return estaLogado() ? <Navigate to="/visaoGeral" replace /> : children
}

export default function Router() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<RotaPublica><Login /></RotaPublica>} />
                <Route path="/cadastro" element={<RotaPublica><Cadastro /></RotaPublica>} />
                <Route path="/esquecerSenha" element={<RotaPublica><EsquecerSenha /></RotaPublica>} />
                <Route path="/visaoGeral" element={<RotaPrivada><Visaogeral /></RotaPrivada>} />
                <Route path="/cardapio" element={<RotaPrivada><Cardapio /></RotaPrivada>} />
                <Route path="*" element={<NotFound/>} />
            </Routes>
        </BrowserRouter>
    )
}