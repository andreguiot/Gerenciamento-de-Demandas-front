import { Navigate, Route, Routes } from 'react-router-dom';
import { PainelProtegido } from './components/auth/PainelProtegido';
import { abrirDemanda, paineis } from './data/papeis';
import { InicioPage } from './pages/InicioPage';
import { PainelInicialPage } from './pages/PainelInicialPage';
import { AbrirDemandaPage } from './pages/solicitante/AbrirDemandaPage';
import { DetalhePedidoPage } from './pages/solicitante/DetalhePedidoPage';
import { MeusPedidosPage } from './pages/solicitante/MeusPedidosPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<InicioPage />} />
      <Route element={<PainelProtegido papel="SOLICITANTE" />}>
        <Route
          path={paineis.SOLICITANTE.caminho}
          element={<MeusPedidosPage />}
        />
        <Route path={`${paineis.SOLICITANTE.caminho}/:id`} element={<DetalhePedidoPage />} />
        <Route path={abrirDemanda.caminho} element={<AbrirDemandaPage />} />
      </Route>
      <Route element={<PainelProtegido papel="ATENDENTE_JURIDICO" />}>
        <Route
          path={paineis.ATENDENTE_JURIDICO.caminho}
          element={<PainelInicialPage papel="ATENDENTE_JURIDICO" />}
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
