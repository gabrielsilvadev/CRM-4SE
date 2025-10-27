
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Mail, Loader2 } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    await signIn(email);
    setIsLoading(false);
  };

  return (
    <>
      <Helmet>
        <title>Login - CRM 4SE</title>
        <meta name="description" content="Acesse sua conta no CRM 4SE." />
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
              <p className="text-slate-500 mt-2">Acesse sua conta para continuar</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email">Seu Email</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="seu-email@dominio.com" 
                    required 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
              </div>
              
              <Button type="submit" className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:opacity-90 transition-opacity text-white text-base py-3" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando link...
                  </>
                ) : (
                  'Entrar com link mágico'
                )}
              </Button>
            </form>

            <div className="text-center mt-6">
              <p className="text-sm text-slate-600">
                Ainda não é um admin? A criação de conta de colaborador é feita pelo administrador.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default LoginPage;
