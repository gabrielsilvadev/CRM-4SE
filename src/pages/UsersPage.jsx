import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { PlusCircle, ShieldCheck } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import AddUserDialog from '@/components/AddUserDialog';
import EditUserDialog from '@/components/EditUserDialog';
import UsersTable from '@/components/UsersTable';

const UsersPage = ({ onLogout }) => {
  const [users, setUsers] = useState([]);
  const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedUsers = JSON.parse(localStorage.getItem('users') || '[]');
    setUsers(storedUsers);
  }, []);

  const handleAddUser = (newUser) => {
    const updatedUsers = [...users, { ...newUser, status: 'active' }];
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    toast({
      title: "Colaborador adicionado! 🎉",
      description: `O usuário ${newUser.name} foi criado com sucesso.`,
    });
  };
  
  const handleEditUser = (updatedUser) => {
    const updatedUsers = users.map(user => user.id === updatedUser.id ? updatedUser : user);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    toast({
      title: "Colaborador atualizado!",
      description: "As informações do colaborador foram salvas.",
    });
    setEditingUser(null);
  };

  const handleDeleteUser = (userId) => {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (userId === currentUser.id) {
      toast({
        title: "Ação não permitida",
        description: "Você não pode excluir sua própria conta.",
        variant: "destructive",
      });
      return;
    }

    const updatedUsers = users.filter(user => user.id !== userId);
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    toast({
      title: "Colaborador excluído!",
      description: "O colaborador foi removido do sistema.",
    });
  };

  const handleToggleStatus = (userId) => {
    const updatedUsers = users.map(user => {
      if (user.id === userId) {
        const newStatus = user.status === 'inactive' ? 'active' : 'inactive';
        return { ...user, status: newStatus };
      }
      return user;
    });
    setUsers(updatedUsers);
    localStorage.setItem('users', JSON.stringify(updatedUsers));
    toast({
      title: "Status alterado!",
      description: `O colaborador foi ${updatedUsers.find(u => u.id === userId).status === 'active' ? 'ativado' : 'desativado'}.`,
    });
  };

  return (
    <>
      <Helmet>
        <title>Gerenciar Equipe - CRM 4SE</title>
        <meta name="description" content="Adicione, edite e gerencie os membros da sua equipe." />
      </Helmet>
      <Layout onLogout={onLogout}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-2">
                <ShieldCheck className="w-8 h-8 text-blue-600" />
                Gerenciar Equipe
              </h1>
              <p className="text-slate-600">Adicione, edite e gerencie os membros da sua equipe.</p>
            </div>
            <Button
              onClick={() => setIsAddUserDialogOpen(true)}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Adicionar Colaborador
            </Button>
          </div>

          <UsersTable users={users} onEdit={setEditingUser} onDelete={handleDeleteUser} onToggleStatus={handleToggleStatus} />
        </motion.div>
      </Layout>

      <AddUserDialog
        isOpen={isAddUserDialogOpen}
        onClose={() => setIsAddUserDialogOpen(false)}
        onAddUser={handleAddUser}
      />

      {editingUser && (
        <EditUserDialog
          isOpen={!!editingUser}
          onClose={() => setEditingUser(null)}
          onEditUser={handleEditUser}
          user={editingUser}
        />
      )}
    </>
  );
};

export default UsersPage;