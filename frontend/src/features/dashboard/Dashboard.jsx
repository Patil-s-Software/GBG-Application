
const Dashboard = () => {
    return (
        <div className="container-fluid">
            {/* Header Section */}
            <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                <h1 className="h2">Dashboard</h1>
            </div>

            {/* Content Row */}
            <div className="row">
                {/* CARD 2: Different Background */}
                <div className="col-md-6 col-lg-4 mb-4">
                    {/* 'bg-body-tertiary' is light gray in Light Mode, and slightly lighter dark in Dark Mode */}
                    <div className="p-4 rounded-3 bg-body-tertiary border h-100">
                        <h4>Coming Soon</h4>
                        <button className="btn btn-outline-primary">Dashboard</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;