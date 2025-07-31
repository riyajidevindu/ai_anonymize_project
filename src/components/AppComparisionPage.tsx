import React, { useState, useMemo, useEffect } from "react";
import { AppComparisonData, getSourceApps } from "../services/piiAnalyticsService";
import { Box, Typography, Paper } from "@mui/material";
import LogFilters from "./DetectionLogs/LogFilters";
import SummaryCards from './APPComparision/SummaryCards';
import Charts from "./APPComparision/Charts";
import { getAppComparisionData } from "../services/appComparisionService";
import AppComparisionWidget from './Dashboard/AppComparisionWidget';

const AppComparisionPage: React.FC = () => {
    const [analyticsData, setAnalyticsData] = useState<AppComparisonData[]>([]);
    const [allSources, setAllSources] = useState<string[]>([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [selectedSources, setSelectedSources] = useState<string[]>([]);
    const [piiTypes, setPiiTypes] = useState<string[]>([]);

    const appCategories = useMemo(() => new Set(analyticsData.map(data => data.name)).size, [analyticsData]);

    const chartData = useMemo(() => {
        return analyticsData
            .filter(data => piiTypes.length === 0 || piiTypes.includes(data.name))
            .map(data => ({ name: data.name, count: data.value }));
    }, [analyticsData, piiTypes]);

    useEffect(() => {
        const fetchSources = async () => {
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
                const data = await getAppComparisionData(selectedSources, startDate, endDate);
                setAnalyticsData(data);
            } catch (error) {
                console.error('Failed to Fetch Application Comparision Data:', error);
            }
        };

        fetchData();
    }, [selectedSources, startDate, endDate]);

    const [focused, setFocused] = useState<string | null>(null);

    const getStyle = (widgetName: string, defaultFlex: number) => {
        const isFocused = focused === widgetName;
        const isAnotherFocused = focused !== null && !isFocused;

        let flexGrow;
        if (isFocused) {
            flexGrow = 4; // Expand the focused item
        } else if (isAnotherFocused) {
            flexGrow = 1; // Shrink non-focused items
        } else {
            flexGrow = defaultFlex; // Default size
        }

        return {
            flexGrow,
            transition: 'flex-grow 0.5s ease-in-out',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            minHeight: '200px',
        };
    };

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
                Application Comparison
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>

                <SummaryCards appCategories={appCategories} />

                <Paper
                    sx={getStyle('charts', 2)}
                    onMouseEnter={() => setFocused('charts')}
                    onMouseLeave={() => setFocused(null)}
                >
                <Paper sx={{ p: 2, mb: 3 }}>
                    <LogFilters
                        startDate={startDate}
                        endDate={endDate}
                        source={selectedSources}
                        sources={allSources}
                        onStartDateChange={setStartDate}
                        onEndDateChange={setEndDate}
                        onSourceChange={setSelectedSources}
                    />
                </Paper>

                <Paper sx={{ p: 2, height: 400, mb: 3 }}>
                    <Typography variant="h6" gutterBottom sx={{ textAlign: 'center' }}>
                        PII Date Detection by Your Applications Wise 
                    </Typography>
                    <Charts data={chartData} />
                    </Paper>
                </Paper>
            </Box>


        </Box>
    );
}

export default AppComparisionPage;
