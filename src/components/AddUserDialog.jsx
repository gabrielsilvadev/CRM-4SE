
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { User, Mail } from 'lucide-react';
import { motion } from 'framer-motion';

const AddUserDialog = ({ isOpen, onClose, onAddUser }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email.trim().toLowerCase() === email.trim().toLowerCase())) {
      toast({
        title: "Email já existe",
        description: "Este email já está cadastrado no sistema.",
        variant: "destructive",
      });
      return;
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      role: 'COLABORADOR',
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    onAddUser(newUser);
    onClose();
    setName('');
    setEmail('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden rounded-xl shadow-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="bg-white"
        >
          <DialogHeader className="p-6 border-b border-slate-200">
            <DialogTitle className="text-2xl font-bold text-slate-900">Adicionar Novo Colaborador</DialogTitle>
            <DialogDescription className="text-slate-600">
              Crie uma conta para um novo membro da equipe. O acesso será via email.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="space-y-2">
              <Label htmlFor="new-user-name" className="text-sm font-semibold text-slate-700">Nome Completo *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="new-user-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="Nome completo do colaborador"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-user-email" className="text-sm font-semibold text-slate-700">Email (Login) *</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <Input
                  id="new-user-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
                  placeholder="email.colaborador@dominio.com"
                />
              </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row sm:justify-end gap-3 mt-6">
              <Button type="button" variant="outline" onClick={onClose} className="w-full sm:w-auto text-base">Cancelar</Button>
              <Button type="submit" className="w-full sm:w-auto bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-base hover:opacity-90 transition-opacity">Adicionar Colaborador</Button>
            </DialogFooter>
          </form>
        </motion.div>
      </DialogContent>
    </Dialog>
  );
};

export default AddUserDialog;
