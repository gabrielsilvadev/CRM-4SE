import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Trash2, PlusCircle, Calendar, Flag, CheckSquare } from 'lucide-react';
import { Label } from '@/components/ui/label';

const LeadTasks = ({ tasks, onUpdateTasks }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [showForm, setShowForm] = useState(false);
  
  const handleAddTask = () => {
    if (newTaskTitle.trim() && newStartDate && newEndDate) {
      const newTask = {
        id: `task_${Date.now()}`,
        title: newTaskTitle.trim(),
        startDate: newStartDate,
        endDate: newEndDate,
        completed: false,
      };
      onUpdateTasks([...tasks, newTask]);
      setNewTaskTitle('');
      setNewStartDate('');
      setNewEndDate('');
      setShowForm(false);
    }
  };
  
  const handleToggleTask = (taskId) => {
    const updatedTasks = tasks.map(task =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    onUpdateTasks(updatedTasks);
  };

  const handleDeleteTask = (taskId) => {
    const updatedTasks = tasks.filter(task => task.id !== taskId);
    onUpdateTasks(updatedTasks);
  };
  
  const sortedTasks = [...tasks].sort((a, b) => a.completed - b.completed || new Date(a.endDate) - new Date(b.endDate));

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {sortedTasks.map((task, index) => {
          const isOverdue = !task.completed && new Date(task.endDate) < new Date();
          return (
            <motion.div
              key={task.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-start gap-4 bg-white p-4 rounded-xl shadow-sm border transition-all ${task.completed ? 'opacity-60 bg-slate-100' : 'hover:shadow-md'}`}
            >
              <Checkbox
                id={`task-${task.id}`}
                checked={task.completed}
                onCheckedChange={() => handleToggleTask(task.id)}
                className="w-5 h-5 mt-1"
              />
              <div className="flex-1">
                <label
                  htmlFor={`task-${task.id}`}
                  className={`font-medium text-slate-800 cursor-pointer text-base ${task.completed ? 'line-through text-slate-500' : ''}`}
                >
                  {task.title}
                </label>
                <div className={`flex items-center gap-2 text-sm mt-1 ${isOverdue ? 'text-red-600 font-semibold' : 'text-slate-500'}`}>
                    <Calendar className="w-4 h-4" />
                    <span>{new Date(task.startDate).toLocaleDateString('pt-BR')} até {new Date(task.endDate).toLocaleDateString('pt-BR')}</span>
                    {isOverdue && <Flag className="w-4 h-4" />}
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={() => handleDeleteTask(task.id)} className="text-slate-400 hover:text-red-500 hover:bg-red-50">
                <Trash2 className="w-4 h-4" />
              </Button>
            </motion.div>
          );
        })}

        {!showForm && sortedTasks.length === 0 && (
           <div className="text-center text-slate-500 h-full flex flex-col items-center justify-center">
            <CheckSquare className="w-16 h-16 text-slate-300 mb-4" />
            <h3 className="font-semibold text-lg">Nenhuma tarefa agendada</h3>
            <p className="text-sm">Clique abaixo para criar a primeira tarefa para este lead.</p>
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-white shadow-inner-top">
        {showForm ? (
          <div className="space-y-4 p-2 bg-slate-100 rounded-lg">
            <Input
              placeholder="Descreva a tarefa..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="text-base"
            />
            <div className="grid grid-cols-2 gap-4">
              <div>
                  <Label htmlFor="start-date" className="text-xs font-semibold">Início</Label>
                  <Input
                    id="start-date"
                    type="date"
                    value={newStartDate}
                    onChange={(e) => setNewStartDate(e.target.value)}
                  />
              </div>
              <div>
                  <Label htmlFor="end-date" className="text-xs font-semibold">Fim</Label>
                  <Input
                    id="end-date"
                    type="date"
                    value={newEndDate}
                    onChange={(e) => setNewEndDate(e.target.value)}
                  />
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Cancelar</Button>
              <Button onClick={handleAddTask} className="flex-1" disabled={!newTaskTitle || !newStartDate || !newEndDate}>Adicionar</Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" onClick={() => setShowForm(true)} className="w-full text-base py-3 h-auto">
            <PlusCircle className="w-5 h-5 mr-2" />
            Nova Tarefa
          </Button>
        )}
      </div>
    </div>
  );
};

export default LeadTasks;