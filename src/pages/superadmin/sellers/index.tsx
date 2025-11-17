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
  Tabs,
  Tab,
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
import { formatDate } from "@/utils/dateFormatter";

interface Seller {
  id: string;
  email: string;
  role: string;
  created_at: string;
}

interface Product {
  id: string;
  title: string;
  price: number;
  stock: string;
  image_url?: string;
  created_at: string;
}

interface Order {
  id: string;
  totalAmmount: number;
  status: string;
  created_at: string;
}

export default function SellersPage() {
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [sellerProducts, setSellerProducts] = useState<Product[]>([]);
  const [sellerOrders, setSellerOrders] = useState<Order[]>([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch sellers (profiles with role shop/owner)
  const fetchSellers = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .in("role", ["shop", "owner"])
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Use email from profiles (your schema has this column)
      const formatted = (data || []).map(s => ({
        id: s.id,
        email: s.email || "Unknown",
        role: s.role,
        created_at: s.created_at,
      }));

      setSellers(formatted);
    } catch (err: any) {
      setError(err.message || "Failed to load sellers");
    } finally {
      setLoading(false);
    }
  };

  // Fetch seller's products
  const fetchSellerProducts = async (sellerId: string) => {
    setProductsLoading(true);
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("user_id", sellerId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setSellerProducts(data || []);
    } catch (err: any) {
      console.error("Products error:", err);
    } finally {
      setProductsLoading(false);
    }
  };

  // Fetch seller's orders (via order_items)
  const fetchSellerOrders = async (sellerId: string) => {
    setOrdersLoading(true);
    try {
      // Get order_ids where this seller has items
      const {  items, error: itemsError } = await supabase
        .from("order_items")
        .select("order_id")
        .eq("seller_id", sellerId);

      if (itemsError) throw itemsError;

      const orderIds = [...new Set(items.map(i => i.order_id))];
      if (orderIds.length === 0) {
        setSellerOrders([]);
        return;
      }

      // Fetch those orders
      const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select("id, totalAmmount, status, created_at")
        .in("id", orderIds)
        .order("created_at", { ascending: false });

      if (ordersError) throw ordersError;
      setSellerOrders(orders || []);
    } catch (err: any) {
      console.error("Orders error:", err);
    } finally {
      setOrdersLoading(false);
    }
  };

  useEffect(() => { fetchSellers(); }, []);
  useEffect(() => {
    if (selectedSeller) {
      if (tabValue === 1) fetchSellerOrders(selectedSeller.id);
      if (tabValue === 2) fetchSellerProducts(selectedSeller.id);
    }
  }, [selectedSeller, tabValue]);

  const handleViewDetails = (seller: Seller) => {
    setSelectedSeller(seller);
    setDialogOpen(true);
    setTabValue(0);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedSeller(null);
    setSellerProducts([]);
    setSellerOrders([]);
  };

  const columns: GridColDef<Seller>[] = [
    { 
      field: "id", 
      headerName: "Seller ID", 
      width: 140,
      renderCell: (p) => p.value.substring(0,8) + "...",
    },
    { field: "email", headerName: "Email", flex: 1, minWidth: 200 },
    { field: "role", headerName: "Role", width: 120 },
    {
      field: "created_at",
      headerName: "Joined",
      width: 160,
      valueFormatter: (v) => formatDate(v, "en-IN"),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 100,
      renderCell: (p) => (
        <IconButton onClick={() => handleViewDetails(p.row)} size="small">
          <VisibilityIcon />
        </IconButton>
      ),
    },
  ];

  return (
    <SuperAdminLayout>
      <Paper sx={{ p: 3, mb: 3, bgcolor: "#1e1e1e", color: "#fff" }}>
        <Typography variant="h4" fontWeight="bold">Sellers Management</Typography>
      </Paper>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Alert severity="info" sx={{ mb: 2 }}>Total Sellers: {sellers.length}</Alert>

      <Box sx={{ mb: 2 }}>
        <Button variant="contained" onClick={fetchSellers} disabled={loading}>
          {loading ? "Loading..." : "Refresh Sellers"}
        </Button>
      </Box>

      <Paper sx={{ p: 2 }}>
        <Box sx={{ height: 600 }}>
          <DataGrid
            rows={sellers}
            columns={columns}
            getRowId={(r) => r.id}
            pageSizeOptions={[10]}
            loading={loading}
            disableRowSelectionOnClick
          />
        </Box>
      </Paper>

      {/* Seller Details Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>Seller Details – {selectedSeller?.email}</DialogTitle>
        
        <DialogContent>
          {selectedSeller && (
            <Box>
              <Tabs value={tabValue} onChange={(e,v) => setTabValue(v)} sx={{ mb: 2 }}>
                <Tab label="Details" />
                <Tab label={`Orders (${sellerOrders.length})`} />
                <Tab label={`Products (${sellerProducts.length})`} />
              </Tabs>

              {/* Details Tab */}
              {tabValue === 0 && (
                <Paper sx={{ p: 2 }}>
                  <Typography><strong>ID:</strong> {selectedSeller.id}</Typography>
                  <Typography><strong>Email:</strong> {selectedSeller.email}</Typography>
                  <Typography><strong>Role:</strong> {selectedSeller.role}</Typography>
                  <Typography><strong>Joined:</strong> {formatDate(selectedSeller.created_at, "en-IN")}</Typography>
                </Paper>
              )}

              {/* Orders Tab */}
              {tabValue === 1 && (
                <Box>
                  {ordersLoading ? (
                    <CircularProgress />
                  ) : sellerOrders.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Order ID</TableCell>
                            <TableCell>Total</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Date</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {sellerOrders.map(o => (
                            <TableRow key={o.id}>
                              <TableCell>{o.id.substring(0,8)}...</TableCell>
                              <TableCell>₹{o.totalAmmount}</TableCell>
                              <TableCell>
                                <Chip label={o.status} size="small" 
                                  color={o.status === "delivered" ? "success" : o.status === "cancelled" ? "error" : "warning"} />
                              </TableCell>
                              <TableCell>{formatDate(o.created_at, "en-IN")}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography>No orders found</Typography>
                  )}
                </Box>
              )}

              {/* Products Tab */}
              {tabValue === 2 && (
                <Box>
                  {productsLoading ? (
                    <CircularProgress />
                  ) : sellerProducts.length > 0 ? (
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Product</TableCell>
                            <TableCell>Price</TableCell>
                            <TableCell>Stock</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {sellerProducts.map(p => (
                            <TableRow key={p.id}>
                              <TableCell>{p.title}</TableCell>
                              <TableCell>₹{p.price}</TableCell>
                              <TableCell>{p.stock}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography>No products found</Typography>
                  )}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        <DialogActions>
          <Button onClick={handleCloseDialog} variant="contained">Close</Button>
        </DialogActions>
      </Dialog>
    </SuperAdminLayout>
  );
}