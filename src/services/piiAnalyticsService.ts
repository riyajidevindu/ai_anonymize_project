import { invoke } from '@tauri-apps/api/core';

export interface PiiAnalyticsData {
    name: string;
    value: number;
}

export interface AppComparisonData {
    name: string;
    value: number;
}

export const getPiiAnalyticsData = async (sources: string[]): Promise<PiiAnalyticsData[]> => {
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

export const getSourceApps = async (): Promise<string[]> => {
    try {
        const data = await invoke<string[]>('get_source_apps');
        return data;
    } catch (error) {
        console.error('Error fetching source apps:', error);
        throw error;
    }
}
