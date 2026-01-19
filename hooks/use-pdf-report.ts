import { useState, useCallback } from 'react';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useRegistry, type DailyRegistry } from './use-registry';
import { usePremium } from './use-premium';

interface MonthlyStats {
  month: string;
  year: number;
  totalDays: number;
  avgSleep: number;
  avgMentalClarity: number;
  avgBodyTension: number;
  emotionCounts: Record<string, number>;
  eventsCount: number;
  dreamsCount: number;
}

export function usePDFReport() {
  const { registries } = useRegistry();
  const { isPremium } = usePremium();
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);

  // Calculate monthly statistics
  const calculateMonthlyStats = useCallback((month: number, year: number): MonthlyStats => {
    const monthRegistries = registries.filter((r) => {
      const date = new Date(r.date);
      return date.getMonth() === month && date.getFullYear() === year;
    });

    const emotionCounts: Record<string, number> = {
      calm: 0,
      anxious: 0,
      sad: 0,
      happy: 0,
      neutral: 0,
    };

    let totalSleep = 0;
    let totalMentalClarity = 0;
    let totalBodyTension = 0;
    let eventsCount = 0;
    let dreamsCount = 0;

    monthRegistries.forEach((r) => {
      totalSleep += r.sleep;
      totalMentalClarity += r.mentalClarity;
      totalBodyTension += r.bodyTension;
      emotionCounts[r.emotion]++;
      if (r.markableEvent?.trim()) eventsCount++;
      if (r.hadDreams) dreamsCount++;
    });

    const monthNames = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
    ];

    return {
      month: monthNames[month],
      year,
      totalDays: monthRegistries.length,
      avgSleep: monthRegistries.length > 0 ? totalSleep / monthRegistries.length : 0,
      avgMentalClarity: monthRegistries.length > 0 ? totalMentalClarity / monthRegistries.length : 0,
      avgBodyTension: monthRegistries.length > 0 ? totalBodyTension / monthRegistries.length : 0,
      emotionCounts,
      eventsCount,
      dreamsCount,
    };
  }, [registries]);

  // Generate PDF report as HTML and convert to PDF
  const generatePDFReport = useCallback(
    async (month: number, year: number) => {
      try {
        setIsGenerating(true);
        setReportError(null);

        const stats = calculateMonthlyStats(month, year);

        if (stats.totalDays === 0) {
          setReportError('Nenhum registro disponível para este mês');
          setIsGenerating(false);
          return false;
        }

        // Determine watermark text based on premium status
        const watermarkText = isPremium ? 'Premium' : 'Versão Gratuita';
        const watermarkOpacity = isPremium ? '0.05' : '0.1';

        // Create HTML content for PDF
        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
              h1 { color: #007acc; font-size: 28px; margin-bottom: 10px; }
              .subtitle { color: #666; font-size: 14px; margin-bottom: 30px; }
              .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); 
                          font-size: 80px; color: rgba(0,0,0,${watermarkOpacity}); z-index: -1; }
              .section { margin-bottom: 30px; }
              .section-title { font-size: 16px; font-weight: bold; color: #000; margin-bottom: 15px; 
                             border-bottom: 2px solid #007acc; padding-bottom: 10px; }
              .stat-row { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 12px; }
              .stat-label { font-weight: bold; }
              .stat-value { color: #007acc; }
              .emotion-item { margin-bottom: 8px; font-size: 12px; }
              .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 10px; color: #999; }
              .warning { color: #d32f2f; font-size: 10px; margin-top: 20px; }
            </style>
          </head>
          <body>
            <div class="watermark">${watermarkText}</div>
            
            <h1>Relatório Mensal - CLINOS</h1>
            <div class="subtitle">${stats.month} de ${stats.year}</div>
            
            <div class="section">
              <div class="section-title">Estatísticas Gerais</div>
              <div class="stat-row">
                <span class="stat-label">Total de Registros:</span>
                <span class="stat-value">${stats.totalDays}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Qualidade do Sono (média):</span>
                <span class="stat-value">${stats.avgSleep.toFixed(1)}/10</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Clareza Mental (média):</span>
                <span class="stat-value">${stats.avgMentalClarity.toFixed(1)}/10</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Tensão Corporal (média):</span>
                <span class="stat-value">${stats.avgBodyTension.toFixed(1)}/10</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Eventos Marcantes:</span>
                <span class="stat-value">${stats.eventsCount}</span>
              </div>
              <div class="stat-row">
                <span class="stat-label">Noites com Sonhos:</span>
                <span class="stat-value">${stats.dreamsCount}</span>
              </div>
            </div>
            
            <div class="section">
              <div class="section-title">Distribuição de Estados Emocionais</div>
              ${Object.entries(stats.emotionCounts)
                .filter(([_, count]) => count > 0)
                .map(([emotion, count]) => {
                  const emotionLabels: Record<string, string> = {
                    calm: 'Calmo',
                    anxious: 'Ansioso',
                    sad: 'Triste',
                    happy: 'Feliz',
                    neutral: 'Neutro',
                  };
                  const percentage = ((count / stats.totalDays) * 100).toFixed(1);
                  return `<div class="emotion-item">${emotionLabels[emotion]}: ${count} dias (${percentage}%)</div>`;
                })
                .join('')}
            </div>
            
            <div class="footer">
              <div>Gerado em: ${new Date().toLocaleDateString('pt-BR')}</div>
              <div class="warning">Este relatório é apenas informativo e não substitui acompanhamento profissional.</div>
            </div>
          </body>
          </html>
        `;

        // Save HTML as file
        const fileName = `CLINOS_Relatorio_${stats.month}_${stats.year}.html`;
        const fileUri = `${FileSystem.cacheDirectory}${fileName}`;

        await FileSystem.writeAsStringAsync(fileUri, htmlContent, {
          encoding: 'utf8' as any,
        });

        // Share the HTML file
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'text/html',
            dialogTitle: 'Compartilhar Relatório CLINOS',
          });
        }

        setIsGenerating(false);
        return true;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Erro ao gerar relatório';
        setReportError(errorMessage);
        setIsGenerating(false);
        console.error('Error generating PDF report:', error);
        return false;
      }
    },
    [calculateMonthlyStats, isPremium]
  );

  return {
    isGenerating,
    reportError,
    generatePDFReport,
    calculateMonthlyStats,
  };
}
