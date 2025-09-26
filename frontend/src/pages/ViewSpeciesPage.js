import React, { useEffect, useRef, useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Dialog } from 'primereact/dialog';
import { Menu } from 'primereact/menu';
import { Toast } from 'primereact/toast';
import { useNavigate } from 'react-router-dom';
import { InputTextarea } from 'primereact/inputtextarea';
import { useAuth } from '@clerk/clerk-react';
import html2canvas from 'html2canvas';
import '../styles/ViewSpeciesPage.css';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

import { Bar } from 'react-chartjs-2';
import { getSpeciesWithDietSpecs, deleteSpecies } from '../services/speciesService';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const ViewSpeciesPage = () => {
  const [species, setSpecies] = useState([]);
  const [searchValue, setSearchValue] = useState('');
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteDialogVisible, setDeleteDialogVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [upvotes, setUpvotes] = useState({});
  const [reviews, setReviews] = useState({});
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedSpecies, setSelectedSpecies] = useState(null);
  const [newReview, setNewReview] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState(1);

  const toast = useRef(null);
  const actionMenu = useRef(null);
  const chartRef = useRef(null);
  const navigate = useNavigate();
  const { getToken } = useAuth();

  useEffect(() => {
    loadSpeciesWithDiet();
  }, []);

  const loadSpeciesWithDiet = async (search = '') => {
  try {
    setIsLoading(true);
    const token = await getToken();
    const response = await getSpeciesWithDietSpecs(token, search);

    // Add createdBy field to indicate all species are created by admins
    const speciesData = response.data.map(species => ({
      ...species,
      createdBy: 'Admin'
    }));
    setSpecies(speciesData);

    // Preserve existing upvotes
   setUpvotes(prevUpvotes => {
  const updatedUpvotes = { ...prevUpvotes };
  speciesData.forEach(species => {
    // Only initialize if it's completely missing
    if (updatedUpvotes[species.species_id] === undefined) {
      updatedUpvotes[species.species_id] = 0;
    }
  });
  return updatedUpvotes;
});


    // Preserve existing reviews
    setReviews(prevReviews => {
      const updatedReviews = { ...prevReviews };
      speciesData.forEach(species => {
        if (!(species.species_id in updatedReviews)) {
          updatedReviews[species.species_id] = [];
        }
      });
      return updatedReviews;
    });

  } catch (error) {
    console.error('Failed to load species:', error);
    toast.current?.show({
      severity: 'error',
      summary: 'Error',
      detail: 'Failed to fetch species with diet specs.',
    });
  } finally {
    setIsLoading(false);
  }
};


  const handleUpvote = (speciesId) => {
    setUpvotes(prev => ({
      ...prev,
      [speciesId]: (prev[speciesId] || 0) + 1
    }));

    toast.current?.show({
      severity: 'success',
      summary: 'Upvoted!',
      detail: 'Species upvoted successfully.',
    });
  };

  const handleReviewClick = (species) => {
    setSelectedSpecies(species);
    setReviewModalVisible(true);
    setNewReview('');
  };

  const handleAddReview = () => {
    if (!newReview.trim()) {
      toast.current?.show({
        severity: 'warn',
        summary: 'Warning',
        detail: 'Please enter a review before submitting.',
      });
      return;
    }

    const reviewData = {
      id: Date.now(),
      text: newReview.trim(),
      author: 'Current User',
      date: new Date().toLocaleDateString(),
      speciesId: selectedSpecies.species_id
    };

    setReviews(prev => ({
      ...prev,
      [selectedSpecies.species_id]: [...(prev[selectedSpecies.species_id] || []), reviewData]
    }));

    setNewReview('');
    toast.current?.show({
      severity: 'success',
      summary: 'Review Added!',
      detail: 'Your review has been added successfully.',
    });
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 1 ? -1 : 1);
    } else {
      setSortField(field);
      setSortOrder(1);
    }
  };

  const getSortedSpecies = () => {
    if (!sortField) return species;

    return [...species].sort((a, b) => {
      let aValue, bValue;

      if (sortField === 'upvotes') {
        aValue = upvotes[a.species_id] || 0;
        bValue = upvotes[b.species_id] || 0;
      } else if (sortField === 'reviews') {
        aValue = reviews[a.species_id]?.length || 0;
        bValue = reviews[b.species_id]?.length || 0;
      } else {
        return 0;
      }

      if (aValue < bValue) return -1 * sortOrder;
      if (aValue > bValue) return 1 * sortOrder;
      return 0;
    });
  };

  const upvoteTemplate = (rowData) => {
    const speciesId = rowData.species_id;
    const upvoteCount = upvotes[speciesId] || 0;

    return (
      <div className="flex align-items-center justify-content-center gap-2">
        <Button
          icon="pi pi-thumbs-up"
          className="p-button-sm p-button-outlined p-button-success upvote-button"
          onClick={() => handleUpvote(speciesId)}
          tooltip="Upvote this species"
          tooltipOptions={{ position: 'top' }}
        />
        <span className="upvote-count">{upvoteCount}</span>
      </div>
    );
  };

  const reviewTemplate = (rowData) => {
    const speciesId = rowData.species_id;
    const reviewCount = reviews[speciesId]?.length || 0;

    return (
      <div className="flex align-items-center justify-content-center gap-2">
        <Button
          icon="pi pi-comment"
          className="p-button-sm p-button-outlined p-button-info review-button"
          onClick={() => handleReviewClick(rowData)}
          tooltip="View/Add Reviews"
          tooltipOptions={{ position: 'top' }}
        />
        <span className="review-count">{reviewCount}</span>
      </div>
    );
  };

  const upvoteHeaderTemplate = () => (
    <div className="flex align-items-center justify-content-center gap-2 cursor-pointer sortable-header" onClick={() => handleSort('upvotes')}>
      <span>Upvotes</span>
      <i className={`pi ${sortField === 'upvotes' ? (sortOrder === 1 ? 'pi-sort-up' : 'pi-sort-down') : 'pi-sort'}`}></i>
    </div>
  );

  const reviewHeaderTemplate = () => (
    <div className="flex align-items-center justify-content-center gap-2 cursor-pointer sortable-header" onClick={() => handleSort('reviews')}>
      <span>Reviews</span>
      <i className={`pi ${sortField === 'reviews' ? (sortOrder === 1 ? 'pi-sort-up' : 'pi-sort-down') : 'pi-sort'}`}></i>
    </div>
  );

  const prepareChartData = () => {
    const grouped = {};
    let sumProtein = 0, sumLipid = 0, sumEnergy = 0, sumPhosphorus = 0, sumLcPUFA = 0, totalCount = 0;

    species.forEach((item) => {
      const cat = item.category_name || 'Unknown';
      const protein = (Number(item.protein_min) + Number(item.protein_max)) / 2 || 0;
      const lipid = (Number(item.lipid_min) + Number(item.lipid_max)) / 2 || 0;
      const energy = (Number(item.gross_energy_min) + Number(item.gross_energy_max)) / 2 || 0;
      const phosphorus = (Number(item.phosphorus_min) + Number(item.phosphorus_max)) / 2 || 0;
      const lcPUFA = (Number(item.lcPUFA_min) + Number(item.lcPUFA_max)) / 2 || 0;

      if (!grouped[cat]) {
        grouped[cat] = { count: 0, protein: 0, lipid: 0, energy: 0, phosphorus: 0, lcPUFA: 0 };
      }

      grouped[cat].protein += protein;
      grouped[cat].lipid += lipid;
      grouped[cat].energy += energy;
      grouped[cat].phosphorus += phosphorus;
      grouped[cat].lcPUFA += lcPUFA;
      grouped[cat].count += 1;

      sumProtein += protein;
      sumLipid += lipid;
      sumEnergy += energy;
      sumPhosphorus += phosphorus;
      sumLcPUFA += lcPUFA;
      totalCount += 1;
    });

    const categories = [], proteinData = [], lipidData = [], energyData = [], phosphorusData = [], lcPUFAData = [];
    for (const cat in grouped) {
      const avg = grouped[cat];
      categories.push(cat);
      proteinData.push((avg.protein / avg.count).toFixed(2));
      lipidData.push((avg.lipid / avg.count).toFixed(2));
      energyData.push((avg.energy / avg.count).toFixed(2));
      phosphorusData.push((avg.phosphorus / avg.count).toFixed(2));
      lcPUFAData.push((avg.lcPUFA / avg.count).toFixed(2));
    }

    return {
      categories,
      proteinData,
      lipidData,
      energyData,
      phosphorusData,
      lcPUFAData,
      summary: {
        avgProtein: (sumProtein / totalCount).toFixed(2),
        avgLipid: (sumLipid / totalCount).toFixed(2),
        avgEnergy: (sumEnergy / totalCount).toFixed(2),
        avgPhosphorus: (sumPhosphorus / totalCount).toFixed(2),
        avgLcPUFA: (sumLcPUFA / totalCount).toFixed(2),
      },
    };
  };

  const chartDataObj = prepareChartData();

  const data = {
    labels: chartDataObj.categories,
    datasets: [
      { label: 'Protein', data: chartDataObj.proteinData, backgroundColor: '#FF6384' },
      { label: 'Lipid', data: chartDataObj.lipidData, backgroundColor: '#36A2EB' },
      { label: 'Energy', data: chartDataObj.energyData, backgroundColor: '#FFCE56' },
      { label: 'Phosphorus', data: chartDataObj.phosphorusData, backgroundColor: '#4BC0C0' },
      { label: 'lcPUFA', data: chartDataObj.lcPUFAData, backgroundColor: '#9966FF' },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Nutritional Composition by Weight Category', font: { size: 18 } },
      tooltip: { mode: 'index', intersect: false },
    },
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: { stacked: true, title: { display: true, text: 'Weight Categories' } },
      y: { stacked: true, title: { display: true, text: 'Nutritional Value (Average %)' }, beginAtZero: true },
    },
  };

  const downloadChart = async () => {
    const canvas = chartRef.current.canvas;
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'nutritional_chart.png';
    link.href = image;
    link.click();
  };

  // Excel-friendly CSV: semicolon delimiter + CRLF line breaks
  const downloadTableCSV = () => {
    const SEP = ';'; // Excel often uses system list separator (commonly ';')
    const headers = [
      'Common Name',
      'Scientific Name',
      'Weight Category',
      'Protein Min',
      'Protein Max',
      'Lipid Min',
      'Lipid Max',
      'Energy Min',
      'Energy Max',
      'Phosphorus Min',
      'Phosphorus Max',
      'lcPUFA Min',
      'lcPUFA Max',
      'Created By'
    ];

    const rows = species.map((item) => [
      item.common_name ?? '',
      item.scientific_name ?? '',
      item.category_name ?? '',
      item.protein_min ?? '',
      item.protein_max ?? '',
      item.lipid_min ?? '',
      item.lipid_max ?? '',
      item.gross_energy_min ?? '',
      item.gross_energy_max ?? '',
      item.phosphorus_min ?? '',
      item.phosphorus_max ?? '',
      item.lcPUFA_min ?? '',
      item.lcPUFA_max ?? '',
      item.createdBy ?? 'Admin'
    ]);

    const escapeCell = (val) => {
      const s = String(val).replace(/"/g, '""');
      // Quote if contains separator, comma, or newline
      return /[";\n,\r]/.test(s) ? `"${s}"` : s;
    };

    const lines = [
      headers.map(escapeCell).join(SEP),
      ...rows.map((r) => r.map(escapeCell).join(SEP)),
    ];

    // Prepend BOM, use CRLF for Windows Excel
    const csv = '\uFEFF' + lines.join('\r\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'species_with_diet_specs.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDeleteClick = () => setDeleteDialogVisible(true);

  const handleDeleteSpecies = async () => {
    const token = await getToken();
    const deletionPromises = selectedRows.map(async (row) => {
      try {
        await deleteSpecies(token, row.species_id);
        toast.current.show({ severity: 'success', summary: 'Deleted', detail: `Deleted species: ${row.common_name}` });
      } catch (error) {
        console.error('Delete failed:', error);
        toast.current.show({ severity: 'error', summary: 'Error', detail: `Failed to delete: ${row.common_name}` });
      }
    });
    await Promise.allSettled(deletionPromises);
    loadSpeciesWithDiet();
    setDeleteDialogVisible(false);
    setSelectedRows([]);
  };

  const rowClassName = (rowData) => {
    return rowData.createdBy === 'Admin' ? 'admin-row' : '';
  };

  const createdByTemplate = (rowData) => {
    return <span className="created-by">{rowData.createdBy}</span>;
  };

  return (
    <div className='p-4'>
      <Toast ref={toast} position='top-right' />
      <h1 className='mb-4'>Diet Specifications</h1>

      <div className='flex justify-content-between align-items-center mb-3'>
        {/* Search input with fixed width */}
        <InputText
          value={searchValue}
          onChange={(e) => {
            const value = e.target.value;
            setSearchValue(value);
            loadSpeciesWithDiet(value);
          }}
          placeholder='Search by Common or Scientific Name'
          className='w-20rem'
        />

        {/* Actions aligned in a row */}
        <div className='flex gap-2 align-items-center'>
          <Button label='Add Species' icon='pi pi-plus' onClick={() => navigate('/add-species')} />
          <Button label='More Info' icon='pi pi-info-circle' className='p-button-help' onClick={() => navigate('/species')} />
          <Button label='Download CSV' icon='pi pi-download' className='p-button-secondary' onClick={downloadTableCSV} />
          <Button icon='pi pi-ellipsis-v' className='p-button-text' onClick={(e) => actionMenu.current.toggle(e)} aria-haspopup />
          <Menu
            model={[
              { label: 'Delete Species', icon: 'pi pi-trash', disabled: !selectedRows.length, command: handleDeleteClick }
            ]}
            popup
            ref={actionMenu}
          />
        </div>
      </div>

      <DataTable
  key={JSON.stringify(upvotes)}   
  value={getSortedSpecies()}
  selection={selectedRows}
  onSelectionChange={(e) => setSelectedRows(e.value)}
  dataKey='species_id'
  loading={isLoading}
  paginator
  rows={10}
  rowsPerPageOptions={[10, 20, 50]}
  rowClassName={rowClassName}
>

        <Column selectionMode='multiple' headerStyle={{ width: '3rem' }} />
        <Column field='common_name' header='Common Name' />
        <Column field='scientific_name' header='Scientific Name' />
        <Column field='category_name' header='Weight Category' />
        <Column field='protein_min' header='Protein Min' />
        <Column field='protein_max' header='Protein Max' />
        <Column field='lipid_min' header='Lipid Min' />
        <Column field='lipid_max' header='Lipid Max' />
        <Column field='gross_energy_min' header='Energy Min' />
        <Column field='gross_energy_max' header='Energy Max' />
        <Column field='phosphorus_min' header='Phosphorus Min' />
        <Column field='phosphorus_max' header='Phosphorus Max' />
        <Column field='lcPUFA_min' header='lcPUFA Min' />
        <Column field='lcPUFA_max' header='lcPUFA Max' />
        <Column field='createdBy' header='Created By' body={createdByTemplate} />
        <Column header={upvoteHeaderTemplate} body={upvoteTemplate} style={{ width: '120px' }} />
        <Column header={reviewHeaderTemplate} body={reviewTemplate} style={{ width: '120px' }} />
        <Column
          body={(row) => (
            <>
              <Button
                label="Edit"
                icon="pi pi-pen-to-square"
                className='text-white p-button-info'
                onClick={() => {
                  navigate(`/edit-species/${row.species_id}`, {
                    state: [row]
                  });
                }}
              />
            </>
          )}
          sortable
        />
      </DataTable>

      {/* Chart and Summary Section */}
      <div style={{ marginTop: '3rem', display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '2rem' }}>
        <div style={{ width: '600px', height: '300px' }}>
          <Bar ref={chartRef} data={data} options={options} />
        </div>
        <div style={{ border: '1px solid #ddd', borderRadius: '12px', padding: '1.5rem 2rem', backgroundColor: '#f9f9f9', minWidth: '240px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)', fontSize: '14px', textAlign: 'left', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h4 style={{ marginBottom: '1rem', color: '#333' }}>Average Nutrient Values</h4>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, lineHeight: '1.8' }}>
              <li><strong>Protein:</strong> {chartDataObj.summary.avgProtein}%</li>
              <li><strong>Lipid:</strong> {chartDataObj.summary.avgLipid}%</li>
              <li><strong>Energy:</strong> {chartDataObj.summary.avgEnergy}%</li>
              <li><strong>Phosphorus:</strong> {chartDataObj.summary.avgPhosphorus}%</li>
              <li><strong>lcPUFA:</strong> {chartDataObj.summary.avgLcPUFA}%</li>
            </ul>
          </div>
          <div style={{ marginTop: '1rem', textAlign: 'right' }}>
            <Button label='Download Chart' icon='pi pi-download' onClick={downloadChart} className='p-button-sm p-button-secondary' />
          </div>
        </div>
      </div>

      <Dialog
        header='Confirm Delete'
        visible={deleteDialogVisible}
        style={{ width: '30vw' }}
        onHide={() => setDeleteDialogVisible(false)}
        footer={
          <>
            <Button label='Cancel' onClick={() => setDeleteDialogVisible(false)} />
            <Button label='Delete' className='p-button-danger' onClick={handleDeleteSpecies} />
          </>
        }
      >
        <p>Are you sure you want to permanently delete the selected species?</p>
      </Dialog>

      <Dialog
        header={`Reviews for ${selectedSpecies?.common_name || 'Species'}`}
        visible={reviewModalVisible}
        style={{ width: '50vw', maxWidth: '600px' }}
        onHide={() => setReviewModalVisible(false)}
        footer={
          <div className="flex justify-content-end gap-2">
            <Button label='Cancel' onClick={() => setReviewModalVisible(false)} />
            <Button label='Add Review' icon='pi pi-plus' onClick={handleAddReview} />
          </div>
        }
      >
        <div className="review-modal-content">
          {/* Existing Reviews */}
          <div className="mb-4">
            <h4>Existing Reviews</h4>
            {selectedSpecies && reviews[selectedSpecies.species_id]?.length > 0 ? (
              <div className="reviews-list">
                {reviews[selectedSpecies.species_id].map((review) => (
                  <div key={review.id} className="review-item">
                    <div className="review-header">
                      <span className="review-author">{review.author}</span>
                      <span className="review-date">{review.date}</span>
                    </div>
                    <p className="review-text">{review.text}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted">No reviews yet. Be the first to add one!</p>
            )}
          </div>

          <div className="mb-3">
            <h4>Add Your Review</h4>
            <InputTextarea
              value={newReview}
              onChange={(e) => setNewReview(e.target.value)}
              placeholder="Share your thoughts about this species..."
              rows={4}
              className="w-full"
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default ViewSpeciesPage;
