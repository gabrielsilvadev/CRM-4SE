
import React from 'react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Activity, User } from 'lucide-react';

const ActiveLeadsReport = ({ leads, allUsers, selectedUserFilter }) => {
  const activeLeadsByCollaborator = allUsers
    .filter(user => user.role === 'COLABORADOR')
    .map(user => {
      const userLeads = leads.filter(lead => lead.assignedTo === user.name);
      return {
        ...user,
        leads: userLeads,
        leadCount: userLeads.length
      };
    })
    .filter(user => user.leadCount > 0)
    .sort((a, b) => b.leadCount - a.leadCount);
  
  const singleUserView = selectedUserFilter !== 'all';

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 h-full">
      <div className="flex items-center gap-3 mb-6">
        <Activity className="w-6 h-6 text-blue-600" />
        <h2 className="text-xl font-bold text-slate-900">Leads Ativos por Colaborador</h2>
      </div>
      <div className="max-h-[400px] overflow-y-auto pr-2">
        {activeLeadsByCollaborator.length > 0 ? (
          <Accordion type="multiple" defaultValue={singleUserView ? activeLeadsByCollaborator.map(u => u.id) : []}>
            {activeLeadsByCollaborator.map(user => (
              <AccordionItem key={user.id} value={user.id}>
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center gap-3">
                      <User className="w-5 h-5 text-slate-500" />
                      <span className="font-semibold text-slate-800">{user.name}</span>
                    </div>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold mr-2 px-2.5 py-0.5 rounded-full">
                      {user.leadCount} {user.leadCount === 1 ? 'lead' : 'leads'}
                    </span>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2 pl-6 pr-2 pt-2 border-l-2 border-blue-200 ml-2">
                    {user.leads.map(lead => (
                      <div key={lead.id} className="flex items-center justify-between bg-slate-50 p-2 rounded-md">
                        <p className="font-medium text-sm text-slate-700">{lead.name}</p>
                        <span className="text-xs font-semibold capitalize text-slate-600 bg-slate-200 px-2 py-1 rounded-full">{lead.stage}</span>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <p className="text-center text-slate-500 py-8">Nenhum lead sendo trabalhado no momento.</p>
        )}
      </div>
    </div>
  );
};

export default ActiveLeadsReport;
