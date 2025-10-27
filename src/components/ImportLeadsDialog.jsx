
import React, { useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Upload, FileSpreadsheet, ArrowRight, CheckCircle, XCircle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const crmFields = [
  { id: 'name', label: 'Nome', required: true },
  { id: 'email', label: 'Email' },
  { id: 'phone', label: 'Telefone' },
  { id: 'company', label: 'Empresa' },
  { id: 'value', label: 'Valor' },
  { id: 'stage', label: 'Etapa' },
  { id: 'assigned_to_id', label: 'ID do Responsável' },
];

const ImportLeadsDialog = ({ isOpen, onClose, onImport, users }) => {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [fileData, setFileData] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [mappings, setMappings] = useState({});
  const [importResults, setImportResults] = useState(null);
  const { toast } = useToast();

  const resetState = () => {
    setStep(1);
    setFile(null);
    setFileData([]);
    setHeaders([]);
    setMappings({});
    setImportResults(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };
  
  const parseFile = (file) => {
    const reader = new FileReader();
    const fileExtension = file.name.split('.').pop().toLowerCase();

    reader.onload = (e) => {
      let data;
      let fileHeaders;

      try {
        if (fileExtension === 'csv') {
          const result = Papa.parse(e.target.result, { header: true, skipEmptyLines: true });
          data = result.data;
          fileHeaders = result.meta.fields;
        } else {
          const workbook = XLSX.read(e.target.result, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          data = XLSX.utils.sheet_to_json(worksheet);
          fileHeaders = data.length > 0 ? Object.keys(data[0]) : [];
        }

        if (data.length === 0) {
            toast({ title: "Arquivo vazio", description: "O arquivo selecionado não contém dados.", variant: "destructive" });
            return;
        }

        setFileData(data);
        setHeaders(fileHeaders);

        const initialMappings = {};
        fileHeaders.forEach(header => {
          const matchingField = crmFields.find(field => field.label.toLowerCase() === header.toLowerCase() || field.id.toLowerCase() === header.toLowerCase());
          if (matchingField) {
            initialMappings[header] = matchingField.id;
          }
        });
        setMappings(initialMappings);
        setStep(2);

      } catch (error) {
        toast({ title: "Erro ao ler arquivo", description: "Não foi possível processar o arquivo. Verifique o formato.", variant: "destructive" });
        console.error("File parsing error:", error);
      }
    };

    if (fileExtension === 'csv') {
        reader.readAsText(file);
    } else {
        reader.readAsBinaryString(file);
    }
  };

  const processFile = (selectedFile) => {
    if (!selectedFile) return;

    const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
    if (!['csv', 'xls', 'xlsx'].includes(fileExtension)) {
      toast({
        title: "Formato inválido",
        description: "Por favor, envie um arquivo CSV, XLS ou XLSX.",
        variant: "destructive",
      });
      return;
    }

    setFile(selectedFile);
    parseFile(selectedFile);
  };

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) processFile(selectedFile);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    const selectedFile = e.dataTransfer.files?.[0];
    if (selectedFile) processFile(selectedFile);
  };

  const handleMappingChange = (header, crmFieldId) => {
    if (crmFieldId === "ignore") {
      const newMappings = { ...mappings };
      delete newMappings[header];
      setMappings(newMappings);
    } else {
      setMappings(prev => ({ ...prev, [header]: crmFieldId }));
    }
  };

  const handleImport = () => {
    const nameFieldMapped = Object.values(mappings).includes('name');
    if (!nameFieldMapped) {
      toast({
        title: "Mapeamento incompleto",
        description: "Você deve mapear pelo menos uma coluna para o campo 'Nome'.",
        variant: "destructive",
      });
      return;
    }

    const importedLeads = [];
    const failedRows = [];

    const reverseMapping = Object.entries(mappings).reduce((acc, [header, crmField]) => {
      if (crmField) acc[crmField] = header;
      return acc;
    }, {});

    fileData.forEach((row, index) => {
      if (!row[reverseMapping.name]) {
        failedRows.push({ line: index + 2, reason: 'Campo "Nome" obrigatório não encontrado.' });
        return;
      }

      const newLead = {
        stage: 'novo',
      };

      crmFields.forEach(field => {
        const header = reverseMapping[field.id];
        if (header && row[header]) {
          newLead[field.id] = String(row[header]);
        }
      });
      
      importedLeads.push(newLead);
    });

    if (importedLeads.length > 0) {
        onImport(importedLeads);
    }

    setImportResults({
      success: importedLeads.length,
      failed: failedRows.length,
      failures: failedRows,
    });
    setStep(3);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl">
        {step === 1 && (
          <>
            <DialogHeader>
              <DialogTitle>Importar Leads (Passo 1/3)</DialogTitle>
              <DialogDescription>Selecione ou arraste um arquivo CSV, XLS ou XLSX para começar.</DialogDescription>
            </DialogHeader>
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="mt-4 border-2 border-dashed rounded-xl p-8 text-center transition-all hover:border-blue-400"
            >
              <input type="file" id="file-upload" className="hidden" accept=".csv,.xls,.xlsx" onChange={handleFileSelect} />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center gap-3">
                <Upload className="w-10 h-10 text-blue-500" />
                <p className="font-semibold text-slate-900">Arraste seu arquivo ou clique para selecionar</p>
                <span className="text-xs text-slate-500 flex items-center gap-2"><FileSpreadsheet className="w-4 h-4" /> Arquivos .csv, .xls, .xlsx</span>
              </label>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={handleClose}>Cancelar</Button>
            </DialogFooter>
          </>
        )}

        {step === 2 && (
          <>
            <DialogHeader>
              <DialogTitle>Mapear Colunas (Passo 2/3)</DialogTitle>
              <DialogDescription>Combine as colunas do seu arquivo com os campos do CRM. O campo 'Nome' é obrigatório.</DialogDescription>
            </DialogHeader>
            <div className="mt-4 max-h-[50vh] overflow-y-auto space-y-4 pr-2">
              {headers.map((header) => (
                <div key={header} className="flex items-center gap-4">
                  <div className="flex-1 font-semibold p-2 bg-slate-100 rounded-md truncate">{header}</div>
                  <ArrowRight className="text-slate-400" />
                  <div className="flex-1">
                    <Select value={mappings[header] || ''} onValueChange={(value) => handleMappingChange(header, value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um campo..." />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ignore">Ignorar coluna</SelectItem>
                        {crmFields.map(field => (
                          <SelectItem key={field.id} value={field.id} disabled={field.required && Object.values(mappings).includes(field.id)}>{field.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
             <DialogFooter className="mt-4">
                <Button variant="outline" onClick={() => resetState() & setStep(1)}>Voltar</Button>
                <Button onClick={handleImport} className="bg-gradient-to-r from-blue-500 to-indigo-600">Importar</Button>
            </DialogFooter>
          </>
        )}

        {step === 3 && importResults && (
          <>
             <DialogHeader>
                <DialogTitle>Resultado da Importação (Passo 3/3)</DialogTitle>
             </DialogHeader>
             <div className="mt-4 space-y-4">
                <div className="flex items-center gap-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                    <CheckCircle className="w-8 h-8 text-emerald-500"/>
                    <div>
                        <p className="font-bold text-lg text-emerald-800">{importResults.success} leads importados com sucesso!</p>
                    </div>
                </div>
                {importResults.failed > 0 && (
                    <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-4">
                           <XCircle className="w-8 h-8 text-red-500"/>
                            <div>
                                <p className="font-bold text-lg text-red-800">{importResults.failed} linhas falharam.</p>
                            </div>
                        </div>
                         <div className="mt-4 max-h-40 overflow-y-auto text-sm text-red-700 space-y-2">
                            {importResults.failures.map(fail => (
                                <p key={fail.line}><strong>Linha {fail.line}:</strong> {fail.reason}</p>
                            ))}
                        </div>
                    </div>
                )}
             </div>
             <DialogFooter className="mt-6">
                <Button onClick={handleClose} className="w-full">Fechar</Button>
             </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ImportLeadsDialog;
