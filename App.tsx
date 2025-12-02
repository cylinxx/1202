
import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import ReportsPage from './components/ReportsPage';
import UpdateWorkflowModal from './components/UpdateWorkflowModal';
import { View } from './types';
import { DocumentReportIcon, ArchiveIcon } from './components/icons';
import PackageManagerPage from './components/PackageManagerPage';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.DASHBOARD);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const renderView = () => {
    switch (currentView) {
      case View.DASHBOARD:
        return <Dashboard 
                  onInitiateUpdate={() => setIsModalOpen(true)} 
                  onViewReports={() => setCurrentView(View.REPORTS)} 
               />;
      case View.REPORTS:
        return <ReportsPage onBackToDashboard={() => setCurrentView(View.DASHBOARD)} />;
      case View.PACKAGES:
        return <PackageManagerPage />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="h-20 flex items-center justify-center border-b border-slate-800">
          <h1 className="text-2xl font-bold text-white tracking-wider">Inefi OTA</h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setCurrentView(View.DASHBOARD); }}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${currentView === View.DASHBOARD ? 'bg-slate-700 text-white' : 'hover:bg-slate-800'}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            <span>儀表板</span>
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setCurrentView(View.REPORTS); }}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${currentView === View.REPORTS ? 'bg-slate-700 text-white' : 'hover:bg-slate-800'}`}
          >
            <DocumentReportIcon className="h-6 w-6"/>
            <span>報告</span>
          </a>
          <a
            href="#"
            onClick={(e) => { e.preventDefault(); setCurrentView(View.PACKAGES); }}
            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${currentView === View.PACKAGES ? 'bg-slate-700 text-white' : 'hover:bg-slate-800'}`}
          >
            <ArchiveIcon className="h-6 w-6"/>
            <span>套件管理</span>
          </a>
        </nav>
        <div className="p-4 border-t border-slate-800">
            <p className="text-xs text-slate-500">&copy; 2024 Inefi Inc.</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <div className="h-20 bg-white border-b border-slate-200 flex items-center justify-end px-8">
            <div className="flex items-center space-x-4">
                <span className="text-slate-600">admin@inefi.io</span>
                <img src="https://picsum.photos/40" alt="User Avatar" className="w-10 h-10 rounded-full" />
            </div>
        </div>
        {renderView()}
      </main>

      <UpdateWorkflowModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
      />
    </div>
  );
};

export default App;
