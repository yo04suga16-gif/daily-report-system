import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { NewReport } from './pages/NewReport';
import { ViewReport } from './pages/ViewReport';
import { EditReport } from './pages/EditReport';

/**
 * メインのAppコンポーネント
 * ルーティングとレイアウトを管理
 */
function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/new" element={<NewReport />} />
          <Route path="/view/:id" element={<ViewReport />} />
          <Route path="/edit/:id" element={<EditReport />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;

