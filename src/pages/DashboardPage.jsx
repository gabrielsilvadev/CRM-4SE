
import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import Layout from '@/components/Layout';
import { Users } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import DashboardMetrics from '@/components/DashboardMetrics';
import TeamPerformanceRanking from '@/components/TeamPerformanceRanking';
import ActiveLeadsReport from '@/components/ActiveLeadsReport';

const DashboardPage = ({ onLogout }) => {
  const [allLeads, setAllLeads] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserFilter, setSelectedUserFilter] = useState('all');
  
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  const isAdmin = currentUser.role === 'ADMIN';

  useEffect(() => {
    const storedLeads = JSON.parse(localStorage.getItem('leads') || '[]');
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    setAllLeads(storedLeads);
    setAllUsers(storedUsers);
    
    // Para Colaborador, o filtro é sempre seus próprios dados
    if (!isAdmin) {
      setSelectedUserFilter(currentUser.name);
    }
  }, [isAdmin, currentUser.name]);

  const filteredLeadsForMetrics = useMemo(() => {
    if (isAdmin) {
      if (selectedUserFilter !== 'all') {
        return allLeads.filter(lead => lead.assignedTo === selectedUserFilter);
      }
      return allLeads; // Admin com "Visão Global"
    }
    // Colaborador vê apenas os seus leads
    return allLeads.filter(lead => lead.assignedTo === currentUser.name);
  }, [allLeads, isAdmin, selectedUserFilter, currentUser.name]);

  const teamPerformanceData = useMemo(() => {
    // A performance da equipe é sempre global, visível apenas para o Admin
    const collaborators = allUsers.filter(u => u.role === 'COLABORADOR');

    const data = collaborators.map(user => {
      const userLeads = allLeads.filter(lead => lead.assignedTo && lead.assignedTo.toLowerCase() === user.name.toLowerCase());
      const wonLeads = userLeads.filter(lead => lead.stage === 'fechado');
      const wonValue = wonLeads.reduce((sum, lead) => sum + (parseFloat(lead.value) || 0), 0);
      
      return {
        id: user.id,
        name: user.name,
        wonCount: wonLeads.length,
        wonValue: wonValue,
      };
    }).sort((a, b) => b.wonValue - a.wonValue);

    if (isAdmin && selectedUserFilter !== 'all') {
      return data.filter(d => d.name === selectedUserFilter);
    }
    
    return data;

  }, [allLeads, allUsers, isAdmin, selectedUserFilter]);

  const activeLeadsForReport = useMemo(() => {
    const activeLeads = allLeads.filter(lead => 
      lead.assignedTo && 
      lead.stage && 
      !['fechado', 'perdido'].includes(lead.stage)
    );
    
    if (isAdmin) {
        if (selectedUserFilter !== 'all') {
            return activeLeads.filter(lead => lead.assignedTo === selectedUserFilter);
        }
        return activeLeads; // Visão global para o Admin
    }
    // Visão do colaborador
    return activeLeads.filter(lead => lead.assignedTo === currentUser.name);

  }, [allLeads, isAdmin, selectedUserFilter, currentUser.name]);

  return (
    <>
      <Helmet>
        <title>Dashboard de Métricas - CRM 4SE</title>
        <meta name="description" content="Painel de BI com KPIs, performance da equipe e resultados financeiros." />
      </Helmet>
      <Layout onLogout={onLogout}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                Dashboard de Métricas
              </h1>
              <p className="text-slate-600">
                {isAdmin && selectedUserFilter !== 'all' 
                  ? `Exibindo dados para: ${selectedUserFilter}`
                  : isAdmin ? 'Seu painel de BI com os principais indicadores de performance.' : 'Sua performance de vendas em tempo real.'
                }
              </p>
            </div>
            {isAdmin && (
              <Select value={selectedUserFilter} onValueChange={setSelectedUserFilter}>
                <SelectTrigger className="w-auto bg-white min-w-[200px]">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-slate-500" />
                    <SelectValue placeholder="Filtrar por colaborador" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Visão Global</SelectItem>
                  {allUsers.filter(u => u.role === 'COLABORADOR').map(user => (
                    <SelectItem key={user.id} value={user.name}>{user.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          
          <DashboardMetrics leads={filteredLeadsForMetrics} />
          
          {isAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-1">
                <TeamPerformanceRanking performanceData={teamPerformanceData} />
              </div>
              <div className="lg:col-span-2">
                <ActiveLeadsReport 
                  leads={activeLeadsForReport} 
                  allUsers={allUsers}
                  selectedUserFilter={selectedUserFilter}
                />
              </div>
            </div>
          )}
        </motion.div>
      </Layout>
    </>
  );
};

export default DashboardPage;
