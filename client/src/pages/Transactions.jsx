import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { toast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Dropdown from '../components/ui/Dropdown';
import EmptyState from '../components/ui/EmptyState';
import { TableSkeleton } from '../components/ui/Loader';
import { 
  IoSearch, 
  IoDownload, 
  IoArrowBack, 
  IoArrowForward, 
  IoReceipt 
} from 'react-icons/io5';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('ALL'); // ALL, BUY, SELL
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/trade/history`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setTransactions(res.data || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load virtual ledger history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Filtered transactions
  const filteredTx = useMemo(() => {
    let result = [...transactions];
    
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(tx => tx.symbol.toLowerCase().includes(q));
    }

    if (filterType !== 'ALL') {
      result = result.filter(tx => tx.type === filterType);
    }

    return result;
  }, [transactions, searchTerm, filterType]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredTx.length / itemsPerPage) || 1;
  const paginatedTx = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredTx.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredTx, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterType]);

  const handleExportCSV = () => {
    if (transactions.length === 0) {
      toast.warning("No records to export.");
      return;
    }
    
    const headers = ['Date', 'Symbol', 'Type', 'Quantity', 'Price (INR)', 'Fees (INR)', 'Brokerage (INR)', 'STT (INR)', 'Total Amount (INR)', 'Status'];
    const rows = transactions.map(t => [
      new Date(t.createdAt).toLocaleString('en-IN'),
      t.symbol.replace('.NS', ''),
      t.type,
      t.quantity,
      t.price,
      t.fees?.total || 0,
      t.fees?.brokerage || 0,
      t.fees?.stt || 0,
      t.totalAmount,
      'Executed'
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Investly_Trade_Ledger_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Successfully exported virtual ledger history to CSV!");
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-text-primary tracking-tight">Ledger Logs</h1>
          <p className="text-muted text-sm mt-1">Audit log of all virtual buy/sell execution sessions.</p>
        </div>
        <Button variant="secondary" size="sm" onClick={handleExportCSV} icon={IoDownload}>
          Export CSV Ledger
        </Button>
      </div>

      {/* Filter and query toolbar */}
      <div className="p-4 bg-card-bg/40 border border-border-color/30 rounded-custom flex flex-col sm:flex-row gap-4">
        <div className="flex-1 max-w-md">
          <Input 
            icon={IoSearch}
            placeholder="Query transaction symbol (e.g. RELIANCE)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Dropdown 
            options={[
              { value: 'ALL', label: 'All Operations' },
              { value: 'BUY', label: 'Buy Orders' },
              { value: 'SELL', label: 'Sell Orders' },
            ]}
            value={filterType}
            onChange={setFilterType}
          />
        </div>
      </div>

      {/* Ledger list table */}
      {loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : paginatedTx.length > 0 ? (
        <div className="space-y-4">
          <Table headers={['Timestamp', 'Symbol', 'Action', 'Shares', 'Price', 'Calculated Fees', 'Net Value', 'Order Status']}>
            {paginatedTx.map((tx) => {
              const isBuy = tx.type === 'BUY';
              return (
                <tr key={tx._id} className="hover:bg-secondary-bg/30 transition-colors">
                  <td className="px-6 py-4 font-mono text-xs text-muted">
                    {new Date(tx.createdAt).toLocaleString('en-IN', {
                      day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                  <td className="px-6 py-4 font-bold text-text-primary">{tx.symbol.replace('.NS', '')}</td>
                  <td className="px-6 py-4">
                    <Badge variant={isBuy ? 'success' : 'danger'}>
                      {tx.type}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-text-primary">{tx.quantity}</td>
                  <td className="px-6 py-4 font-mono text-xs">{formatCurrency(tx.price)}</td>
                  <td className="px-6 py-4 font-mono text-xs">{formatCurrency(tx.fees?.total || (tx.price * tx.quantity * 0.002))}</td>
                  <td className="px-6 py-4 font-mono text-xs font-bold text-text-primary">{formatCurrency(tx.totalAmount)}</td>
                  <td className="px-6 py-4">
                    <Badge variant="primary">EXECUTED</Badge>
                  </td>
                </tr>
              );
            })}
          </Table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-between items-center bg-secondary-bg/30 border border-border-color/20 rounded-lg p-3">
              <span className="text-xs font-semibold text-muted">
                Page {currentPage} of {totalPages}
              </span>
              <div className="flex gap-2">
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  icon={IoArrowBack}
                >
                  Prev
                </Button>
                <Button 
                  variant="secondary" 
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  icon={IoArrowForward}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState 
          title="No ledger logs matching filters"
          description="Try modifying the symbol search query or change filter selections."
          icon={IoReceipt}
        />
      )}

    </div>
  );
};

export default Transactions;
