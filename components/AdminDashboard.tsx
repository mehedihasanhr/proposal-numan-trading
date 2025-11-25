
import React, { useEffect, useState } from 'react';
import { ProposalData } from './OrderConfirmationForm';
import { FileText, Download, User, Calendar, ExternalLink, BarChart3, TrendingUp, DollarSign } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [proposals, setProposals] = useState<ProposalData[]>([]);

  useEffect(() => {
    const data = localStorage.getItem('stackrover_proposals');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        // Sort by submittedAt descending
        setProposals(parsed.sort((a: any, b: any) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()));
      } catch (e) {
        console.error("Failed to parse proposals", e);
      }
    }
  }, []);

  const stats = {
    total: proposals.length,
    revenue: proposals.length * 66000,
    basicPlan: proposals.filter(p => p.selectedPlan === 'basic').length,
    premiumPlan: proposals.filter(p => p.selectedPlan === 'premium').length,
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            Admin Control Panel
          </h1>
          <p className="text-slate-500">Manage proposal submissions and downloads</p>
        </div>
        <div className="flex gap-2">
           <a href="/" className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 flex items-center gap-2">
             <ExternalLink className="w-4 h-4" /> Go to Form
           </a>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Total Submissions</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">{stats.total}</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Projected Revenue</p>
              <h3 className="text-3xl font-bold text-slate-900 mt-2">৳{(stats.revenue).toLocaleString()}</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-slate-500">Maintenance Plans</p>
              <div className="mt-2 text-sm text-slate-600 space-y-1">
                 <div className="flex justify-between w-full gap-4"><span>Basic:</span> <span className="font-bold">{stats.basicPlan}</span></div>
                 <div className="flex justify-between w-full gap-4"><span>Premium:</span> <span className="font-bold">{stats.premiumPlan}</span></div>
              </div>
            </div>
            <div className="p-2 bg-purple-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-200">
          <h2 className="font-bold text-slate-800">Recent Submissions</h2>
        </div>
        
        {proposals.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <p>No submissions found. Try submitting the form first.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-500">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                <tr>
                  <th className="px-6 py-3">Client</th>
                  <th className="px-6 py-3">Contact</th>
                  <th className="px-6 py-3">Submission Date</th>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {proposals.map((proposal) => (
                  <tr key={proposal.id} className="bg-white border-b hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-slate-400" />
                        {proposal.clientName}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span>{proposal.phone}</span>
                        <span className="text-xs text-slate-400">{proposal.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {proposal.date}
                      </div>
                      <span className="text-xs text-slate-400">{new Date(proposal.submittedAt).toLocaleTimeString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${
                        proposal.selectedPlan === 'pro' ? 'bg-purple-100 text-purple-700' :
                        proposal.selectedPlan === 'premium' ? 'bg-indigo-100 text-indigo-700' :
                        proposal.selectedPlan === 'basic' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {proposal.selectedPlan.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a 
                        href={`?page=proposal&id=${proposal.id}`} 
                        className="inline-flex items-center justify-center gap-2 text-indigo-600 hover:text-indigo-900 font-medium"
                      >
                         <FileText className="w-4 h-4" /> View PDF
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      <div className="mt-8 text-center text-xs text-slate-400">
        <p>Note: Data is stored in your browser's LocalStorage for demonstration purposes.</p>
      </div>
    </div>
  );
};

export default AdminDashboard;
