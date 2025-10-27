
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { PlusCircle, Upload, Search } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import LeadTable from '@/components/LeadTable';
import LeadDialog from '@/components/LeadDialog';
import LeadDetailDialog from '@/components/LeadDetailDialog';
import ImportLeadsDialog from '@/components/ImportLeadsDialog';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const LeadsPage = () => {
  const [leads, setLeads] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLeadDialogOpen, setIsLeadDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [viewingLead, setViewingLead] = useState(null);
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

    // Fetch current user profile from 'users' table
    const { data: userProfile, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (userError && userError.code !== 'PGRST116') { // 'PGRST116' is for 'not found'
      console.error('Error fetching current user:', userError);
      toast({ variant: 'destructive', title: 'Erro ao carregar seu perfil.' });
      setLoading(false);
      return;
    }
    setCurrentUser(userProfile);
    const isAdmin = userProfile?.role === 'ADMIN';

    // Fetch leads based on role
    let leadsQuery = supabase.from('leads').select('*, assigned_to:users(id, name)');
    
    // We can rely on RLS to filter, but explicit filtering can sometimes be clearer
    // For this case, RLS is sufficient and simpler.
    
    const [leadsRes, usersRes, productsRes] = await Promise.all([
      leadsQuery,
      supabase.from('users').select('*'),
      supabase.from('products').select('*')
    ]);

    if (leadsRes.error) console.error('Error fetching leads:', leadsRes.error);
    if (usersRes.error) console.error('Error fetching users:', usersRes.error);
    if (productsRes.error) console.error('Error fetching products:', productsRes.error);

    setLeads(leadsRes.data || []);
    setUsers(usersRes.data || []);
    setProducts(productsRes.data || []);
    
    setLoading(false);
  }, [authUser, toast]);

  useEffect(() => {
    fetchCurrentUserAndData();
  }, [fetchCurrentUserAndData]);


  const isAdmin = useMemo(() => currentUser?.role === 'ADMIN', [currentUser]);

  const visibleLeads = useMemo(() => {
    if (!currentUser) return [];
    
    if (isAdmin) {
      const unassigned = leads.filter(lead => !lead.assigned_to_id);
      const assigned = leads.filter(lead => lead.assigned_to_id);
      return [...unassigned, ...assigned].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
    }
    // Collaborator only sees unassigned leads in the pool
    return leads.filter(lead => !lead.assigned_to_id).sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  }, [leads, isAdmin, currentUser]);


  const filteredLeads = useMemo(() => {
    if (!searchTerm) return visibleLeads;
    return visibleLeads.filter(lead => 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.email && lead.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (lead.phone && lead.phone.includes(searchTerm))
    );
  }, [visibleLeads, searchTerm]);

  const handleAssignToMe = async (leadId) => {
    const { data, error } = await supabase
      .from('leads')
      .update({ assigned_to_id: currentUser.id, stage: 'novo' })
      .eq('id', leadId)
      .select('*, assigned_to:users(id, name, email)')
      .single();

    if (error) {
      toast({ variant: "destructive", title: "Erro!", description: `Não foi possível atribuir o lead. ${error.message}` });
    } else {
      toast({ title: "Lead Atribuído! ✅", description: `Você agora é o responsável pelo lead.` });
      // Remove from pool view, but we can just refetch
      fetchCurrentUserAndData();
      // Optionally open detail view
      // setViewingLead(data);
    }
  };

  const handleSaveLead = async (leadData) => {
    const { id, ...restData } = leadData;
    let result;

    const dataForDb = {
        ...restData,
        // Ensure assigned_to_id is null if the string is empty
        assigned_to_id: restData.assigned_to_id === '' ? null : restData.assigned_to_id,
        updated_at: new Date().toISOString()
    };


    if (editingLead) {
      result = await supabase.from('leads').update(dataForDb).eq('id', id).select().single();
    } else {
      const dataToInsert = {
        ...dataForDb,
        // If collaborator creates, they are the owner
        assigned_to_id: isAdmin ? dataForDb.assigned_to_id : currentUser.id,
      };
      result = await supabase.from('leads').insert(dataToInsert).select().single();
    }

    if (result.error) {
      toast({ variant: "destructive", title: "Erro!", description: `Não foi possível salvar o lead. ${result.error.message}` });
    } else {
      toast({ title: "Sucesso!", description: `Lead ${editingLead ? 'atualizado' : 'criado'} com sucesso.` });
      fetchCurrentUserAndData();
    }
    
    setIsLeadDialogOpen(false);
    setEditingLead(null);
  };
  
  const handleEditLead = (lead) => {
    setEditingLead(lead);
    setIsLeadDialogOpen(true);
  };

  const handleViewLead = (lead) => {
    setViewingLead(lead);
  };
  
  const handleDeleteLead = async (leadId) => {
    const { error } = await supabase.from('leads').delete().eq('id', leadId);
    if (error) {
      toast({ variant: "destructive", title: "Erro!", description: `Não foi possível excluir o lead. ${error.message}` });
    } else {
      toast({ title: "Lead excluído!", variant: "destructive" });
      fetchCurrentUserAndData();
    }
  };

    const handleUpdateLeadDetails = async (updatedLead) => {
    // This is more complex with Supabase, as we need to update related tables.
    // For now, let's just update the main lead table.
    const { id, notes, tasks, products: leadProducts, ...leadDetails } = updatedLead;

    const { data, error } = await supabase
        .from('leads')
        .update(leadDetails)
        .eq('id', id)
        .select()
        .single();
    
    if (error) {
        toast({ title: "Erro ao atualizar", description: error.message, variant: 'destructive' });
    } else {
        toast({ title: "Lead atualizado!" });
        fetchCurrentUserAndData(); // refetch to get all changes
        if (viewingLead) {
            // also update the viewingLead state to reflect immediate changes in the dialog
            setViewingLead(prev => ({ ...prev, ...data }));
        }
    }
  };

  if (loading) {
    return <Layout><div className="flex items-center justify-center p-10"><p>Carregando dados...</p></div></Layout>;
  }
  
  if (!currentUser) {
     return <Layout><div className="flex items-center justify-center p-10"><p>Usuário não encontrado. Redirecionando...</p></div></Layout>;
  }

  return (
    <>
      <Helmet>
        <title>{isAdmin ? 'Gestão de Leads' : 'Pool de Leads'} - CRM 4SE</title>
        <meta name="description" content="Gerencie sua lista de leads, adicione novos contatos e importe em massa." />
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
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                {isAdmin ? 'Gestão de Leads' : 'Pool de Leads'}
              </h1>
              <p className="text-slate-600">
                {isAdmin ? 'Visualize e gerencie todos os contatos da empresa.' : 'Pegue novos leads ou adicione os seus.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {isAdmin && (
                  <Button onClick={() => setIsImportDialogOpen(true)} variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Importar
                  </Button>
              )}
              <Button onClick={() => { setEditingLead(null); setIsLeadDialogOpen(true); }} className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                <PlusCircle className="w-4 h-4 mr-2" />
                Novo Lead
              </Button>
            </div>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Buscar por nome, email ou telefone..."
              className="pl-10 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <LeadTable 
            leads={filteredLeads} 
            users={users} 
            onEdit={handleEditLead} 
            onDelete={handleDeleteLead} 
            onView={handleViewLead}
            onAssign={handleAssignToMe}
            currentUser={currentUser}
          />

        </motion.div>
      </Layout>

      <LeadDialog
        isOpen={isLeadDialogOpen}
        onClose={() => {
          setIsLeadDialogOpen(false);
          setEditingLead(null);
        }}
        onSave={handleSaveLead}
        lead={editingLead}
        users={users}
        currentUser={currentUser}
      />
      
      {viewingLead && (
        <LeadDetailDialog
          isOpen={!!viewingLead}
          onClose={() => setViewingLead(null)}
          lead={viewingLead}
          onUpdateLead={handleUpdateLeadDetails}
          users={users}
          availableProducts={products}
          currentUser={currentUser}
        />
      )}
      
      {isAdmin && (
          <ImportLeadsDialog
            isOpen={isImportDialogOpen}
            onClose={() => setIsImportDialogOpen(false)}
            users={users}
            onImport={() => toast({ title: "🚧 Recurso em desenvolvimento!" })}
          />
      )}

    </>
  );
};

export default LeadsPage;
