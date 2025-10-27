import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { User, Mail, Lock } from 'lucide-react';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();

    let users = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = users.some(user => user.email === email);

    if (userExists) {
      toast({
        title: "Erro no Cadastro",
        description: "Este email já está sendo utilizado.",
        variant: "destructive",
      });
      return;
    }

    const isAdmin = email === 'viniciuslemos475@gmail.com';
    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password, // In a real app, this should be hashed
      role: isAdmin ? 'ADMIN' : 'COLABORADOR',
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    toast({
      title: "Cadastro realizado com sucesso! 🎉",
      description: "Você já pode fazer login com suas credenciais.",
    });

    navigate('/login');
  };

  return (
    <>
      <Helmet>
        <title>Crie sua Conta - CRM 4SE</title>
        <meta name="description" content="Cadastre-se para começar a usar o CRM 4SE." />
      </Helmet>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <div className="bg-white rounded-xl shadow-2xl shadow-slate-300/30 border border-slate-200/80 p-8">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                CRM 4SE
              </h1>
              <p className="text-slate-500 mt-2">Crie sua conta para começar a gerenciar</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome Completo</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input id="name" type="text" placeholder="Seu nome completo" required value={name} onChange={(e) => setName(e.target.value)} className="pl-10"/>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                 <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input id="email" type="email" placeholder="seu-email@dominio.com" required value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10"/>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Senha</Label>
                <div className="relative">
                   <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input id="password" type="password" placeholder="••••••••" required minLength="6" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10"/>
                </div>
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 transition-opacity text-white text-base py-3">
                Criar Conta
              </Button>
            </form>

            <div className="text-center mt-6">
              <p className="text-sm text-slate-600">
                Já tem uma conta?{' '}
                <Link to="/login" className="font-medium text-blue-600 hover:underline">
                  Faça login
                </Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default RegisterPage;