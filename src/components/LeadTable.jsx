
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MoreHorizontal, Edit, Trash2, Eye, Hand } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const stageColors = {
  novo: 'bg-blue-100 text-blue-800',
  contato: 'bg-indigo-100 text-indigo-800',
  proposta: 'bg-purple-100 text-purple-800',
  negociacao: 'bg-pink-100 text-pink-800',
  ganho: 'bg-emerald-100 text-emerald-800',
  perdido: 'bg-slate-100 text-slate-800',
};

const stageLabels = {
  novo: 'Novo',
  contato: 'Contato',
  proposta: 'Proposta',
  negociacao: 'Negociação',
  ganho: 'Ganho',
  perdido: 'Perdido',
};


const LeadTable = ({ leads, users, onEdit, onDelete, onView, onAssign, currentUser }) => {
  const [deletingLead, setDeletingLead] = useState(null);

  const isAdmin = currentUser?.role === 'ADMIN';

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Lead</th>
                {isAdmin && <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Responsável</th>}
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Etapa</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Valor (R$)</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {leads.map((lead, index) => {
                return (
                  <motion.tr 
                    key={lead.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-900">{lead.name}</div>
                      <div className="text-sm text-slate-500">{lead.company}</div>
                    </td>
                    {isAdmin && (
                        <td className="px-6 py-4">
                            {lead.assigned_to ? (
                                <div className="flex items-center gap-2">
                                    <span className="font-medium text-sm text-slate-700">{lead.assigned_to.name}</span>
                                </div>
                            ) : (
                                <span className="text-sm text-slate-500">Nenhum</span>
                            )}
                        </td>
                    )}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${stageColors[lead.stage] || 'bg-gray-100 text-gray-800'}`}>
                        {stageLabels[lead.stage] || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-800 font-medium">
                      {parseFloat(lead.value || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 text-right">
                       <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {(!isAdmin && !lead.assigned_to_id) && (
                                <>
                                  <DropdownMenuItem onClick={() => onAssign(lead.id)}>
                                    <Hand className="mr-2 h-4 w-4 text-blue-500" />
                                    Pegar Lead
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                </>
                            )}
                            <DropdownMenuItem onClick={() => onView(lead)}>
                              <Eye className="mr-2 h-4 w-4" />
                              Ver Detalhes
                            </DropdownMenuItem>
                            {isAdmin && (
                                <>
                                    <DropdownMenuItem onClick={() => onEdit(lead)}>
                                      <Edit className="mr-2 h-4 w-4" />
                                      Editar
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setDeletingLead(lead)} className="text-red-600 focus:text-red-600">
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Excluir
                                    </DropdownMenuItem>
                                </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {leads.length === 0 && (
            <div className="text-center py-10 px-6">
                <p className="text-slate-500">Nenhum lead encontrado.</p>
                {!isAdmin && <p className="text-sm text-slate-400 mt-2">O pool de leads está vazio no momento. Volte mais tarde!</p>}
            </div>
        )}
      </div>

       <AlertDialog open={!!deletingLead} onOpenChange={() => setDeletingLead(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o lead "{deletingLead?.name}"? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deletingLead) onDelete(deletingLead.id);
                setDeletingLead(null);
              }}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default LeadTable;
