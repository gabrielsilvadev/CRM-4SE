
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { PlusCircle, Package } from 'lucide-react';
import Layout from '@/components/Layout';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import ProductGrid from '@/components/ProductGrid';
import ProductDialog from '@/components/ProductDialog';

const ProductsPage = ({ onLogout }) => {
  const [products, setProducts] = useState([]);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    const storedProducts = JSON.parse(localStorage.getItem('products') || '[]');
    setProducts(storedProducts);
  }, []);

  const updateProductsAndStorage = (updatedProducts) => {
    setProducts(updatedProducts);
    localStorage.setItem('products', JSON.stringify(updatedProducts));
  };

  const handleSaveProduct = (productData) => {
    let updatedProducts;
    if (editingProduct) {
      updatedProducts = products.map(p => p.id === productData.id ? { ...p, ...productData } : p);
      toast({
        title: "Produto atualizado!",
        description: "As informações do produto foram salvas com sucesso.",
      });
    } else {
      const newProduct = {
        id: `prod_${Date.now()}`,
        ...productData,
      };
      updatedProducts = [...products, newProduct];
      toast({
        title: "Produto adicionado! ✨",
        description: `O produto ${newProduct.name} foi cadastrado.`,
      });
    }
    updateProductsAndStorage(updatedProducts);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (productId) => {
    const updatedProducts = products.filter(p => p.id !== productId);
    updateProductsAndStorage(updatedProducts);
    toast({
      title: "Produto excluído!",
      description: "O produto foi removido do sistema.",
      variant: "destructive"
    });
  };

  return (
    <>
      <Helmet>
        <title>Produtos - CRM 4SE</title>
        <meta name="description" content="Gerencie seus produtos e serviços." />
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
                <Package className="w-8 h-8 text-blue-600" />
                Produtos e Serviços
              </h1>
              <p className="text-slate-600">Adicione e gerencie o que sua empresa oferece.</p>
            </div>
            <Button
              onClick={() => {
                setEditingProduct(null);
                setIsProductDialogOpen(true);
              }}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              Novo Produto
            </Button>
          </div>

          <ProductGrid products={products} onUpdate={(product) => { setEditingProduct(product); setIsProductDialogOpen(true); }} onDelete={handleDeleteProduct} />
        </motion.div>
      </Layout>

      <ProductDialog
        isOpen={isProductDialogOpen}
        onClose={() => {
          setIsProductDialogOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
        product={editingProduct}
      />
    </>
  );
};

export default ProductsPage;
