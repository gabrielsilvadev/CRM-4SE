
import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import KanbanCard from '@/components/KanbanCard';
import LeadDetailDialog from '@/components/LeadDetailDialog';

const stages = [
  { id: 'novo', title: 'Novo', color: 'from-blue-500 to-blue-600' },
  { id: 'contato', title: 'Contato Inicial', color: 'from-indigo-500 to-indigo-600' },
  { id: 'proposta', title: 'Proposta Enviada', color: 'from-purple-500 to-purple-600' },
  { id: 'negociacao', title: 'Negociação', color: 'from-pink-500 to-pink-600' },
  { id: 'fechado', title: 'Fechado', color: 'from-emerald-500 to-emerald-600' },
  { id: 'perdido', title: 'Perdido', color: 'from-slate-500 to-slate-600' },
];

const KanbanBoard = ({ leads, onUpdateLeads, allLeads }) => {
  const [selectedLead, setSelectedLead] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);

  useEffect(() => {
      const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
      const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
      setUsers(storedUsers);
      setProducts(storedProducts);
  }, []);

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId === destination.droppableId) return;

    const updatedLeads = allLeads.map(lead => {
      if (lead.id === draggableId) {
        return { ...lead, stage: destination.droppableId };
      }
      return lead;
    });

    onUpdateLeads(updatedLeads);
  };

  const handleUpdateLeadDetails = (updatedLead) => {
    const updatedAllLeads = allLeads.map(lead =>
      lead.id === updatedLead.id ? updatedLead : lead
    );
    onUpdateLeads(updatedAllLeads, false); // Não mostrar toast de "movido"
    setSelectedLead(updatedLead); // Mantém o modal aberto com os dados atualizados
  };

  const getLeadsByStage = (stageId) => {
    // A propriedade `leads` já vem filtrada da página pai (KanbanPage)
    return leads.filter(lead => lead.stage === stageId);
  };

  return (
    <>
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {stages.map((stage) => {
            const stageLeads = getLeadsByStage(stage.id);
            return (
              <div key={stage.id} className="flex flex-col">
                <div className={`bg-gradient-to-r ${stage.color} text-white px-4 py-3 rounded-t-xl shadow-md`}>
                  <h3 className="font-semibold text-sm">{stage.title}</h3>
                  <p className="text-xs opacity-90 mt-1">{stageLeads.length} leads</p>
                </div>
                
                <Droppable droppableId={stage.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`flex-1 bg-slate-50 rounded-b-xl p-3 min-h-[400px] border-2 border-t-0 ${
                        snapshot.isDraggingOver ? 'border-blue-400 bg-blue-50' : 'border-slate-200'
                      }`}
                    >
                      <div className="space-y-3">
                        {stageLeads.map((lead, index) => (
                          <Draggable key={lead.id} draggableId={lead.id} index={index}>
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={() => setSelectedLead(lead)}
                              >
                                <KanbanCard lead={lead} isDragging={snapshot.isDragging} />
                              </div>
                            )}
                          </Draggable>
                        ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {selectedLead && (
        <LeadDetailDialog
          isOpen={!!selectedLead}
          onClose={() => setSelectedLead(null)}
          lead={selectedLead}
          onUpdateLead={handleUpdateLeadDetails}
          users={users}
          availableProducts={products}
        />
      )}
    </>
  );
};

export default KanbanBoard;
