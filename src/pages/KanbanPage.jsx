
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Trello, Users } from 'lucide-react';
import Layout from '@/components/Layout';
import KanbanBoard from '@/components/KanbanBoard';
import { useToast } from '@/components/ui/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const KanbanPage = () => {
  const [allLeads, setAllLeads] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedUserFilter, setSelectedUserFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const { user: authUser } = useAuth();
  const [currentUser, setCurrentUser] = useState(null);

  const fetchCurrentUserAndData = useCallback(async () => {
    if (!authUser) {
      setLoading(false);
      return;
    }
    setLoading(true);

    const { data: userProfile, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (userError) {
      console.error('Error fetching current user:', userError);
      setLoading(false);
      return;
    }
    setCurrentUser(userProfile);

    const isAdmin = userProfile?.role === 'ADMIN';

    // Set initial filter based on role
    if (isAdmin && !selectedUserFilter) {
      setSelectedUserFilter('all');
    } else if (!isAdmin) {
      setSelectedUserFilter(userProfile.id);
    }
    
    // RLS will handle what leads are visible
    const [leadsRes, usersRes] = await Promise.all([
      supabase.from('leads').select('*, assigned_to:users(id, name)'),
      supabase.from('users').select('*'),
    ]);
    
    if (leadsRes.error) console.error('Error fetching leads:', leadsRes.error);
    if (usersRes.error) console.error('Error fetching users:', usersRes.error);
    
    setAllLeads(leadsRes.data || []);
    setAllUsers(usersRes.data || []);
    setLoading(false);

  }, [authUser, selectedUserFilter]);


  useEffect(() => {
    fetchCurrentUserAndData();
  }, [fetchCurrentUserAndData]);

  const isAdmin = useMemo(() => currentUser?.role === 'ADMIN', [currentUser]);

  const updateLeadsAndStorage = async (updatedLeads, showToast = true) => {
    // With Supabase, we don't manually update state like this.
    // The component that moves the lead should handle the DB update,
    // and we can refetch the data.
    await fetchCurrentUserAndData();

    if (showToast) {
      toast({
        title: "Kanban Atualizado!",
        description: "A etapa do lead foi alterada.",
      });
    }
  };

  const visibleLeads = useMemo(() => {
    if (loading || !currentUser) return [];

    const assignedLeads = allLeads.filter(lead => lead.assigned_to_id);

    if (isAdmin) {
      if (selectedUserFilter === 'all') {
        return assignedLeads;
      }
      return assignedLeads.filter(lead => lead.assigned_to_id === selectedUserFilter);
    }
    // Collaborator always sees their own leads on the Kanban board.
    return assignedLeads.filter(lead => lead.assigned_to_id === currentUser.id);
  }, [allLeads, isAdmin, selectedUserFilter, currentUser, loading]);


  if (loading) {
    return <Layout><div className="flex items-center justify-center p-10"><p>Carregando quadro Kanban...</p></div></Layout>;
  }

  return (
    <>
      <Helmet>
        <title>Kanban - CRM 4SE</title>
        <meta name="description" content="Visualize e gerencie seu pipeline de vendas com o quadro Kanban." />
      </Helmet>
      <Layout>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
                <Trello className="w-8 h-8" />
                Quadro Kanban
              </h1>
              <p className="text-slate-600">
                {isAdmin ? 'Gerencie o pipeline de vendas de toda a equipe.' : 'Arraste os cards para atualizar o status dos seus leads.'}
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
                    <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <KanbanBoard leads={visibleLeads} onUpdateLeads={updateLeadsAndStorage} allLeads={allLeads} />
          
        </motion.div>
      </Layout>
    </>
  );
};

export default KanbanPage;
