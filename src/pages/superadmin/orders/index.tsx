"use client";

import SuperAdminLayout from "@/layout/superadminlayout";
import {
  Typography,
  Paper,
  Box,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  CircularProgress,
  Alert,
} from "@mui/material";
import { useEffect, useState } from "react";
import { supabase } from "@/config/supabase/supabase.client";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { formatDate, formatDateTime } from "@/utils/dateFormatter";
interface Order {
  id: string;
  customer_id: string;
  customerEmail: string; // Will be fetched from auth.users.email
  totalAmmount: number;
  status: string;
  created_at: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch orders with customer email from auth.users
  const fetchOrders = async () => {
    setLoading(true);
    try {
      console.log("[Orders] Fetching orders...");

      // Step 1: Get all orders
      const { data: ordersData, error: ordersError } = await supabase
        .from("orders")
        .select()
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;

      console.log("[Orders] Fetched", ordersData.length, "orders");

      // Step 2: For each order, fetch customer email from auth.users
      const enrichedOrders = await Promise.all(
        ordersData.map(async (order: any) => {
          let customerEmail = "Unknown";

          // ✅ Fetch email from auth.users — your schema uses this
          if (order.user_id) {
            const { data: userData, error: userError } = await supabase
              .from("auth.users")
              .select("email")
              .eq("id", order.user_id)
              .single();

            if (userError) {
              console.warn(
                `[Orders] Error fetching email for customer_id ${order.user_id}:`,
                userError
              );
            } else if (userData?.email) {
              customerEmail = userData.email;
            }
          }

          return {
            id: order.id,
            customer_id: order.user_id,
            customerEmail: customerEmail,
            totalAmmount: order.totalAmmount || 0,
            status: order.status || "pending",
            created_at: order.created_at,
          };
        })
      );

      setOrders(enrichedOrders);
    } catch (err: any) {
      console.error("[Orders] Fatal error:", err);
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedOrder(null);
  };

  const columns: GridColDef<Order>[] = [
    {
      field: "id",
      headerName: "Order ID",
      width: 140,
      renderCell: (params) => (
        <Typography
          variant="body2"
          sx={{ fontFamily: "monospace", fontSize: "0.875rem" }}
        >
          {params.value.substring(0, 8)}...
        </Typography>
      ),
    },
    {
      field: "customerEmail",
      headerName: "Customer",
      width: 200,
      renderCell: (params) => (
        <Typography variant="body2" noWrap>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "totalAmmount",
      headerName: "Total (₹)",
      width: 120,
      renderCell: (params) => `₹${Number(params.value).toFixed(2)}`,
    },
    {
      field: "status",
      headerName: "Status",
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={
            params.value === "delivered"
              ? "success"
              : params.value === "cancelled"
              ? "error"
              : "warning"
          }
          size="small"
        />
      ),
    },
    {
      field: "created_at",
      headerName: "Date",
      width: 180,
      valueFormatter: (value) => formatDate(value, "en-IN"),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      align: "center",
      renderCell: (params) => (
        <IconButton
          color="primary"
          onClick={() => handleViewDetails(params.row)}
          size="small"
        >
          <VisibilityIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      {/* Header */}
      <Paper
        elevation={3}
        sx={{
          p: 3,
          borderRadius: 3,
          backgroundColor: "#1e1e1e",
          color: "#fff",
          mb: 3,
        }}
      >
        <Typography variant="h4" fontWeight="bold" gutterBottom>
          Orders Management
        </Typography>
        <Typography variant="body2" color="gray">
          View and manage all platform orders
        </Typography>
      </Paper>

      {/* Error State */}
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Info Alert */}
      <Alert severity="info" sx={{ mb: 2 }}>
        Total Orders: {orders.length} | This is a read-only view
      </Alert>

      {/* Refresh Button */}
      <Box sx={{ mb: 2 }}>
        <Button variant="contained" onClick={fetchOrders} disabled={loading}>
          {loading ? "Loading..." : "Refresh Orders"}
        </Button>
      </Box>

      {/* DataGrid */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Box sx={{ height: 600, width: "100%" }}>
          <DataGrid
            rows={orders}
            columns={columns}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50]}
            disableSelectionOnClick
            getRowId={(row) => row.id}
            loading={loading}
            sx={{
              "& .MuiDataGrid-cell": {
                color: "#000",
                py: 1,
              },
            }}
          />
        </Box>
      </Paper>

      {/* Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ bgcolor: "#1e1e1e", color: "#fff" }}>
          Order Details – {selectedOrder?.id}
        </DialogTitle>
        <DialogContent dividers>
          {selectedOrder ? (
            <Box>
              <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                📝 Order Information
              </Typography>
              <Typography>
                <strong>Order ID:</strong> {selectedOrder.id}
              </Typography>
              <Typography>
                <strong>Customer:</strong> {selectedOrder.customerEmail}
              </Typography>
              <Typography>
                <strong>Date:</strong>{" "}
                {formatDateTime(selectedOrder.created_at, "en-IN")}
              </Typography>
              <Typography>
                <strong>Status:</strong>{" "}
                <Chip
                  label={selectedOrder.status}
                  size="small"
                  color={
                    selectedOrder.status === "delivered"
                      ? "success"
                      : selectedOrder.status === "cancelled"
                      ? "error"
                      : "warning"
                  }
                />
              </Typography>
            </Box>
          ) : (
            <Box display="flex" justifyContent="center" py={4}>
              <CircularProgress />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </SuperAdminLayout>
  );
}
