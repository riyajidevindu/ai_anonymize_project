import { invoke } from '@tauri-apps/api/core';

export interface UserPrompt {
    id: number;
    user_id: number;
    user_inputs: string;
    anonymized_inputs?: string;
    processed_by?: string;
    source_app: string;
    device_info?: string;
    user_accepted: boolean;
    created_at: string;
    pii_types: string[];
}

export const getAvoidanceLogs = async (): Promise<UserPrompt[]> => {
    try {
        const logs = await invoke<UserPrompt[]>('get_avoidance_logs');
        return logs;
    } catch (error) {
        console.error('Error fetching avoidance logs:', error);
        throw error;
    }
};
