import React from 'react';
import { motion } from 'framer-motion';
import { Users, Workflow, PlayCircle, TrendingUp, Package, XCircle } from 'lucide-react';

const StatsCards = ({ leads, products }) => {
  const totalLeads = leads.length;
  const leadsEmAndamento = leads.filter(l => l.stage && l.stage !== 'fechado' && l.stage !== 'perdido').length;
  const leadsPendentes = leads.filter(l => !l.stage || l.stage === '').length;
  
  const closedLeads = leads.filter(l => l.stage === 'fechado').length;
  const activeAndClosed = leadsEmAndamento + closedLeads;
  const conversionRate = activeAndClosed > 0 ? ((closedLeads / activeAndClosed) * 100).toFixed(1) : 0;

  const stats = [
    {
      title: 'Leads Totais',
      value: totalLeads,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'Sendo Trabalhados',
      value: leadsEmAndamento,
      icon: Workflow,
      color: 'from-pink-500 to-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      title: 'Faltam Iniciar',
      value: leadsPendentes,
      icon: PlayCircle,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-50',
    },
    {
      title: 'Taxa de Conversão',
      value: `${conversionRate}%`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <Icon className={`w-6 h-6 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
              </div>
            </div>
            <h3 className="text-sm font-medium text-slate-600 mb-1">{stat.title}</h3>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
          </motion.div>
        );
      })}
    </div>
  );
};

export default StatsCards;