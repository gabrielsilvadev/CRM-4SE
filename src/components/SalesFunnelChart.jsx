import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp } from 'lucide-react';

const pipelineStages = [
  { id: 'novo', title: 'Novo Lead', color: '#3b82f6' },
  { id: 'contato', title: 'Contato', color: '#6366f1' },
  { id: 'proposta', title: 'Proposta', color: '#8b5cf6' },
  { id: 'negociacao', title: 'Negociação', color: '#ec4899' },
  { id: 'fechado', title: 'Ganhos', color: '#10b981' },
  { id: 'perdido', title: 'Perdidos', color: '#64748b' },
];

const SalesFunnelChart = ({ leads }) => {
  const data = pipelineStages.map(stage => ({
    name: stage.title,
    leads: leads.filter(lead => lead.stage === stage.id).length,
    fill: stage.color,
  }));

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <div className="flex items-center gap-3 mb-6">
        <TrendingUp className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-bold text-slate-900">Funil de Vendas</h2>
      </div>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={100} tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ fill: 'rgba(241, 245, 249, 0.5)' }}
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: '0.75rem',
              }}
            />
            <Bar dataKey="leads" name="Leads" barSize={20} radius={[0, 10, 10, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SalesFunnelChart;