/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ParentLogin from './pages/parent/ParentLogin';
import ParentUpload from './pages/parent/ParentUpload';
import ParentResult from './pages/parent/ParentResult';
import ChildEntry from './pages/child/ChildEntry';
import ChildTraining from './pages/child/ChildTraining';
import ChildConfirm from './pages/child/ChildConfirm';
import ChildFinish from './pages/child/ChildFinish';

export default function App() {
  return (
    <BrowserRouter>
      <div className="w-full min-h-screen bg-bg flex justify-center text-ink font-sans">
        <div className="w-full max-w-md bg-bg min-h-screen border-x border-editorial shadow-game relative overflow-hidden flex flex-col">
          <Routes>
            {/* Parent Routes */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={<ParentLogin />} />
            <Route path="/upload" element={<ParentUpload />} />
            <Route path="/result/:sessionId" element={<ParentResult />} />
            
            {/* Child Routes */}
            <Route path="/play/:id" element={<ChildEntry />} />
            <Route path="/play/:id/training" element={<ChildTraining />} />
            <Route path="/play/:id/confirm" element={<ChildConfirm />} />
            <Route path="/play/:id/finish" element={<ChildFinish />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
