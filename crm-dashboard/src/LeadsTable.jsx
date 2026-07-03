import { useState, useMemo } from "react";

export default function LeadsTable({ 
  leads, 
  selectedSource, 
  onSelectSource,
  selectedEmployee,
  onSelectEmployee,
  tableRef 
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Status mapping for badge colors — deep rich palette
  const statusColors = {
    "Consumed":     "#0369a1",
    "Walkin":       "#065f46",
    "FUP Done":     "#92400e",
    "Prospect":     "#5b21b6",
    "Registration": "#9d174d",
    "Closed":       "#9a3412"
  };

  // Counselor mapping for pill colors — deep rich palette
  const counselorColors = {
    "Neha Sharma":     "#92400e",
    "Vikram Malhotra": "#1d4ed8",
    "Priya Iyer":      "#9d174d",
    "Amit Sen":        "#065f46",
    "Ananya Roy":      "#5b21b6",
    "Rajesh Verma":    "#9a3412",
    "Siddharth Rao":   "#0369a1",
    "Divya Nair":      "#831843",
    "Sneha Reddy":     "#3f6212",
    "Aditya Mishra":   "#713f12",
    "Rohan Joshi":     "#155e75",
    "Kriti Jain":      "#7f1d1d"
  };

  // Filter leads based on search term, source, employee, and status
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      const matchesSearch = 
        lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.course.toLowerCase().includes(searchTerm.toLowerCase()) ||
        lead.notes.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesSource = 
        !selectedSource || 
        lead.source.split("\n")[0] === selectedSource.split("\n")[0];

      const matchesEmployee = 
        !selectedEmployee || 
        lead.employee === selectedEmployee;

      const matchesStatus = 
        selectedStatus === "All" || 
        lead.status === selectedStatus;

      return matchesSearch && matchesSource && matchesEmployee && matchesStatus;
    });
  }, [leads, searchTerm, selectedSource, selectedEmployee, selectedStatus]);

  // Handle page resets when filters change
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage) || 1;
  const paginatedLeads = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLeads.slice(start, start + itemsPerPage);
  }, [filteredLeads, currentPage]);

  const handleStatusChange = (status) => {
    setSelectedStatus(status);
    setCurrentPage(1);
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchTerm("");
    setSelectedStatus("All");
    onSelectSource(null);
    onSelectEmployee(null);
    setCurrentPage(1);
  };

  const exportToCSV = () => {
    const headers = ["Lead ID", "Date", "Name", "Email", "Phone", "Source", "Course", "Counselor", "Status", "Notes"];
    const csvRows = [
      headers.join(","),
      ...filteredLeads.map(lead => [
        `"${lead.id}"`,
        `"${lead.date}"`,
        `"${lead.name}"`,
        `"${lead.email}"`,
        `"${lead.phone}"`,
        `"${lead.source.replace(/\n/g, ' ')}"`,
        `"${lead.course.replace(/\n/g, ' ')}"`,
        `"${lead.employee}"`,
        `"${lead.status}"`,
        `"${lead.notes.replace(/"/g, '""')}"`
      ].join(","))
    ];
    
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `merida_leads_${selectedSource ? selectedSource.replace(/\s+/g, '_') : 'all'}_${selectedEmployee ? selectedEmployee.replace(/\s+/g, '_') : 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="chart-panel leads-panel" ref={tableRef}>
      <div className="panel-title leads-panel-title">
        <span>Leads Detailed Directory</span>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {selectedSource && (
            <span className="active-filter-badge">
              Source: {selectedSource} 
              <button onClick={() => onSelectSource(null)} className="clear-badge-btn">×</button>
            </span>
          )}
          {selectedEmployee && (
            <span 
              className="active-filter-badge" 
              style={{ 
                color: counselorColors[selectedEmployee], 
                borderColor: `${counselorColors[selectedEmployee]}66`,
                background: `${counselorColors[selectedEmployee]}18` 
              }}
            >
              Counselor: {selectedEmployee} 
              <button 
                onClick={() => onSelectEmployee(null)} 
                className="clear-badge-btn" 
                style={{ color: counselorColors[selectedEmployee] }}
              >
                ×
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="leads-controls">
        <div className="search-box-wrap">
          <span className="search-icon">🔍</span>
          <input 
            type="text" 
            placeholder="Search leads by name, course, or ID..." 
            value={searchTerm} 
            onChange={handleSearchChange}
            className="search-input"
          />
          {searchTerm && (
            <button className="clear-search-btn" onClick={() => setSearchTerm("")}>×</button>
          )}
        </div>

        <div className="controls-right">
          <button onClick={exportToCSV} className="btn-secondary btn-export">
            📥 Export CSV
          </button>
          {(selectedSource || selectedEmployee || selectedStatus !== "All" || searchTerm) && (
            <button onClick={clearAllFilters} className="btn-secondary btn-reset">
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="status-tabs-container">
        <div className="status-tabs">
          {["All", "Consumed", "Walkin", "FUP Done", "Prospect", "Registration", "Closed"].map((status) => {
            const count = leads.filter(l => 
              (!selectedSource || l.source.split("\n")[0] === selectedSource.split("\n")[0]) && 
              (!selectedEmployee || l.employee === selectedEmployee) &&
              (status === "All" || l.status === status)
            ).length;

            const isActive = selectedStatus === status;
            const color = statusColors[status] || "#e2e8f0";

            return (
              <button
                key={status}
                onClick={() => handleStatusChange(status)}
                className={`status-tab ${isActive ? "active" : ""}`}
                style={{ 
                  "--active-color": color,
                  borderColor: isActive ? color : "var(--border)"
                }}
              >
                <span className="tab-dot" style={{ background: color }} />
                <span className="tab-label">{status}</span>
                <span className="tab-count" style={{ color: isActive ? "#fff" : color }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Container */}
      <div className="table-responsive">
        <table className="leads-table">
          <thead>
            <tr>
              <th>Lead ID</th>
              <th>Date</th>
              <th>Name</th>
              <th>Source</th>
              <th>Course</th>
              <th>Counselor</th>
              <th>Status</th>
              <th>Notes / Action Item</th>
            </tr>
          </thead>
          <tbody>
            {paginatedLeads.length > 0 ? (
              paginatedLeads.map((lead) => (
                <tr key={lead.id} className="lead-row-tr">
                  <td className="lead-id-cell">{lead.id}</td>
                  <td>{lead.date}</td>
                  <td>
                    <div className="lead-name-info">
                      <span className="lead-name-txt">{lead.name}</span>
                      <span className="lead-contact-txt">{lead.phone}</span>
                    </div>
                  </td>
                  <td>
                    <span 
                      className="source-pill" 
                      onClick={() => onSelectSource(lead.source)}
                      style={{ cursor: "pointer" }}
                    >
                      {lead.source}
                    </span>
                  </td>
                  <td>
                    <span className="course-name-td" title={lead.course}>
                      {lead.course.replace("\n", " ")}
                    </span>
                  </td>
                  <td>
                    <span 
                      className="source-pill" 
                      onClick={() => onSelectEmployee(lead.employee)}
                      style={{ 
                        cursor: "pointer",
                        color: counselorColors[lead.employee],
                        borderColor: `${counselorColors[lead.employee]}44`,
                        background: `${counselorColors[lead.employee]}10`
                      }}
                    >
                      👤 {lead.employee}
                    </span>
                  </td>
                  <td>
                    <span 
                      className="status-badge" 
                      style={{ 
                        color: statusColors[lead.status], 
                        borderColor: `${statusColors[lead.status]}44`,
                        background: `${statusColors[lead.status]}12`,
                        boxShadow: `0 0 6px ${statusColors[lead.status]}11`
                      }}
                    >
                      {lead.status}
                    </span>
                  </td>
                  <td className="notes-cell" title={lead.notes}>{lead.notes}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="8" className="no-leads-row">
                  <div className="no-leads-content">
                    <span className="no-leads-icon">📭</span>
                    <h3>No leads found matching the filters</h3>
                    <p>Try resetting the search or filters to see more leads.</p>
                    <button onClick={clearAllFilters} className="btn-primary">
                      Clear All Filters
                    </button>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination & Summary */}
      <div className="leads-footer">
        <div className="leads-summary">
          Showing <span className="highlight-text">{filteredLeads.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1}</span> to{" "}
          <span className="highlight-text">
            {Math.min(currentPage * itemsPerPage, filteredLeads.length)}
          </span>{" "}
          of <span className="highlight-text">{filteredLeads.length}</span> leads
        </div>

        {totalPages > 1 && (
          <div className="pagination">
            <button 
              className="page-btn" 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ◀ Prev
            </button>
            <span className="page-indicator">
              Page {currentPage} of {totalPages}
            </span>
            <button 
              className="page-btn" 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              Next ▶
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
