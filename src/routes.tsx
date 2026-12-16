import { Navigate, Route, Routes } from 'react-router-dom';
import { PainelProtegido } from './components/auth/PainelProtegido';
import { paineis } from './data/papeis';
import { InicioPage } from './pages/InicioPage';
import { PainelInicialPage } from './pages/PainelInicialPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<InicioPage />} />
      <Route element={<PainelProtegido papel="SOLICITANTE" />}>
        <Route
          path={paineis.SOLICITANTE.caminho}
          element={<PainelInicialPage papel="SOLICITANTE" />}
        />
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
