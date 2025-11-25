
import React, { useEffect, useState } from 'react';
import OrderConfirmationForm, { ProposalData } from './components/OrderConfirmationForm';
import AdminDashboard from './components/AdminDashboard';

const App: React.FC = () => {
  const [view, setView] = useState<'form' | 'admin' | 'proposal'>('form');
  const [proposalId, setProposalId] = useState<string | null>(null);
  const [proposalData, setProposalData] = useState<ProposalData | undefined>(undefined);

  useEffect(() => {
    // Simple query param routing
    const params = new URLSearchParams(window.location.search);
    const page = params.get('page');
    const id = params.get('id');

    if (page === 'admin') {
      setView('admin');
    } else if (page === 'proposal' && id) {
      setView('proposal');
      setProposalId(id);
      
      // Load data
      const data = localStorage.getItem('stackrover_proposals');
      if (data) {
        const proposals = JSON.parse(data);
        const found = proposals.find((p: ProposalData) => p.id === id);
        if (found) setProposalData(found);
      }
    } else {
      setView('form');
    }
  }, []);

  if (view === 'admin') {
    return (
      <div className="min-h-screen bg-slate-50">
        <AdminDashboard />
      </div>
    );
  }

  if (view === 'proposal') {
     return (
       <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 flex justify-center items-start bg-slate-100">
         {proposalData ? (
           <OrderConfirmationForm initialData={proposalData} readOnly={true} />
         ) : (
           <div className="text-center p-12">
             <h2 className="text-xl font-bold text-slate-700">Proposal Not Found</h2>
             <a href="?page=admin" className="text-indigo-600 underline mt-4 inline-block">Back to Dashboard</a>
           </div>
         )}
       </div>
     );
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 flex flex-col justify-start items-center bg-slate-100">
      <OrderConfirmationForm />
      
      {/* Hidden Admin Link for Demo Purposes */}
      <div className="mt-8 text-xs text-slate-400 no-print">
        <a href="?page=admin" className="hover:text-slate-600">Admin Login</a>
      </div>
    </div>
  );
};

export default App;
