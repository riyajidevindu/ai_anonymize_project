import { invoke } from '@tauri-apps/api/core';

export interface DashboardStats {
    total_prompts: number;
    accepted: number;
    rejected: number;
}

export interface PiiAnalyticsData {
    name: string;
    value: number;
}

export interface AppComparisonData {
    name: string;
    value: number;
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
    try {
        const stats = await invoke<DashboardStats>('get_dashboard_stats');
        return stats;
    } catch (error) {
        console.error('Error fetching dashboard stats:', error);
        throw error;
    }
};

export const getPiiAnalyticsData = async (sources: string[] = []): Promise<PiiAnalyticsData[]> => {
    try {
        const data = await invoke<PiiAnalyticsData[]>('get_pii_analytics_data', { sources });
        return data;
    } catch (error) {
        console.error('Error fetching PII analytics data:', error);
        throw error;
    }
};

export const getAppComparisonData = async (): Promise<AppComparisonData[]> => {
    try {
        const data = await invoke<AppComparisonData[]>('get_app_comparison_data');
        return data;
    } catch (error) {
        console.error('Error fetching app comparison data:', error);
        throw error;
    }
};
