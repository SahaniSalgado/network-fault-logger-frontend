import { Link, Routes, Route } from "react-router-dom";

export default function AdminPage() {
  return (
    
    <div className="w-full h-screen bg-amber-400 flex">

      

      {/* Sidebar */}
      <div className="w-[300px] h-full bg-white flex flex-col p-4 gap-4">

        <Link to="/admin">Dashboard</Link>
        <Link to="/admin/users">Users</Link>
        <Link to="/admin/faults">Faults</Link>
        <Link to="/admin/reports">Reports & Analytics</Link>

      </div>


      

      {/* Content */}
      
      <>
      
          <style>{`
            .animated-bg {
              background: linear-gradient(
                -45deg,
                #023EBA,
                #064E3B,
                #0A2342
              );

              background-size: 400% 400%;
              animation: gradientMove 10s ease infinite;
              min-height: 100vh;
              width: 100%;
            }

            @keyframes gradientMove {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
          `}</style>

        <div className="w-[calc(100%-300px)] h-screen animated-bg p-4 text-white flex flex-col">

          

          
          <Routes>
            <Route index element={<h1>Dashboard</h1>} />
            <Route path="users" element={<h1>Users Page</h1>} />
            <Route path="faults" element={<h1>Faults Page</h1>} />
            <Route path="reports" element={<h1>Reports Page</h1>} />
          </Routes>
        </div>
      </>

    </div>
  );
}