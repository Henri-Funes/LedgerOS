// src/hooks/usePrint.ts
import { useCallback, useEffect } from 'react';
import { logMissingPrintElement } from '@/debug/hooks/usePrintDebug';

interface UsePrintOptions {
  elementId: string;
  onBeforePrint?: () => void;
  onAfterPrint?: () => void;
}

export const usePrint = ({ elementId, onBeforePrint, onAfterPrint }: UsePrintOptions) => {
  
  useEffect(() => {
    const handleBeforePrint = () => {
      onBeforePrint?.();
    };

    const handleAfterPrint = () => {
      // Limpiar atributos al terminar de imprimir
      const printElement = document.getElementById(elementId);
      if (printElement) {
        printElement.removeAttribute('data-print-active');
      }
      
      const allPrintElements = document.querySelectorAll('[id^="print-receipt-"]');
      allPrintElements.forEach((el) => {
        (el as HTMLElement).removeAttribute('data-print-hidden');
      });
      
      onAfterPrint?.();
    };

    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, [elementId, onBeforePrint, onAfterPrint]);

  const handlePrint = useCallback(() => {
    const printElement = document.getElementById(elementId);
    
    if (!printElement) {
      logMissingPrintElement(elementId);
      return;
    }

    // Limpiar cualquier estado previo
    const allPrintElements = document.querySelectorAll('[id^="print-receipt-"]');
    allPrintElements.forEach((el) => {
      (el as HTMLElement).removeAttribute('data-print-active');
      (el as HTMLElement).removeAttribute('data-print-hidden');
    });

    // Marcar SOLO este elemento como activo
    printElement.setAttribute('data-print-active', 'true');
    
    // Ocultar TODOS los demás elementos de impresión
    allPrintElements.forEach((el) => {
      if (el.id !== elementId) {
        (el as HTMLElement).setAttribute('data-print-hidden', 'true');
      }
    });

    // Delay para asegurar que el DOM se actualice
    setTimeout(() => {
      window.print();
    }, 100);
  }, [elementId]);

  return { handlePrint };
};