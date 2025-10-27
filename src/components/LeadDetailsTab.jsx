
import React from 'react';
import { User, DollarSign, Tag, Mail, Phone, Calendar } from 'lucide-react';

const DetailItem = ({ icon, label, value, valueClassName = '' }) => {
  const Icon = icon;
  return (
    <div className="flex items-start gap-4 p-4 bg-white rounded-lg border">
      <Icon className="w-6 h-6 text-slate-400 mt-1 flex-shrink-0" />
      <div>
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <p className={`font-semibold text-slate-900 ${valueClassName}`}>{value}</p>
      </div>
    </div>
  );
};

const LeadDetailsTab = ({ lead }) => {
  if (!lead) return null;

  const stageDisplay = {
    novo: 'Novo',
    contato: 'Contato Inicial',
    proposta: 'Proposta Enviada',
    negociacao: 'Negociação',
    fechado: 'Fechado',
    perdido: 'Perdido',
  };
  
  const totalValue = lead.products?.reduce((sum, p) => sum + parseFloat(p.price || 0), 0) ?? parseFloat(lead.value || 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <DetailItem icon={User} label="Responsável" value={lead.assignedTo || 'Nenhum'} />
      <DetailItem icon={DollarSign} label="Valor Total" value={`R$ ${totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`} valueClassName="text-emerald-600 font-bold" />
      <DetailItem icon={Tag} label="Etapa Atual" value={stageDisplay[lead.stage] || 'N/A'} />
      {lead.email && <DetailItem icon={Mail} label="Email" value={lead.email} />}
      {lead.phone && <DetailItem icon={Phone} label="Telefone" value={lead.phone} />}
      {lead.createdAt && <DetailItem icon={Calendar} label="Criado em" value={new Date(lead.createdAt).toLocaleDateString('pt-BR')} />}
    </div>
  );
};

export default LeadDetailsTab;
