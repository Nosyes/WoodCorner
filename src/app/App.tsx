import { HashRouter, Route, Routes } from 'react-router';
import { ComingSoon } from './ComingSoon';

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="*" element={<ComingSoon />} />
      </Routes>
    </HashRouter>
  );
}
