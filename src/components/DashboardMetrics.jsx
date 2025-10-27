
import React from 'react';
import { motion } from 'framer-motion';
import { Users, Workflow, Target, DollarSign, Percent } from 'lucide-react';

const MetricCard = ({ title, value, icon: Icon, color, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden"
  >
    <div className={`absolute top-0 left-0 h-1 bg-gradient-to-r ${color} w-full`}></div>
    <div className="flex items-center justify-between">
      <h3 className="text-sm font-medium text-slate-600">{title}</h3>
      <Icon className={`w-5 h-5 bg-gradient-to-r ${color} bg-clip-text text-transparent`} />
    </div>
    <p className="text-3xl font-bold text-slate-900 mt-2">{value}</p>
  </motion.div>
);

const DashboardMetrics = ({ leads }) => {
  const totalLeadsInView = leads.length;
  const workingLeadsCount = leads.filter(l => l.stage && !['fechado', 'perdido'].includes(l.stage)).length;
  const wonLeads = leads.filter(l => l.stage === 'fechado');
  
  const totalWonLeads = wonLeads.length;
  const totalRevenue = wonLeads.reduce((sum, lead) => sum + (parseFloat(lead.value) || 0), 0);
  
  // Fórmula corrigida: (Ganhos / Total de Leads na Carteira) * 100
  // O total de leads na carteira (denominador) é o total de leads na visão atual do filtro.
  const conversionRate = totalLeadsInView > 0 ? ((totalWonLeads / totalLeadsInView) * 100).toFixed(1) : 0;

  const metrics = [
    { title: "Leads na Visão", value: totalLeadsInView, icon: Users, color: "from-blue-500 to-blue-600" },
    { title: "Sendo Trabalhados", value: workingLeadsCount, icon: Workflow, color: "from-pink-500 to-pink-600" },
    { title: "Leads Ganhos", value: totalWonLeads, icon: Target, color: "from-emerald-500 to-emerald-600" },
    { title: "Receita Gerada", value: `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`, icon: DollarSign, color: "from-green-500 to-green-600" },
    { title: "Taxa de Conversão", value: `${conversionRate}%`, icon: Percent, color: "from-indigo-500 to-indigo-600" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {metrics.map((metric, index) => (
        <MetricCard key={metric.title} {...metric} delay={index * 0.1} />
      ))}
    </div>
  );
};

export default DashboardMetrics;
