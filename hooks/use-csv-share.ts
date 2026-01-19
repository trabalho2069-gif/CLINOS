import { useState, useCallback } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useRegistry } from './use-registry';

export function useCSVShare() {
  const { registries } = useRegistry();
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  // Generate CSV content
  const generateCSV = useCallback(() => {
    const headers = ['Data', 'Sono', 'Clareza Mental', 'Tensão Corporal', 'Emoção', 'Evento', 'Sonhos'];
    const rows = registries.map((r) => [
      r.date,
      r.sleep,
      r.mentalClarity,
      r.bodyTension,
      r.emotion,
      r.markableEvent || '',
      r.hadDreams ? 'Sim' : 'Não',
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');

    return csv;
  }, [registries]);

  // Share CSV via native share dialog
  const shareCSV = useCallback(async () => {
    try {
      setIsSharing(true);
      setShareError(null);

      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        setShareError('Compartilhamento não disponível neste dispositivo');
        setIsSharing(false);
        return false;
      }

      // Generate CSV content
      const csvContent = generateCSV();

      // Create temporary file
      const fileName = `CLINOS_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

      // Write CSV to file
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: 'utf8' as any,
      });

      // Share the file
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/csv',
        dialogTitle: 'Compartilhar Dados CLINOS',
        UTI: 'public.comma-separated-values-text',
      });

      setIsSharing(false);
      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao compartilhar';
      setShareError(errorMessage);
      setIsSharing(false);
      console.error('Error sharing CSV:', error);
      return false;
    }
  }, [generateCSV]);

  // Download CSV to device storage (for later access)
  const downloadCSV = useCallback(async () => {
    try {
      setIsSharing(true);
      setShareError(null);

      const csvContent = generateCSV();
      const fileName = `CLINOS_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      // Write CSV to document directory
      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: 'utf8' as any,
      });

      setIsSharing(false);
      return { success: true, uri: fileUri, fileName };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro ao baixar';
      setShareError(errorMessage);
      setIsSharing(false);
      console.error('Error downloading CSV:', error);
      return { success: false, uri: null, fileName: null };
    }
  }, [generateCSV]);

  return {
    isSharing,
    shareError,
    shareCSV,
    downloadCSV,
    registryCount: registries.length,
  };
}
