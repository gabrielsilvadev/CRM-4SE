
import React from 'react';
import { motion } from 'framer-motion';
import { Edit, Trash2, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';

const ProductGrid = ({ products, onUpdate, onDelete }) => {

  if (products.length === 0) {
    return (
      <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
        <Package className="w-16 h-16 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Nenhum produto cadastrado</h3>
        <p className="text-slate-600">Adicione seu primeiro produto para começar.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {products.map((product, index) => (
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all group"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="p-3 bg-emerald-100 rounded-lg">
              <Package className="w-6 h-6 text-emerald-600" />
            </div>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onUpdate(product)}
                className="hover:bg-blue-50 hover:text-blue-600 h-8 w-8"
              >
                <Edit className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(product.id)}
                className="hover:bg-red-50 hover:text-red-600 h-8 w-8"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <h3 className="text-lg font-semibold text-slate-900 mb-2">{product.name}</h3>
          
          {product.description && (
            <p className="text-sm text-slate-600 mb-4 line-clamp-2 h-10">{product.description}</p>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            {product.category && (
              <span className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded-full">
                {product.category}
              </span>
            )}
            <span className="text-lg font-bold text-emerald-600">
              R$ {parseFloat(product.price || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default ProductGrid;
