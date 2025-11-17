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
  Divider,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import { useEffect, useState } from "react";
import { supabase } from "@/config/supabase/supabase.client";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { DataGrid, GridColDef } from "@mui/x-data-grid";
import { formatDateTime, formatDate } from "@/utils/dateFormatter";

interface User {
  id: string; // profiles.id
  email: string; // from profiles.email OR auth.users.email
  role: string; // from profiles
  created_at: string; // from profiles
}

interface Order {
  id: string;
  created_at: string;
  totalAmmount: number;
  status: string;
}

interface Post {
  id: string;
  content: string;
  image_url?: string;
  created_at: string;
  likesCount: number;
  commentsCount: number;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [tabValue, setTabValue] = useState(0);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [userPosts, setUserPosts] = useState<Post[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [postsLoading, setPostsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all users on mount
  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch orders/posts when tab changes
  useEffect(() => {
    if (selectedUser) {
      if (tabValue === 1) fetchUserOrders(selectedUser.id);
      if (tabValue === 2) fetchUserPosts(selectedUser.id);
    }
  }, [selectedUser, tabValue]);

  // ✅ FIXED: Try profiles.email first, then fallback to auth.users.email
  const fetchUsers = async () => {
    setLoading(true);
    setError(null);

    try {
      console.log("[Users] ===== STARTING FETCH =====");

      // Step 1: Fetch profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from("profiles")
        .select("*")
        .eq("role", "owner")
        .order("created_at", { ascending: false });

      if (profilesError) {
        console.error("[Users] Error fetching profiles:", profilesError);
        setError(
          `Failed to fetch users: ${profilesError.message}. Code: ${profilesError.code}`
        );
        setLoading(false);
        return;
      }

      console.log(
        "[Users] Successfully fetched",
        profilesData?.length || 0,
        "users"
      );

      // Step 2: Enrich each profile with email (first from profiles.email, then fallback to auth.users)
      const usersWithEmail = await Promise.all(
        (profilesData || []).map(async (profile) => {
          try {
            let email = "Unknown";

            // ✅ Priority 1: Use profiles.email if it exists and is not null/empty
            if (profile.email && profile.email.trim() !== "") {
              email = profile.email;
            }
            // ✅ Priority 2: If profiles.email is empty/null, use user_id to fetch from auth.users
            else if (profile.user_id) {
              const { data: userData, error: userError } = await supabase
                .from("auth.users")
                .select("email")
                .eq("id", profile.user_id)
                .single();

              if (!userError && userData?.email) {
                email = userData.email;
              }
            }

            return {
              id: profile.id,
              email: email,
              role: profile.role || "owner",
              created_at: profile.created_at,
            };
          } catch (err) {
            console.error(`[Users] Error enriching user ${profile.id}:`, err);
            return {
              id: profile.id,
              email: "Unknown",
              role: profile.role || "owner",
              created_at: profile.created_at,
            };
          }
        })
      );

      console.log("[Users] Users with email:", usersWithEmail.length);
      setUsers(usersWithEmail);
    } catch (err: any) {
      console.error("[Users] Fatal error:", err);
      setError(
        err?.message || "Failed to load users. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  };

  // Fetch user orders
  const fetchUserOrders = async (userId: string) => {
    setOrdersLoading(true);
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .eq("customer_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("[Orders] Error:", error);
        setError(`Failed to load orders: ${error.message}`);
        return;
      }
      setUserOrders(data || []);
    } catch (err: any) {
      console.error("[Orders] Fatal error:", err);
      setError(err.message || "Failed to load orders");
    } finally {
      setOrdersLoading(false);
    }
  };

  // Fetch user posts — IDENTICAL to PostsPage's fetchPostDetails logic
  const fetchUserPosts = async (userId: string) => {
    setPostsLoading(true);
    try {
      console.log(`[UserPosts] Fetching posts for user: ${userId}`);

      const { postsData, error } = await supabase
        .from("posts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("[UserPosts] Error fetching posts:", error);
        setError(`Failed to load posts: ${error.message}`);
        return;
      }

      // Count likes & comments — same as PostsPage
      const postsWithStats = await Promise.all(
        (postsData || []).map(async (post) => {
          try {
            // Likes
            const { count: likesCount, error: likesError } = await supabase
              .from("post_likes")
              .select("*", { count: "exact", head: true })
              .eq("post_id", post.id);

            if (likesError) {
              console.error(
                `[UserPosts] Error counting likes for post ${post.id}:`,
                likesError
              );
            }

            // Comments
            const { count: commentsCount, error: commentsError } =
              await supabase
                .from("post_comments")
                .select("*", { count: "exact", head: true })
                .eq("post_id", post.id);

            if (commentsError) {
              console.error(
                `[UserPosts] Error counting comments for post ${post.id}:`,
                commentsError
              );
            }

            // Author email (same as PostsPage)
            let authorEmail = "Unknown";
            if (post.user_id) {
              const { userData, error: userError } = await supabase
                .from("auth.users")
                .select("email")
                .eq("id", post.user_id)
                .single();

              if (!userError && userData?.email) {
                authorEmail = userData.email;
              }
            }

            return {
              ...post,
              likesCount: likesCount || 0,
              commentsCount: commentsCount || 0,
              authorEmail: authorEmail,
            };
          } catch (err) {
            console.error(`[UserPosts] Error processing post ${post.id}:`, err);
            return {
              ...post,
              likesCount: 0,
              commentsCount: 0,
              authorEmail: "Unknown",
            };
          }
        })
      );

      setUserPosts(postsWithStats);
    } catch (err: any) {
      console.error("[UserPosts] Fatal error:", err);
      setError(err.message || "Failed to load posts");
    } finally {
      setPostsLoading(false);
    }
  };

  const handleViewDetails = (user: User) => {
    console.log("[UI] Opening details for user:", user.id);
    setSelectedUser(user);
    setDialogOpen(true);
    setTabValue(0);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedUser(null);
    setUserOrders([]);
    setUserPosts([]);
  };

  // Columns — same styling as PostsPage
  const columns: GridColDef<User>[] = [
    {
      field: "id",
      headerName: "User ID",
      width: 120,
      renderCell: (params) => (
        <Typography variant="body2" sx={{ fontSize: "0.875rem" }}>
          {params.value.substring(0, 8)}...
        </Typography>
      ),
    },
    {
      field: "email",
      headerName: "Email",
      flex: 1,
      minWidth: 200,
      renderCell: (params) => (
        <Typography variant="body2" noWrap>
          {params.value}
        </Typography>
      ),
    },
    {
      field: "role",
      headerName: "Role",
      width: 120,
    },
    {
      field: "created_at",
      headerName: "Joined",
      width: 180,
      valueFormatter: (value) => {
        try {
          return formatDateTime(value, "en-IN");
        } catch {
          return new Date(value).toLocaleString("en-IN");
        }
      },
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
          Users Management
        </Typography>
        <Typography variant="body2" color="gray">
          View and manage all platform users (Read-only)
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
        Total Users: {users.length} | This is a read-only view
      </Alert>

      {/* Refresh Button */}
      <Box sx={{ mb: 2 }}>
        <Button variant="contained" onClick={fetchUsers} disabled={loading}>
          {loading ? "Loading..." : "Refresh Users"}
        </Button>
      </Box>

      {/* DataGrid */}
      <Paper elevation={3} sx={{ p: 2 }}>
        <Box sx={{ height: 600, width: "100%" }}>
          <DataGrid
            getRowId={(row) => row.id}
            rows={users}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10 },
              },
            }}
            pageSizeOptions={[10, 25, 50, 100]}
            loading={loading}
            disableRowSelectionOnClick
            sx={{
              "& .MuiDataGrid-cell": {
                color: "#000",
                py: 1,
              },
              "& .MuiDataGrid-row": {
                minHeight: "60px !important",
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
        PaperProps={{
          sx: { minHeight: "500px" },
        }}
      >
        <DialogTitle sx={{ bgcolor: "#1e1e1e", color: "#fff" }}>
          User Details (Read-Only) – {selectedUser?.email}
        </DialogTitle>
        <DialogContent dividers>
          {selectedUser && (
            <Box>
              <Tabs
                value={tabValue}
                onChange={(e, newValue) => setTabValue(newValue)}
                sx={{ mb: 2 }}
              >
                <Tab label="Details" />
                <Tab label={`Orders (${userOrders.length})`} />
                <Tab label={`Posts (${userPosts.length})`} />
              </Tabs>

              {/* Tab 1: User Details */}
              {tabValue === 0 && (
                <Paper
                  sx={{ p: 3, mb: 3, bgcolor: "#f9f9f9", borderRadius: 2 }}
                >
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 600 }}
                  >
                    📝 User Information
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    <strong>ID:</strong> {selectedUser.id}
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    <strong>Email:</strong> {selectedUser.email}
                  </Typography>
                  <Typography variant="body1" sx={{ mb: 2 }}>
                    <strong>Role:</strong> {selectedUser.role}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Joined:</strong>{" "}
                    {formatDateTime(selectedUser.created_at, "en-IN")}
                  </Typography>
                </Paper>
              )}

              {/* Tab 2: Orders */}
              {tabValue === 1 && (
                <Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 600 }}
                  >
                    💰 Orders ({userOrders.length})
                  </Typography>
                  {ordersLoading ? (
                    <Box display="flex" justifyContent="center" py={4}>
                      <CircularProgress />
                    </Box>
                  ) : userOrders.length > 0 ? (
                    <TableContainer sx={{ maxHeight: 400 }}>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Order ID</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Total</TableCell>
                            <TableCell>Status</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {userOrders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell sx={{ fontFamily: "monospace" }}>
                                {order.id.substring(0, 8)}...
                              </TableCell>
                              <TableCell>
                                {formatDate(order.created_at, "en-IN")}
                              </TableCell>
                              <TableCell>₹{order.totalAmmount}</TableCell>
                              <TableCell>
                                <Chip
                                  label={order.status || "Pending"}
                                  size="small"
                                  color={
                                    order.status === "delivered"
                                      ? "success"
                                      : order.status === "cancelled"
                                      ? "error"
                                      : "warning"
                                  }
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Typography
                      color="textSecondary"
                      sx={{ fontStyle: "italic" }}
                    >
                      No orders found.
                    </Typography>
                  )}
                </Box>
              )}

              {/* Tab 3: Posts */}
              {tabValue === 2 && (
                <Box>
                  <Typography
                    variant="h6"
                    gutterBottom
                    sx={{ fontWeight: 600 }}
                  >
                    📝 Posts ({userPosts.length})
                  </Typography>
                  {postsLoading ? (
                    <Box display="flex" justifyContent="center" py={4}>
                      <CircularProgress />
                    </Box>
                  ) : userPosts.length > 0 ? (
                    <Box sx={{ maxHeight: 400, overflowY: "auto", pr: 1 }}>
                      {userPosts.map((post) => (
                        <Paper
                          key={post.id}
                          sx={{ p: 2, mb: 2, bgcolor: "#f5f5f5" }}
                          elevation={1}
                        >
                          <Typography
                            variant="body1"
                            sx={{ mb: 1, whiteSpace: "pre-wrap" }}
                          >
                            {post.content || "(No content)"}
                          </Typography>

                          {post.image_url && (
                            <Box
                              component="img"
                              src={post.image_url}
                              alt="Post"
                              sx={{
                                maxWidth: "100%",
                                maxHeight: 200,
                                mt: 1,
                                borderRadius: 1,
                              }}
                              onError={(e) =>
                                ((e.target as HTMLImageElement).style.display =
                                  "none")
                              }
                            />
                          )}

                          <Box
                            sx={{
                              display: "flex",
                              gap: 2,
                              mt: 2,
                              flexWrap: "wrap",
                            }}
                          >
                            <Chip
                              icon={<span>❤️</span>}
                              label={`${post.likesCount} Likes`}
                              color="error"
                              variant="outlined"
                              size="small"
                            />
                            <Chip
                              icon={<span>💬</span>}
                              label={`${post.commentsCount} Comments`}
                              color="primary"
                              variant="outlined"
                              size="small"
                            />
                          </Box>

                          <Divider sx={{ my: 1 }} />

                          <Typography variant="caption" color="textSecondary">
                            <strong>Post ID:</strong> {post.id.substring(0, 8)}
                            ... |<strong> Author:</strong> {post.authorEmail} |
                            <strong> Created:</strong>{" "}
                            {formatDate(post.created_at, "en-IN")}
                          </Typography>
                        </Paper>
                      ))}
                    </Box>
                  ) : (
                    <Typography
                      color="textSecondary"
                      sx={{ fontStyle: "italic" }}
                    >
                      No posts found.
                    </Typography>
                  )}
                </Box>
              )}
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
