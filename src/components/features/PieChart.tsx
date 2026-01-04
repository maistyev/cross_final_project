import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Svg, G, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';

interface PieChartData {
  label: string;
  value: number;
  color: string;
}

interface PieChartProps {
  data: PieChartData[];
  size?: number;
  innerRadius?: number;
}

/**
 * Компонент для відображення даних у вигляді кругової діаграми (pie chart)
 * Використовується для візуалізації розподілу витрат по категоріях
 */
export const PieChart: React.FC<PieChartProps> = ({ 
  data, 
  size = 200, 
  innerRadius = 0 
}) => {
  const theme = useTheme();
  const radius = size / 2;
  const centerX = radius;
  const centerY = radius;

  const paths = useMemo(() => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    if (total === 0) return [];

    let currentAngle = -Math.PI / 2; // Починаємо зверху

    return data.map((item) => {
      const percentage = item.value / total;
      const angle = percentage * 2 * Math.PI;

      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;

      // Обчислюємо координати для зовнішнього радіусу
      const x1 = centerX + radius * Math.cos(startAngle);
      const y1 = centerY + radius * Math.sin(startAngle);
      const x2 = centerX + radius * Math.cos(endAngle);
      const y2 = centerY + radius * Math.sin(endAngle);

      // Якщо є внутрішній радіус (donut chart)
      let path: string;
      if (innerRadius > 0) {
        const ix1 = centerX + innerRadius * Math.cos(startAngle);
        const iy1 = centerY + innerRadius * Math.sin(startAngle);
        const ix2 = centerX + innerRadius * Math.cos(endAngle);
        const iy2 = centerY + innerRadius * Math.sin(endAngle);

        const largeArc = angle > Math.PI ? 1 : 0;
        
        path = [
          `M ${x1} ${y1}`,
          `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
          `L ${ix2} ${iy2}`,
          `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${ix1} ${iy1}`,
          'Z',
        ].join(' ');
      } else {
        const largeArc = angle > Math.PI ? 1 : 0;
        path = [
          `M ${centerX} ${centerY}`,
          `L ${x1} ${y1}`,
          `A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`,
          'Z',
        ].join(' ');
      }

      currentAngle = endAngle;

      return {
        path,
        color: item.color,
        label: item.label,
        value: item.value,
        percentage: (percentage * 100).toFixed(1),
      };
    });
  }, [data, size, innerRadius, centerX, centerY, radius]);

  const legendItems = useMemo(() => {
    return paths.map((item, index) => ({
      ...item,
      key: `legend-${index}`,
    }));
  }, [paths]);

  // Динамічна висота в залежності від кількості легенд
  const containerHeight = useMemo(() => {
    return size + 16 + (legendItems.length * 32); // розмір діаграми + відступ + висота кожного елемента легенди
  }, [size, legendItems.length]);

  if (data.length === 0 || paths.length === 0) {
    return (
      <View style={[styles.container, { height: size + 50 }]}>
        <AppText style={styles.emptyText}>Немає даних для відображення</AppText>
      </View>
    );
  }

  return (
    <View style={[styles.container, { height: containerHeight }]}>
      <View style={styles.chartContainer}>
        <Svg width={size} height={size}>
          <G>
            {paths.map((item, index) => (
              <Path
                key={`path-${index}`}
                d={item.path}
                fill={item.color}
                stroke={theme.colors.background}
                strokeWidth={2}
              />
            ))}
          </G>
        </Svg>
        {innerRadius > 0 && (
          <View style={[styles.centerLabel, { width: innerRadius * 2, height: innerRadius * 2 }]}>
            <AppText variant="titleMedium" style={styles.centerText}>
              Витрати
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.legend}>
        {legendItems.map((item) => (
          <View key={item.key} style={styles.legendItem}>
            <View style={[styles.legendColor, { backgroundColor: item.color }]} />
            <AppText variant="bodySmall" style={styles.legendLabel}>
              {item.label}
            </AppText>
            <AppText variant="bodySmall" style={styles.legendPercentage}>
              {item.percentage}%
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  chartContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerText: {
    fontWeight: 'bold',
  },
  legend: {
    marginTop: 16,
    width: '100%',
    paddingHorizontal: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 4,
    marginRight: 8,
  },
  legendLabel: {
    flex: 1,
  },
  legendPercentage: {
    fontWeight: 'bold',
    minWidth: 50,
    textAlign: 'right',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
