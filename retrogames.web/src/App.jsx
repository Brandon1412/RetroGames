import { Routes, Route } from 'react-router-dom'
import Layout from './layouts/Layout'
import Catalogo from './pages/Catalogo'
import DetalheJogo from './pages/DetalheJogo'
import SinopseJogo from './pages/SinopseJogo'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Carrinho from './pages/Carrinho'
import MeusPedidos from './pages/MeusPedidos'
import NaoEncontrada from './pages/NaoEncontrada'
import PainelAdmin from './pages/PainelAdmin'
import GerenciarPlataformas from './pages/GerenciarPlataformas'
import GerenciarJogos from './pages/GerenciarJogos'
import GerenciarAdministradores from './pages/GerenciarAdministradores'
import AlterarMinhaSenha from './pages/AlterarMinhaSenha'
import MeusAtendimentos from './pages/MeusAtendimentos'
import AtendimentosAdmin from './pages/AtendimentosAdmin'
import RotaProtegida from './components/RotaProtegida'
import './App.css'
import './loja.css'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Paginas publicas */}
        <Route path="/" element={<Catalogo />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastro" element={<Cadastro />} />
        <Route path="/jogos/:id" element={<DetalheJogo />} />
        <Route path="/jogos/:id/sinopse" element={<SinopseJogo />} />

        {/* Compras: exigem sessao (sem login, vai ao Login e volta depois) */}
        <Route
          path="/carrinho"
          element={
            <RotaProtegida>
              <Carrinho />
            </RotaProtegida>
          }
        />

        <Route
          path="/meus-pedidos"
          element={
            <RotaProtegida>
              <MeusPedidos />
            </RotaProtegida>
          }
        />

        {/* Painel administrativo */}
        <Route
          path="/admin"
          element={
            <RotaProtegida apenasAdministrador>
              <PainelAdmin />
            </RotaProtegida>
          }
        />

        {/* Gerenciamento de plataformas */}
        <Route
          path="/admin/plataformas"
          element={
            <RotaProtegida apenasAdministrador>
              <GerenciarPlataformas />
            </RotaProtegida>
          }
        />

        {/* Gerenciamento de jogos */}
        <Route
          path="/admin/jogos"
          element={
            <RotaProtegida apenasAdministrador>
              <GerenciarJogos />
            </RotaProtegida>
          }
        />

        {/* Gerenciamento de administradores */}
        <Route
          path="/admin/administradores"
          element={
            <RotaProtegida apenasAdministrador>
              <GerenciarAdministradores />
            </RotaProtegida>
          }
        />

        {/* Alteracao da senha do proprio administrador */}
        <Route
          path="/admin/minha-senha"
          element={
            <RotaProtegida apenasAdministrador>
              <AlterarMinhaSenha />
            </RotaProtegida>
          }
        />

        {/* Troca de senha do cliente */}
        <Route
          path="/minha-senha"
          element={
            <RotaProtegida>
              <AlterarMinhaSenha />
            </RotaProtegida>
          }
        />

        <Route
          path="/atendimentos"
          element={
            <RotaProtegida>
              <MeusAtendimentos />
            </RotaProtegida>
          }
        />

        <Route
          path="/admin/atendimentos"
          element={
            <RotaProtegida apenasAdministrador>
              <AtendimentosAdmin />
            </RotaProtegida>
          }
        />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}

export default App

