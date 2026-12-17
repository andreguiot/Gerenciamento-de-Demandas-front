import { Navigate, Route, Routes } from 'react-router-dom';
import { PainelProtegido } from './components/auth/PainelProtegido';
import { abrirDemanda, conversasSolicitante, juridicoConcluidas, juridicoKanban, paineis } from './data/papeis';
import { ChatsPage } from './pages/solicitante/ChatsPage';
import { InicioPage } from './pages/InicioPage';
import { DetalheDemandaJuridicaPage } from './pages/juridico/DetalheDemandaJuridicaPage';
import { FilaJuridicoPage } from './pages/juridico/FilaJuridicoPage';
import { KanbanJuridicoPage } from './pages/juridico/KanbanJuridicoPage';
import { AbrirDemandaPage } from './pages/solicitante/AbrirDemandaPage';
import { DetalhePedidoPage } from './pages/solicitante/DetalhePedidoPage';
import { MeusPedidosPage } from './pages/solicitante/MeusPedidosPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<InicioPage />} />
      <Route element={<PainelProtegido papel="SOLICITANTE" />}>
        <Route path={conversasSolicitante} element={<ChatsPage />} />
        <Route
          path={paineis.SOLICITANTE.caminho}
          element={<MeusPedidosPage />}
        />
        <Route path={`${paineis.SOLICITANTE.caminho}/:id`} element={<DetalhePedidoPage />} />
        <Route path={abrirDemanda.caminho} element={<AbrirDemandaPage />} />
      </Route>
      <Route element={<PainelProtegido papel="ATENDENTE_JURIDICO" />}>
        <Route path="/juridico/chats" element={<ChatsPage juridico />} />
        <Route path={juridicoKanban} element={<KanbanJuridicoPage />} />
        <Route path={juridicoConcluidas} element={<FilaJuridicoPage concluidas />} />
        <Route
          path={paineis.ATENDENTE_JURIDICO.caminho}
          element={<FilaJuridicoPage />}
        />
        <Route path={`${paineis.ATENDENTE_JURIDICO.caminho}/:id`} element={<DetalheDemandaJuridicaPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
