import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import { Svg, G, Rect, Text as SvgText, Line } from 'react-native-svg';
import { useTheme } from 'react-native-paper';
import { AppText } from '@/components/ui/AppText';

interface BarChartData {
  label: string;
  value: number;
  color?: string;
}

interface BarChartProps {
  data: BarChartData[];
  width?: number;
  height?: number;
  showValues?: boolean;
}

/**
 * Компонент для відображення стовпчастої діаграми (bar chart)
 * Використовується для порівняння значень різних категорій
 */
export const BarChart: React.FC<BarChartProps> = ({ 
  data, 
  width = 300, 
  height = 200,
  showValues = true 
}) => {
  const theme = useTheme();
  const defaultColor = theme.colors.primary;

  const chartData = useMemo(() => {
    if (data.length === 0) return null;

    const maxValue = Math.max(...data.map(item => item.value), 1);
    const barWidth = (width - 40) / data.length - 10;
    const padding = 20;

    return data.map((item, index) => {
      const barHeight = (item.value / maxValue) * (height - 60);
      const x = padding + index * (barWidth + 10);
      const y = height - barHeight - 30;

      return {
        ...item,
        barHeight,
        x,
        y,
        barWidth,
        color: item.color || defaultColor,
      };
    });
  }, [data, width, height, defaultColor]);

  if (!chartData || chartData.length === 0) {
    return (
      <View style={[styles.container, { width, height }]}>
        <AppText style={styles.emptyText}>Немає даних для відображення</AppText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        <G>
          {/* Горизонтальна лінія осі X */}
          <Line
            x1={10}
            y1={height - 30}
            x2={width - 10}
            y2={height - 30}
            stroke={theme.colors.outline}
            strokeWidth={1}
          />

          {/* Стовпці */}
          {chartData.map((item, index) => (
            <G key={`bar-${index}`}>
              <Rect
                x={item.x}
                y={item.y}
                width={item.barWidth}
                height={item.barHeight}
                fill={item.color}
                rx={4}
              />
              
              {/* Значення над стовпцем */}
              {showValues && item.value > 0 && (
                <SvgText
                  x={item.x + item.barWidth / 2}
                  y={item.y - 5}
                  fontSize={10}
                  fill={theme.colors.onBackground}
                  textAnchor="middle"
                >
                  {item.value}
                </SvgText>
              )}

              {/* Підпис під стовпцем */}
              <SvgText
                x={item.x + item.barWidth / 2}
                y={height - 10}
                fontSize={10}
                fill={theme.colors.onBackground}
                textAnchor="middle"
              >
                {item.label.length > 6 ? item.label.substring(0, 6) + '...' : item.label}
              </SvgText>
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    textAlign: 'center',
    opacity: 0.6,
  },
});
