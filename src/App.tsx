import { useState } from 'react';
import { AppProvider } from './store/AppContext';
import { Layout } from './components/Layout';
import { DashboardHome } from './components/DashboardHome';
import { ScheduleView } from './components/ScheduleView';
import { StudyTimerView } from './components/StudyTimerView';
import { SubjectTrackerView } from './components/SubjectTrackerView';
import { MockTestManagerView } from './components/MockTestManagerView';
import { MistakeNotebookView } from './components/MistakeNotebookView';
import { PlacementReadinessView } from './components/PlacementReadinessView';
import { DataManagementView } from './components/DataManagementView';
import { PageView } from './types';

function MainApp() {
  const [currentPage, setCurrentPage] = useState<PageView>('dashboard');

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardHome onNavigate={setCurrentPage} />;
      case 'schedule':
        return <ScheduleView />;
      case 'timer':
        return <StudyTimerView />;
      case 'subject_quant':
        return <SubjectTrackerView key="quant" subjectId="quant" />;
      case 'subject_reasoning':
        return <SubjectTrackerView key="reasoning" subjectId="reasoning" />;
      case 'subject_verbal':
        return <SubjectTrackerView key="verbal" subjectId="verbal" />;
      case 'subject_writing':
        return <SubjectTrackerView key="writing" subjectId="writing" />;
      case 'subject_java':
        return <SubjectTrackerView key="java" subjectId="java" />;
      case 'subject_dsa':
        return <SubjectTrackerView key="dsa" subjectId="dsa" />;
      case 'subject_core_cs':
        return <SubjectTrackerView key="core_cs" subjectId="core_cs" />;
      case 'mocks':
        return <MockTestManagerView />;
      case 'mistakes':
        return <MistakeNotebookView />;
      case 'readiness':
        return <PlacementReadinessView />;
      case 'data':
        return <DataManagementView />;
      default:
        return <DashboardHome onNavigate={setCurrentPage} />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export function App() {
  return (
    <AppProvider>
      <MainApp />
    </AppProvider>
  );
}

export default App;
