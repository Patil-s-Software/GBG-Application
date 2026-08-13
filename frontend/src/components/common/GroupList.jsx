import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CreateGroupModal from "./CreateGroupModal";
import { addGroup, getGroups } from "../../services/groupService";

const GroupList = () => {
  const navigate = useNavigate();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await getGroups();
      setGroups(data);
    } catch (err) {
      console.error(err);
      setError("Failed to load groups");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGroup = async (newGroupData) => {
    try {
      await addGroup(newGroupData);
      await loadGroups(); 
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      alert("Failed to create group");
    }
  };

  // Fixed to match the uppercase enums from your Java backend
  const getIcon = (category) => {
    const cat = category ? category.toUpperCase() : 'OTHER';
    switch (cat) {
        case 'TRIP': return '✈️';
        case 'HOME': return '🏠';
        case 'FLATMATES': return '🛋️';
        case 'HOSTEL_AND_PG': return '🏢';
        case 'COUPLE': return '❤️';
        case 'COLLEAGUES': return '💼';
        case 'SPORTS_AND_CLUBS': return '⚽';
        case 'FESTIVAL': return '🎇';
        case 'OTHER': return '📄';
        default: return '👥';
    }
  };

  if (loading) {
    return (
      <div className="container-fluid py-5 text-center">
        <div className="spinner-border text-primary mb-3" role="status" />
        <p className="text-muted">Loading groups...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container-fluid py-5 text-center">
        <p className="text-danger fw-semibold">{error}</p>
        <button className="btn btn-outline-primary mt-2" onClick={loadGroups}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="container-fluid py-4 animate-fade-in">
      {/* Header Section */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">My Groups</h2>
          <p className="text-muted">Manage your shared expenses.</p>
        </div>

        <button
          className="btn btn-primary d-flex align-items-center gap-2 shadow-sm"
          onClick={() => setIsModalOpen(true)}
        >
          <i className="bi bi-plus-lg"></i>
          <span className="d-none d-md-block">Create Group</span>
        </button>
      </div>

      {/* Groups Grid */}
      <div className="row g-4">
        {groups.map((group) => (
          <div key={group.id} className="col-md-6 col-lg-4">
            <div
              className="card h-100 shadow-sm border hover-shadow"
              style={{ cursor: "pointer", transition: "transform 0.2s" }}
              onClick={() => navigate(`/groups/${group.id}`)}
              onMouseEnter={(e) =>
                (e.currentTarget.style.transform = "translateY(-3px)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.transform = "translateY(0)")
              }
            >
              <div className="card-body">
                <div className="d-flex justify-content-between mb-3">
                  <div className="d-flex gap-3 align-items-center">
                    <div
                      className="bg-body-tertiary rounded-3 d-flex align-items-center justify-content-center fs-4"
                      style={{ width: "48px", height: "48px" }}
                    >
                      {getIcon(group.category)}
                    </div>
                    <div>
                      {/* Fixed mapped variables: group.name and group.category */}
                      <h5 className="card-title fw-bold mb-0 text-capitalize">
                        {group.name}
                      </h5>
                      <small className="text-muted text-capitalize">
                        {group.category ? group.category.replace(/_/g, ' ').toLowerCase() : 'Group'}
                      </small>
                    </div>
                  </div>
                </div>

                <hr className="my-3 text-secondary opacity-25" />

                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">
                    <i className="bi bi-people me-1"></i>{" "}
                    {group.memberCount || (group.members ? group.members.length : 1)} members
                  </small>

                  {group.balance === 0 || !group.balance ? (
                    <span className="badge bg-secondary-subtle text-secondary-emphasis rounded-pill px-3">
                      Settled
                    </span>
                  ) : group.balance > 0 ? (
                    <span className="badge bg-success-subtle text-success rounded-pill px-3">
                      Gets ₹{group.balance}
                    </span>
                  ) : (
                    <span className="badge bg-danger-subtle text-danger rounded-pill px-3">
                      Owes ₹{Math.abs(group.balance)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {groups.length === 0 && (
          <div className="col-12 text-center py-5">
            <div className="mb-3 fs-1 text-muted">📂</div>
            <h5 className="fw-bold">No groups found</h5>
            <p className="text-muted">
              Create a group to start tracking expenses.
            </p>
          </div>
        )}
      </div>

      <CreateGroupModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleCreateGroup}
      />
    </div>
  );
};

export default GroupList;