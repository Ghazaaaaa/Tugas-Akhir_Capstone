import { useState, useEffect } from "react";
import { db } from "../../firebase-config";
import { collection, getDocs } from "firebase/firestore";
import Toast from "../../components/Toast";
import EnhancedAnalytics from "../../components/admin/EnhancedAnalytics";

const TicketStatisticsPage = () => {
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);

  // Fetch tickets and users for analytics
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch tickets
        const ticketsCollection = collection(db, "tickets");
        const ticketsSnapshot = await getDocs(ticketsCollection);
        const ticketsList = ticketsSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTickets(ticketsList);

        // Fetch users
        const usersCollection = collection(db, "users");
        const usersSnapshot = await getDocs(usersCollection);
        const usersList = usersSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setUsers(usersList);
      } catch (error) {
        console.error("Error fetching data:", error);
        setToast({
          message: "Failed to load data. Please try again.",
          type: "error",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Clear toast after timeout
  useEffect(() => {
    if (toast.message) {
      const timer = setTimeout(() => {
        setToast({ message: "", type: "success" });
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="w-full px-4 md:px-6 py-4 md:py-6 space-y-6">
      <h1 className="text-2xl font-bold">Ticket Statistics</h1>

      {/* Toast notification */}
      {toast.message && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ message: "", type: "success" })}
        />
      )}

      {/* Enhanced Analytics Charts Section */}
      <EnhancedAnalytics
        tickets={tickets}
        users={users}
        showExportButtons={true}
      />
    </div>
  );
};

export default TicketStatisticsPage;
