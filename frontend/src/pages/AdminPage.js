import React, { useEffect, useState, useRef } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Toast } from 'primereact/toast';
import { useAuth } from '@clerk/clerk-react';
import { Line, Doughnut } from 'react-chartjs-2';
import '../styles/AdminPage.css';
import { fetchAllIngredients } from '../services/ingredientService';
import { fetchAllFeeds } from '../services/feedService';
import { getAllSpecies } from '../services/speciesService';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js';
import dayjs from 'dayjs';
import { getLogs } from '../services/logService';
import { getUsers } from '../services/userService';
import { Button } from 'primereact/button';
import { Dropdown } from 'primereact/dropdown';
import { OverlayPanel } from 'primereact/overlaypanel';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

const AdminPage = () => {
  const { getToken } = useAuth();
  const toast = useRef(null);
  const lineChartRef = useRef(null);
  const doughnutChartRef = useRef(null);
  const categoryFilterRef = useRef(null);

  const [activityFeed, setActivityFeed] = useState([]);
  const [filteredActivityFeed, setFilteredActivityFeed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionSeries, setActionSeries] = useState({ labels: [], datasets: [] });
  const [actionBreakdown, setActionBreakdown] = useState({ labels: [], datasets: [] });
  const [topLoggers, setTopLoggers] = useState([]);
  const [topSpeciesCreators, setTopSpeciesCreators] = useState([]);
  const [ingredientsByUser, setIngredientsByUser] = useState([]);
  const [totals, setTotals] = useState({
    totalUsers: 0,
    totalSpeciesCreated: 0,
    totalCreate: 0,
    totalRestore: 0,
    totalIngredients: 0,
    totalFeeds: 0,
  });
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [categories, setCategories] = useState([]);

  const downloadChart = (chartRef, fileName) => {
    if (!chartRef?.current?.canvas) return;
    const canvas = chartRef.current.canvas;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `${fileName}-${dayjs().format('YYYY-MM-DD')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true);
      try {
        const token = await getToken();
        const lazyParams = { page: 0, rows: 1000, sortField: 'timestamp', sortOrder: -1, filters: {} };

        const [logsRes, usersRes, ingredientsRes, feedsRes, speciesRes] = await Promise.all([
          getLogs(token, lazyParams),
          getUsers(token),
          fetchAllIngredients(token),
          fetchAllFeeds(token),
          getAllSpecies(token),
        ]);

        if (!logsRes?.success) throw new Error('Failed to fetch logs');
        if (!usersRes?.success) throw new Error('Failed to fetch users');

        const logsData = logsRes.data.logs || [];
        const usersData = usersRes.data || [];
        const ingredientsData = ingredientsRes.data || {};
        const feedsData = feedsRes.data || {};
        const totalIngredients = ingredientsData.totalItems || ingredientsData.length || 0;
        const totalFeeds = feedsData.totalRecords || feedsData.length || 0;
        const totalSpecies = speciesRes.data?.totalItems || speciesRes.data?.length || 0;

        // Extract unique categories for dropdown
        const uniqueCategories = [...new Set(logsData.map(log => log.category))].filter(Boolean).map(category => ({
          label: category,
          value: category
        }));
        setCategories(uniqueCategories);

        computeDashboard(logsData, usersData, totalIngredients, totalFeeds, totalSpecies);
      } catch (err) {
        toast.current?.show({ severity: 'error', summary: 'Error', detail: err.message || 'Failed to load dashboard data', life: 5000 });
      } finally {
        setLoading(false);
      }
    };

    loadAll();
  }, [getToken]);

  const detectActionType = (log) => {
    const desc = (log.description || '').toLowerCase();
    const cat = (log.category || '').toLowerCase();
    if (desc.includes('restore')) return 'restore';
    if (desc.includes('delete')) return 'delete';
    if (desc.includes('create') && desc.includes('species')) return 'create';
    if (desc.includes('create') || cat === 'species') return 'create';
    return 'other';
  };

  const formatActivityDescription = (description) => {
    if (!description) return '';
    const actionMatch = description.match(/^(Created|Deleted|Restored|Added|Sorted)/i);
    const action = actionMatch ? actionMatch[0] : 'Action';
    let cleanDesc = description.replace(/user_\w+/g, '').replace(/(\d{1,3}\.){3}\d{1,3}/g, '').replace(/\(Member\)/g, '').trim();
    return cleanDesc.length > 50 ? `${cleanDesc.substring(0, 50)}...` : cleanDesc;
  };

  const computeDashboard = (logsData, usersData, totalIngredientsCount, totalFeedsCount, totalSpeciesCount) => {
    const year = dayjs().year();
    const monthLabels = [];
    const monthMap = {};
    for (let m = 0; m < 12; m++) {
      const monthStr = dayjs(new Date(year, m, 1)).format('YYYY-MM');
      monthLabels.push(monthStr);
      monthMap[monthStr] = { create: 0, delete: 0, restore: 0, other: 0 };
    }

    const breakdownCounts = { create: 0, delete: 0, restore: 0, other: 0 };
    const logsByUser = {};
    const speciesCreatedByUser = {};
    const ingredientsByUserMap = {};

    logsData.forEach((log) => {
      const month = log.timestamp ? dayjs(log.timestamp).format('YYYY-MM') : null;
      const userKey = log.username || log.email || 'unknown';
      logsByUser[userKey] = (logsByUser[userKey] || 0) + 1;

      const action = detectActionType(log);
      if (breakdownCounts[action] !== undefined) breakdownCounts[action]++;
      if (month && monthMap[month]) monthMap[month][action] = (monthMap[month][action] || 0) + 1;

      if (action === 'create') speciesCreatedByUser[userKey] = (speciesCreatedByUser[userKey] || 0) + 1;
      if (log.category === 'ingredient' && log.description?.toLowerCase().includes('added')) ingredientsByUserMap[userKey] = (ingredientsByUserMap[userKey] || 0) + 1;
    });

    setTotals({
      totalUsers: usersData.length,
      totalSpeciesCreated: totalSpeciesCount,
      totalCreate: breakdownCounts.create,
      totalRestore: breakdownCounts.restore,
      totalIngredients: totalIngredientsCount,
      totalFeeds: totalFeedsCount,
    });

    const lineData = {
      labels: monthLabels.map((m) => dayjs(m).format('MMM')),
      datasets: [
        { label: 'Create', data: monthLabels.map((m) => monthMap[m].create), borderColor: '#4CAF50', backgroundColor: '#4CAF50', tension: 0.3, fill: false },
        { label: 'Delete', data: monthLabels.map((m) => monthMap[m].delete), borderColor: '#F44336', backgroundColor: '#F44336', tension: 0.3, fill: false },
        { label: 'Restore', data: monthLabels.map((m) => monthMap[m].restore), borderColor: '#2196F3', backgroundColor: '#2196F3', tension: 0.3, fill: false },
      ],
    };

    const doughnutData = {
      labels: ['Create', 'Delete', 'Restore', 'Other'],
      datasets: [{ data: [breakdownCounts.create, breakdownCounts.delete, breakdownCounts.restore, breakdownCounts.other], backgroundColor: ['#4CAF50', '#F44336', '#2196F3', '#FF9800'] }],
    };

    const topLoggersArr = Object.entries(logsByUser).map(([k, v]) => ({ user: k, logs: v })).sort((a, b) => b.logs - a.logs).slice(0, 10);
    const topSpeciesArr = Object.entries(speciesCreatedByUser).map(([k, v]) => ({ user: k, species: v })).sort((a, b) => b.species - a.species).slice(0, 10);
    const ingredientsByUserArray = Object.entries(ingredientsByUserMap).map(([user, count]) => ({ user, count })).sort((a, b) => b.count - a.count).slice(0, 10);

    setActionSeries(lineData);
    setActionBreakdown(doughnutData);
    setTopLoggers(topLoggersArr);
    setTopSpeciesCreators(topSpeciesArr);
    setIngredientsByUser(ingredientsByUserArray);
    setActivityFeed(logsData);
    setFilteredActivityFeed(logsData); // Initialize filtered data
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
    interaction: { mode: 'nearest', intersect: false },
    scales: {
      x: { ticks: { maxRotation: 0, minRotation: 0, font: { size: 12 } }, grid: { display: false } },
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 12 } }, grid: { drawBorder: false } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: true, position: 'right', labels: { boxWidth: 20, padding: 15 } }, tooltip: { enabled: true } },
  };

  const formatTimestamp = (timestamp) => dayjs(timestamp).format('MMM D, YYYY h:mm A');

  const categoryHeader = () => {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span>Category</span>
        <i
          className="pi pi-filter"
          style={{ cursor: 'pointer', fontSize: '1rem' }}
          onClick={(e) => categoryFilterRef.current.toggle(e)}
        />
        <OverlayPanel ref={categoryFilterRef} style={{ width: '200px' }}>
          <Dropdown
            value={categoryFilter}
            options={categories}
            onChange={(e) => {
              setCategoryFilter(e.value);
              const filteredData = e.value
                ? activityFeed.filter((log) => log.category === e.value)
                : activityFeed;
              setFilteredActivityFeed(filteredData);
              categoryFilterRef.current.hide();
            }}
            placeholder="Select Category"
            style={{ width: '100%' }}
            showClear
          />
        </OverlayPanel>
      </div>
    );
  };

  return (
    <div className="admin-page">
      <Toast ref={toast} />
      <h2 className="page-title">Admin Dashboard</h2>

      <div className="metric-cards">
        <div className="metric-card users"><span>{totals.totalUsers}</span><span>Total Users</span></div>
        <div className="metric-card species"><span>{totals.totalSpeciesCreated}</span><span>Total Species</span></div>
        <div className="metric-card created"><span>{totals.totalCreate}</span><span>Species Created</span></div>
        <div className="metric-card restored"><span>{totals.totalRestore}</span><span>Species Restored</span></div>
        <div className="metric-card ingredients"><span>{totals.totalIngredients}</span><span>Total Ingredients</span></div>
        <div className="metric-card feeds"><span>{totals.totalFeeds}</span><span>Total Feeds</span></div>
      </div>

      <div className="charts-row">
        <div className="chart-container large-chart">
          <div className="chart-header">
            <h3>User Actions Over Time</h3>
            <Button icon="pi pi-download" className="p-button-rounded p-button-outlined download-btn" onClick={() => downloadChart(lineChartRef, 'user-actions')} tooltip="Download as PNG" tooltipOptions={{ position: 'bottom' }} />
          </div>
          <Line ref={lineChartRef} data={actionSeries} options={lineOptions} />
        </div>

        <div className="chart-container small-chart">
          <div className="chart-header">
            <h3>Actions Breakdown</h3>
            <Button icon="pi pi-download" className="p-button-rounded p-button-outlined download-btn" onClick={() => downloadChart(doughnutChartRef, 'actions-breakdown')} tooltip="Download as PNG" tooltipOptions={{ position: 'bottom' }} />
          </div>
          <Doughnut ref={doughnutChartRef} data={actionBreakdown} options={doughnutOptions} />
        </div>
      </div>

      <div className="tables-row">
        <div className="table-container"><h3>Most Nutritional Logs Added</h3>
          <DataTable value={topLoggers} stripedRows responsiveLayout="scroll" loading={loading}><Column field="user" header="User" /><Column field="logs" header="Logs" /></DataTable>
        </div>
        <div className="table-container"><h3>Most Species Created</h3>
          <DataTable value={topSpeciesCreators} stripedRows responsiveLayout="scroll" loading={loading}><Column field="user" header="User" /><Column field="species" header="Species" /></DataTable>
        </div>
        <div className="table-container"><h3>Most Ingredients Added</h3>
          <DataTable value={ingredientsByUser} stripedRows loading={loading} emptyMessage="No ingredient additions found" paginator rows={5}><Column field="user" header="User" /><Column field="count" header="Ingredient" /></DataTable>
        </div>
        <div className="table-container full-width"><h3>Activity Feed</h3>
          <DataTable 
            value={filteredActivityFeed} 
            paginator 
            rows={5} 
            size="small" 
            stripedRows 
            loading={loading}
          >
            <Column 
              field="username" 
              header="User" 
              body={(rowData) => rowData.username || rowData.email || 'System'} 
            />
            <Column 
              field="description" 
              header="Action" 
              body={(rowData) => formatActivityDescription(rowData.description)} 
            />
            <Column 
              field="category" 
              header={categoryHeader}
            />
            <Column 
              field="timestamp" 
              header="Time" 
              body={(rowData) => formatTimestamp(rowData.timestamp)} 
            />
          </DataTable>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
