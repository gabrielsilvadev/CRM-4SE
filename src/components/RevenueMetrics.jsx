
import React from 'react';
import { motion } from 'framer-motion';
import { Users, Workflow, PlayCircle, TrendingUp, Target, DollarSign } from 'lucide-react';

const RevenueMetrics = ({ leads, teamPerformanceData, isAdmin, selectedUserFilter }) => {
  
  // Use the pre-calculated team performance data as the source of truth
  const totalWonLeads = teamPerformanceData.reduce((sum, user) => sum + user.wonCount, 0);
  const totalWonValue = teamPerformanceData.reduce((sum, user) => sum + user.wonValue, 0);

  // For other metrics, we can use the 'leads' prop which is already filtered
  const totalLeads = leads.length;
  const leadsEmAndamento = leads.filter(l => l.stage && !['novo', 'fechado', 'perdido'].includes(l.stage)).length;
  const leadsPendentes = leads.filter(l => !l.stage || l.stage === 'novo').length;
  
  // Calculate conversion rate based on the filtered leads
  const closedLeadsCount = leads.filter(l => l.stage === 'fechado').length;
  const totalConsideredForConversion = leads.filter(l => l.stage && l.stage !== 'novo').length;
  const conversionRate = totalConsideredForConversion > 0 ? ((closedLeadsCount / totalConsideredForConversion) * 100).toFixed(1) : 0;

  const stats = [
    {
      title: 'Leads na Visão',
      value: totalLeads,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
    },
    {
      title: 'Sendo Trabalhados',
      value: leadsEmAndamento,
      icon: Workflow,
      color: 'from-pink-500 to-pink-600',
    },
    {
      title: 'Faltam Iniciar',
      value: leadsPendentes,
      icon: PlayCircle,
      color: 'from-amber-500 to-amber-600',
    },
    {
      title: 'Taxa de Conversão',
      value: `${conversionRate}%`,
      icon: TrendingUp,
      color: 'from-indigo-500 to-indigo-600',
    },
  ];

  // Add global stats only for Admin on the "All" view
  if (isAdmin && selectedUserFilter === 'all') {
    stats.push(
      {
        title: 'Total Ganhos (Global)',
        value: totalWonLeads,
        icon: Target,
        color: 'from-emerald-500 to-emerald-600',
      },
      {
        title: 'Valor Ganho (Global)',
        value: `R$ ${totalWonValue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}`,
        icon: DollarSign,
        color: 'from-green-500 to-green-600',
      }
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-shadow relative overflow-hidden"
          >
            <div className={`absolute top-0 left-0 h-1 bg-gradient-to-r ${stat.color} w-full`}></div>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-slate-600">{stat.title}</h3>
              <Icon className={`w-5 h-5 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
            </div>
            <p className="text-3xl font-bold text-slate-900 mt-2">{stat.value}</p>
          </motion.div>
        );
      })}
    </div>
  );
};

export default RevenueMetrics;
