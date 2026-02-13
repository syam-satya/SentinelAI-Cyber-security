import {
    AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { RiskScore } from '../../lib/types';

interface TrendChartProps {
    history: RiskScore[];
}

export function TrendChart({ history }: TrendChartProps) {
    const data = history.map((h) => ({
        time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        score: h.score,
        email: h.breakdown.email,
        identity: h.breakdown.identity,
        behavioral: h.breakdown.behavioral,
        endpoint: h.breakdown.endpoint
    }));

    // Gradient definitions
    const gradientOffset = () => {
        const dataMax = Math.max(...data.map((i) => i.score));
        const dataMin = Math.min(...data.map((i) => i.score));

        if (dataMax <= 0) return 0;
        if (dataMin >= 0) return 1;

        return dataMax / (dataMax - dataMin);
    };

    const off = gradientOffset();

    return (
        <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="splitColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset={off} stopColor="#10b981" stopOpacity={0.5} />
                            <stop offset={off} stopColor="red" stopOpacity={0.5} />
                        </linearGradient>
                    </defs>
                    <XAxis
                        dataKey="time"
                        stroke="#6b7280"
                        tick={{ fill: '#9ca3af', fontSize: 10 }}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        hide
                        domain={[0, 100]}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1f2937',
                            borderColor: '#374151',
                            borderRadius: '8px',
                            color: '#f3f4f6'
                        }}
                        itemStyle={{ color: '#d1d5db' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#818cf8"
                        fillOpacity={1}
                        fill="url(#colorScore)"
                        animationDuration={800}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}
