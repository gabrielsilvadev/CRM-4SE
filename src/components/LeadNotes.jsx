import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Send, UserCircle, MessageSquare } from 'lucide-react';

const LeadNotes = ({ notes, onAddNote }) => {
  const [newNote, setNewNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (newNote.trim()) {
      onAddNote(newNote.trim());
      setNewNote('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {notes.length > 0 ? (
          notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((note, index) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white p-4 rounded-xl shadow-sm border border-slate-200"
            >
              <div className="flex items-start gap-4">
                 <UserCircle className="w-8 h-8 text-slate-400 flex-shrink-0" />
                 <div className="flex-1">
                    <div className="flex items-baseline gap-3 mb-2">
                        <p className="font-semibold text-slate-800">{note.author}</p>
                        <p className="text-xs text-slate-500">
                          {new Date(note.createdAt).toLocaleDateString('pt-BR')} às {new Date(note.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                    <p className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">{note.content}</p>
                 </div>
              </div>
            </motion.div>
          ))
        ) : (
          <div className="text-center text-slate-500 h-full flex flex-col items-center justify-center">
            <MessageSquare className="w-16 h-16 text-slate-300 mb-4" />
            <h3 className="font-semibold text-lg">Nenhuma nota registrada</h3>
            <p className="text-sm">Seja o primeiro a adicionar uma observação sobre este lead.</p>
          </div>
        )}
      </div>
      <div className="p-4 border-t bg-white shadow-inner-top">
        <form onSubmit={handleSubmit} className="flex items-start gap-3">
          <UserCircle className="w-10 h-10 text-slate-400 mt-1" />
          <Textarea
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Adicionar uma nota importante..."
            className="flex-1 bg-slate-100 border-slate-200 focus:bg-white focus:border-blue-400"
            rows={2}
          />
          <Button type="submit" size="icon" disabled={!newNote.trim()} className="h-10 w-10">
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LeadNotes;