
import React from 'react';
import { Award, Target, DollarSign } from 'lucide-react';

const getTrophy = (index) => {
  if (index === 0) return <Award className="w-5 h-5 text-amber-400" />;
  if (index === 1) return <Award className="w-5 h-5 text-slate-400" />;
  if (index === 2) return <Award className="w-5 h-5 text-amber-600" />;
  return <span className="text-sm font-bold text-slate-400 w-5 text-center">{index + 1}</span>;
};

const TeamPerformanceRanking = ({ performanceData }) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <div className="flex items-center gap-3 mb-6">
        <Award className="w-6 h-6 text-purple-600" />
        <h2 className="text-xl font-bold text-slate-900">Ranking de Fechamento</h2>
      </div>
      <div className="space-y-4">
        {performanceData.map((user, index) => (
          <div key={user.id} className="flex items-center gap-4 bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div className="flex-shrink-0">
              {getTrophy(index)}
            </div>
            <div className="flex-grow">
              <p className="font-semibold text-slate-800">{user.name}</p>
              <div className="flex items-center gap-4 text-sm text-slate-600 mt-1">
                <div className="flex items-center gap-1.5" title="Leads Ganhos">
                  <Target className="w-4 h-4 text-emerald-500" />
                  <span className="font-medium">{user.wonCount}</span>
                </div>
                <div className="flex items-center gap-1.5" title="Valor Total Gerado">
                  <DollarSign className="w-4 h-4 text-green-500" />
                  <span className="font-medium">R$ {user.wonValue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}</span>
                </div>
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

export default TeamPerformanceRanking;
