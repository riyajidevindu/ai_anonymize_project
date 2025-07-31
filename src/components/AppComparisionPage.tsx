import React, {useState,useMemo, useEffect} from "react";
import { AppComparisonData } from "../services/piiAnalyticsService";
import { getPiiAnalyticsData, PiiAnalyticsData, getSourceApps } from '../services/piiAnalyticsService';
import { Box, Typography, Paper } from "@mui/material";
import LogFilters from "./DetectionLogs/LogFilters";
import SummaryCards from './APPComparision/SummaryCards';

const AppComparisionPage:React.FC = () => {
    const [analyticsData, setAnalyticsData] = useState<AppComparisonData[]>([]);
    const [allSources, setAllSources] = useState<string[]>([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedSources, setSelectedSources] = useState<string[]>([]);
    const [piiTypes, setPiiTypes] = useState<string[]>([]);

    const appCategories = useMemo(() => new Set(analyticsData.map(data => data.name)).size, [analyticsData]);

    useEffect(() =>{
        const fetchSources = async() => {
            try {
                const sourceData = await getSourceApps();
                setAllSources(sourceData);
            } catch (error) {
                console.error('Failed to fetch sources:', error);
            }
        }
        fetchSources();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await getPiiAnalyticsData(selectedSources, startDate, endDate);
                setAnalyticsData(data);
            } catch (error) {
                console.error('Failed to Fetch Application Comparision Data:', error);
            }
        };

        fetchData();
    }, [selectedSources, startDate, endDate]);

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ textAlign: 'center' }}>
                Application Comparison
            </Typography>

            <SummaryCards appCategories={appCategories} />

            <LogFilters
                startDate={startDate}
                endDate={endDate}
                source={selectedSources}
                sources={allSources}
                onStartDateChange={setStartDate}
                onEndDateChange={setEndDate}
                onSourceChange={setSelectedSources}
        />
        </Box>
    );
}

export default AppComparisionPage;
