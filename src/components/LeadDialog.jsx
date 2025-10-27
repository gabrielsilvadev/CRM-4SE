
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Mail, Phone, Building, DollarSign, Tag, Users } from 'lucide-react';

const LeadDialog = ({ isOpen, onClose, onSave, lead = null, users, currentUser }) => {
  const [formData, setFormData] = useState({});
  
  const isAdmin = currentUser?.role === 'ADMIN';

  useEffect(() => {
    if (isOpen) {
      if (lead) {
        setFormData({
          id: lead.id,
          name: lead.name || '',
          email: lead.email || '',
          phone: lead.phone || '',
          company: lead.company || '',
          value: lead.value || '0',
          stage: lead.stage || 'novo',
          assigned_to_id: lead.assigned_to_id || '',
        });
      } else {
        setFormData({
          name: '',
          email: '',
          phone: '',
          company: '',
          value: '0',
          stage: 'novo',
          assigned_to_id: isAdmin ? '' : currentUser.id,
        });
      }
    }
  }, [lead, isOpen, isAdmin, currentUser]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };
  
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({...prev, [id]: value }));
  };
  
  const handleSelectChange = (id, value) => {
    setFormData(prev => ({...prev, [id]: value }));
  };

  const renderInputWithIcon = (id, placeholder, value, onChange, Icon, type = 'text', required = false) => (
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
      <Input
        id={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className="pl-10"
      />
    </div>
  );

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl p-0">
        <DialogHeader className="p-6 pb-4">
          <DialogTitle className="text-2xl font-bold">{lead ? 'Editar Lead' : 'Adicionar Novo Lead'}</DialogTitle>
          <DialogDescription>Preencha os detalhes abaixo para gerenciar o lead.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="px-6 pb-6 space-y-6 overflow-y-auto max-h-[70vh]">
          {/* Section: Contact Info */}
          <div className="space-y-4 p-4 border rounded-lg bg-slate-50/50">
            <h3 className="text-sm font-semibold text-slate-600">Informações de Contato</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Lead *</Label>
                {renderInputWithIcon('name', 'Nome completo', formData.name, handleChange, User, 'text', true)}
              </div>
              <div className="space-y-2">
                <Label htmlFor="company">Empresa</Label>
                {renderInputWithIcon('company', 'Nome da empresa', formData.company, handleChange, Building)}
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                {renderInputWithIcon('email', 'email@exemplo.com', formData.email, handleChange, Mail, 'email')}
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Telefone</Label>
                {renderInputWithIcon('phone', '(99) 99999-9999', formData.phone, handleChange, Phone)}
              </div>
            </div>
          </div>
          
          {/* Section: Deal Info */}
          <div className="space-y-4 p-4 border rounded-lg bg-slate-50/50">
             <h3 className="text-sm font-semibold text-slate-600">Detalhes do Negócio</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="value">Valor Inicial (R$)</Label>
                  {renderInputWithIcon('value', '0,00', formData.value, handleChange, DollarSign, 'number')}
                </div>
                {isAdmin && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="stage">Etapa da Venda</Label>
                      <Select value={formData.stage} onValueChange={(value) => handleSelectChange('stage', value)}>
                        <SelectTrigger className="w-full">
                           <div className="flex items-center gap-3">
                             <Tag className="w-5 h-5 text-slate-400" />
                             <SelectValue placeholder="Selecione uma etapa" />
                           </div>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="novo">Novo</SelectItem>
                          <SelectItem value="contato">Contato Inicial</SelectItem>
                          <SelectItem value="proposta">Proposta Enviada</SelectItem>
                          <SelectItem value="negociacao">Negociação</SelectItem>
                          <SelectItem value="ganho">Ganho</SelectItem>
                          <SelectItem value="perdido">Perdido</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="assigned_to_id">Responsável</Label>
                      <Select value={formData.assigned_to_id} onValueChange={(value) => handleSelectChange('assigned_to_id', value)}>
                        <SelectTrigger>
                           <div className="flex items-center gap-3">
                             <Users className="w-5 h-5 text-slate-400" />
                             <SelectValue placeholder="Selecione um responsável" />
                           </div>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="">Não Atribuído</SelectItem>
                          {users.filter(user => user.role === 'COLABORADOR').map(user => (
                            <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </>
                )}
              </div>
          </div>
        </form>
         <DialogFooter className="p-6 pt-0 mt-4 border-t bg-white sticky bottom-0">
            <div className="flex gap-3 w-full">
                <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                  Cancelar
                </Button>
                <Button onClick={handleSubmit} className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
                  {lead ? 'Salvar Alterações' : 'Criar Lead'}
                </Button>
            </div>
          </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default LeadDialog;
