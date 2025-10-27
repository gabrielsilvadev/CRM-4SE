
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Package, Plus, Trash2, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';

const LeadProducts = ({ leadProducts, availableProducts, onUpdateProducts }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState('');

  const handleAddProduct = () => {
    if (!selectedProductId) return;
    const productToAdd = availableProducts.find(p => p.id === selectedProductId);
    if (productToAdd) {
      const newProductEntry = {
        ...productToAdd,
        productId: productToAdd.id, // Keep original product id
        id: `leadprod_${Date.now()}`, // Unique id for this lead-product entry
      };
      onUpdateProducts([...leadProducts, newProductEntry]);
    }
    setSelectedProductId('');
    setIsAdding(false);
  };
  
  const handleRemoveProduct = (productId) => {
    onUpdateProducts(leadProducts.filter(p => p.id !== productId));
  };

  const handlePriceChange = (productId, newPrice) => {
    const updatedProducts = leadProducts.map(p =>
      p.id === productId ? { ...p, price: newPrice } : p
    );
    onUpdateProducts(updatedProducts);
  };
  
  const unassignedProducts = availableProducts.filter(
    availProd => !leadProducts.some(leadProd => leadProd.productId === availProd.id)
  );

  return (
    <div className="h-full flex flex-col bg-slate-50/50 p-6">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold text-slate-800">Produtos da Oportunidade</h3>
        {!isAdding && (
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Adicionar Produto
          </Button>
        )}
      </div>

      {isAdding && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-4 rounded-lg border mb-6 flex items-center gap-4"
        >
          <div className="flex-1">
            <Select onValueChange={setSelectedProductId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione um produto..." />
              </SelectTrigger>
              <SelectContent>
                {unassignedProducts.length > 0 ? (
                  unassignedProducts.map(product => (
                    <SelectItem key={product.id} value={product.id}>
                      {product.name}
                    </SelectItem>
                  ))
                ) : (
                  <div className="p-4 text-sm text-slate-500">Nenhum produto novo para adicionar.</div>
                )}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={handleAddProduct} disabled={!selectedProductId}>Adicionar</Button>
          <Button variant="ghost" onClick={() => setIsAdding(false)}>Cancelar</Button>
        </motion.div>
      )}

      {leadProducts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white rounded-lg border-2 border-dashed">
            <Package className="w-16 h-16 text-slate-300 mb-4"/>
            <h4 className="text-lg font-semibold text-slate-800">Nenhum produto atrelado</h4>
            <p className="text-sm text-slate-500 max-w-xs">Adicione produtos a esta oportunidade para calcular o valor total.</p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-4">
          {leadProducts.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white p-4 rounded-lg border flex items-center justify-between"
            >
              <div className="flex-1">
                <p className="font-semibold text-slate-800">{product.name}</p>
                <p className="text-sm text-slate-500 line-clamp-1">{product.description}</p>
              </div>
              <div className="flex items-center gap-4 w-1/3">
                 <div className="relative flex-1">
                    <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      type="number"
                      value={product.price}
                      onChange={(e) => handlePriceChange(product.id, e.target.value)}
                      className="pl-8"
                      placeholder="0.00"
                    />
                 </div>
                 <Button variant="ghost" size="icon" onClick={() => handleRemoveProduct(product.id)} className="text-slate-500 hover:text-red-500 hover:bg-red-50">
                    <Trash2 className="w-4 h-4"/>
                 </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default LeadProducts;
