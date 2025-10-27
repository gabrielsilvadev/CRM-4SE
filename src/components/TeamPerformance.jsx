
import React from 'react';
import { Users, Target, DollarSign } from 'lucide-react';

const TeamPerformance = ({ performanceData }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <div className="flex items-center gap-3 mb-6">
        <Users className="w-6 h-6 text-purple-600" />
        <h2 className="text-xl font-bold text-slate-900">Performance da Equipe</h2>
      </div>
      <div className="space-y-4">
        {performanceData.map(user => (
          <div key={user.id} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <p className="font-semibold text-slate-800">{user.name}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
              <div className="flex items-center gap-2 text-slate-600" title="Total de Leads Atribuídos">
                <Users className="w-4 h-4 text-blue-500" />
                <span>{user.totalLeads}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600" title="Leads Ganhos">
                <Target className="w-4 h-4 text-emerald-500" />
                <span>{user.wonCount}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-600" title="Valor Total Ganho">
                <DollarSign className="w-4 h-4 text-amber-500" />
                <span className="font-medium">{user.wonValue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
              </div>
            </div>
          </div>
        ))}
        {performanceData.length === 0 && (
          <p className="text-center text-slate-500 py-8">Nenhum dado de performance para exibir.</p>
        )}
      </div>
    </div>
  );
};

export default TeamPerformance;
