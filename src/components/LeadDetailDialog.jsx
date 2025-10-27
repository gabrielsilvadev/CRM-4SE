
import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Info, MessageSquare, CheckSquare, Package } from 'lucide-react';
import LeadDetailsTab from '@/components/LeadDetailsTab';
import LeadNotes from '@/components/LeadNotes';
import LeadTasks from '@/components/LeadTasks';
import LeadProducts from '@/components/LeadProducts';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';

const LeadDetailDialog = ({ isOpen, onClose, lead, onUpdateLead, users, availableProducts, currentUser }) => {
  const { toast } = useToast();
  const [internalLead, setInternalLead] = useState(lead);
  
  const [notes, setNotes] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [leadProducts, setLeadProducts] = useState([]);

  useEffect(() => {
    setInternalLead(lead);
    if (lead?.id) {
        // fetch related data
        const fetchRelatedData = async () => {
            const [notesRes, tasksRes, productsRes] = await Promise.all([
                supabase.from('lead_notes').select('*, author:users(id, name)').eq('lead_id', lead.id).order('created_at', { ascending: false }),
                supabase.from('lead_tasks').select('*').eq('lead_id', lead.id).order('created_at', { ascending: false }),
                supabase.from('lead_products').select('*, product:products(*)').eq('lead_id', lead.id),
            ]);
            setNotes(notesRes.data || []);
            setTasks(tasksRes.data || []);
            setLeadProducts(productsRes.data.map(p => p.product) || []);
        };
        fetchRelatedData();
    }
  }, [lead]);


  const handleNoteAdd = async (newNoteContent) => {
    const { data, error } = await supabase
      .from('lead_notes')
      .insert({
        lead_id: internalLead.id,
        author_id: currentUser.id,
        content: newNoteContent,
      })
      .select('*, author:users(id, name)')
      .single();
    
    if (error) {
      toast({ title: "Erro", description: "Não foi possível adicionar a nota.", variant: 'destructive' });
    } else {
      setNotes(prev => [data, ...prev]);
      toast({ title: "Nota adicionada!" });
    }
  };
  
  const handleTaskUpdate = async (updatedTasks) => {
    // This needs more complex logic to diff arrays and update/insert/delete
    // For now, let's just show optimistic update
    setTasks(updatedTasks);
    toast({ title: "Tarefas atualizadas (demo)"});
  };
  
  const handleProductsUpdate = async (updatedProducts) => {
    // This is also complex. Needs to delete and insert into lead_products join table
    setLeadProducts(updatedProducts);
    toast({ title: "Produtos atualizados (demo)"});
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 bg-white shadow-2xl rounded-2xl">
        <DialogHeader className="p-6 border-b">
          <DialogTitle className="text-3xl font-bold text-slate-900">{internalLead?.name}</DialogTitle>
          {internalLead?.company && <DialogDescription className="text-lg text-slate-600">{internalLead.company}</DialogDescription>}
        </DialogHeader>
        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="details" className="h-full flex flex-col">
            <div className="px-6 py-2 border-b">
              <TabsList className="grid w-full grid-cols-4 bg-slate-100">
                <TabsTrigger value="details"><Info className="w-4 h-4 mr-2"/>Detalhes</TabsTrigger>
                <TabsTrigger value="products"><Package className="w-4 h-4 mr-2"/>Produtos</TabsTrigger>
                <TabsTrigger value="notes"><MessageSquare className="w-4 h-4 mr-2"/>Notas</TabsTrigger>
                <TabsTrigger value="tasks"><CheckSquare className="w-4 h-4 mr-2"/>Tarefas</TabsTrigger>
              </TabsList>
            </div>
            
            <TabsContent value="details" className="flex-1 overflow-y-auto p-8 bg-slate-50/50">
              <LeadDetailsTab lead={internalLead} />
            </TabsContent>
            
            <TabsContent value="products" className="flex-1 overflow-hidden m-0">
              <LeadProducts 
                leadProducts={leadProducts}
                availableProducts={availableProducts}
                onUpdateProducts={handleProductsUpdate}
              />
            </TabsContent>

            <TabsContent value="notes" className="flex-1 overflow-hidden m-0">
              <LeadNotes notes={notes} onAddNote={handleNoteAdd} />
            </TabsContent>
            
            <TabsContent value="tasks" className="flex-1 overflow-hidden m-0">
              <LeadTasks tasks={tasks} onUpdateTasks={handleTaskUpdate} />
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LeadDetailDialog;
