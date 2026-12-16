import { Route, Routes } from 'react-router-dom';
import { InicioPage } from './pages/InicioPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<InicioPage />} />
    </Routes>
  );
}
