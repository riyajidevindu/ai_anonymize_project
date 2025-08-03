import { invoke } from '@tauri-apps/api/core';
export interface PiiAnalyticsData {
    name: string;
    value: number;
}
export interface AppComparisonData {
    name: string;
    value: number;
    date: string; 
}

// export const getAppComparisonDataAppWise = async (
//   sources: string[],
//   startDate?: string,
//   endDate?: string
// ): Promise<AppComparisonData[]> => {
//   try {
//     const data = await invoke<AppComparisonData[]>('get_app_comparison_data_app_wise', {
//       sources,
//       startDate,
//       endDate,
//     });
//     return data;
//   } catch (error) {
//     console.error('Error fetching app comparison data:', error);
//     throw error;
//   }
// };

export const getAppComparisionData = async (
    sources: string[],
    startDate?: string,
    endDate?: string
): Promise<AppComparisonData[]> => {
    try {
        const data = await invoke<AppComparisonData[]>('get_app_comparison_data_app_wise', {
            sources,
            startDate,
            endDate,
        });
        return data;
    } catch (error) {
        console.error('Error fetching PII analytics data:', error);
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

export const getPiiValuesBySource = async (
    sources: string[],
    startDate?: string,
    endDate?: string
): Promise<PiiAnalyticsData[]> => {
    try {
        const values = await invoke<PiiAnalyticsData[]>('get_pii_values_by_source', {
            sources,
            startDate,
            endDate,
        });
        return values;
    } catch (error) {
        console.error(`Error fetching PII values for source ${sources.join(", ")}:`, error);
        throw error;
    }
};
