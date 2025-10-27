import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Mail, User, CheckSquare, Clock } from 'lucide-react';

const KanbanCard = ({ lead, isDragging }) => {

  const getNextTask = () => {
    if (!lead.tasks || lead.tasks.length === 0) return null;
    const upcomingTasks = lead.tasks
      .filter(task => !task.completed && new Date(task.endDate) >= new Date())
      .sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
    return upcomingTasks[0];
  };

  const nextTask = getNextTask();
  const totalTasks = lead.tasks?.length || 0;
  const completedTasks = lead.tasks?.filter(t => t.completed).length || 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-lg p-4 shadow-sm border border-slate-200 cursor-pointer hover:shadow-md hover:-translate-y-1 transition-all ${
        isDragging ? 'shadow-xl rotate-2 scale-105' : ''
      }`}
    >
      <h4 className="font-semibold text-slate-900 mb-2 truncate">{lead.name}</h4>
      
      <div className="space-y-2 text-sm text-slate-600">
        {lead.company && (
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" />
            <span className="truncate">{lead.company}</span>
          </div>
        )}
        
        {lead.assignedTo && (
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-400" />
            <span className="truncate">{lead.assignedTo}</span>
          </div>
        )}
      </div>

      {(lead.value > 0 || totalTasks > 0) && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          {lead.value > 0 && (
            <span className="font-semibold text-emerald-600">
              R$ {parseFloat(lead.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          )}
          {totalTasks > 0 && (
             <div className="flex items-center gap-1 text-slate-500" title={`${completedTasks} de ${totalTasks} tarefas concluídas`}>
                <CheckSquare className="w-3.5 h-3.5" />
                <span>{completedTasks}/{totalTasks}</span>
            </div>
          )}
        </div>
      )}

      {nextTask && (
        <div className="mt-2 text-xs flex items-center gap-1.5 text-amber-600 bg-amber-50 p-1.5 rounded-md">
            <Clock className="w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">{nextTask.title} (Até {new Date(nextTask.endDate).toLocaleDateString('pt-BR')})</span>
        </div>
      )}
    </motion.div>
  );
};

export default KanbanCard;